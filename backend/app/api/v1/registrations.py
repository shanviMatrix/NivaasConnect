from fastapi import APIRouter, Depends, HTTPException, Request, status
from psycopg.rows import dict_row

from app.api.dependencies import require_roles
from app.core.security import hash_password
from app.schemas.registration import (
    ResidentRegistrationCreate,
    RegistrationDecision,
)

router = APIRouter(prefix="/registration", tags=["Resident Registration"])


@router.get("/apartments")
async def list_registration_apartments(request: Request):
    async with request.app.state.db_pool.connection() as connection:
        async with connection.cursor(row_factory=dict_row) as cursor:
            await cursor.execute("""
                SELECT apartment_id, building_name, flat_number, floor_number
                FROM apartments
                ORDER BY building_name, flat_number
            """)
            return await cursor.fetchall()


@router.post("/requests", status_code=status.HTTP_201_CREATED)
async def submit_registration(
    data: ResidentRegistrationCreate,
    request: Request,
):
    pool = request.app.state.db_pool

    async with pool.connection() as connection:
        async with connection.transaction():
            async with connection.cursor(row_factory=dict_row) as cursor:
                await cursor.execute("""
                    LOCK TABLE resident_registration_requests
                    IN SHARE ROW EXCLUSIVE MODE
                """)

                await cursor.execute(
                    "SELECT apartment_id FROM apartments WHERE apartment_id = %s",
                    (data.apartment_id,),
                )
                if await cursor.fetchone() is None:
                    raise HTTPException(404, "Selected apartment was not found.")

                await cursor.execute("""
                    SELECT 1 FROM residents WHERE LOWER(email) = %s
                    UNION ALL
                    SELECT 1 FROM resident_registration_requests
                    WHERE LOWER(email) = %s AND status = 'Pending'
                    LIMIT 1
                """, (data.email, data.email))
                if await cursor.fetchone():
                    raise HTTPException(409, "This email already has an account or pending request.")

                await cursor.execute("""
                    SELECT 1 FROM user_accounts WHERE username = %s
                    UNION ALL
                    SELECT 1 FROM resident_registration_requests
                    WHERE username = %s AND status = 'Pending'
                    LIMIT 1
                """, (data.username, data.username))
                if await cursor.fetchone():
                    raise HTTPException(409, "This username is already in use or reserved.")

                await cursor.execute("""
                    INSERT INTO resident_registration_requests
                        (full_name, email, phone, apartment_id,
                         username, password_hash)
                    VALUES (%s, %s, %s, %s, %s, %s)
                    RETURNING request_id, status, created_at
                """, (
                    data.full_name,
                    data.email,
                    data.phone,
                    data.apartment_id,
                    data.username,
                    hash_password(data.password),
                ))
                result = await cursor.fetchone()

    return {
        "message": "Registration request submitted. Wait for Admin approval.",
        "request": result,
    }


@router.get("/requests")
async def list_registration_requests(
    request: Request,
    admin: dict = Depends(require_roles("Admin")),
):
    async with request.app.state.db_pool.connection() as connection:
        async with connection.cursor(row_factory=dict_row) as cursor:
            await cursor.execute("""
                SELECT r.request_id, r.full_name, r.email, r.phone,
                       r.apartment_id, r.username, r.status, r.created_at,
                       a.building_name, a.flat_number
                FROM resident_registration_requests r
                JOIN apartments a ON a.apartment_id = r.apartment_id
                ORDER BY r.created_at DESC
            """)
            return await cursor.fetchall()


@router.patch("/requests/{request_id}")
async def review_registration(
    request_id: int,
    data: RegistrationDecision,
    request: Request,
    admin: dict = Depends(require_roles("Admin")),
):
    pool = request.app.state.db_pool

    async with pool.connection() as connection:
        async with connection.transaction():
            async with connection.cursor(row_factory=dict_row) as cursor:
                await cursor.execute("""
                    SELECT *
                    FROM resident_registration_requests
                    WHERE request_id = %s
                    FOR UPDATE
                """, (request_id,))
                registration = await cursor.fetchone()

                if registration is None:
                    raise HTTPException(404, "Registration request not found.")

                if registration["status"] != "Pending":
                    raise HTTPException(409, "This request has already been reviewed.")

                if data.action == "Rejected":
                    await cursor.execute("""
                        UPDATE resident_registration_requests
                        SET status = 'Rejected',
                            password_hash = '',
                            reviewed_at = CURRENT_TIMESTAMP,
                            reviewed_by = %s
                        WHERE request_id = %s
                    """, (admin["account_id"], request_id))

                    return {"message": "Registration request rejected."}

                await cursor.execute("""
                    LOCK TABLE residents, user_accounts
                    IN SHARE ROW EXCLUSIVE MODE
                """)

                await cursor.execute(
                    "SELECT 1 FROM residents WHERE LOWER(email) = LOWER(%s)",
                    (registration["email"],),
                )
                if await cursor.fetchone():
                    raise HTTPException(409, "A resident with this email already exists.")

                await cursor.execute(
                    "SELECT 1 FROM user_accounts WHERE username = %s",
                    (registration["username"],),
                )
                if await cursor.fetchone():
                    raise HTTPException(409, "This username is already in use.")

                await cursor.execute("""
                    SELECT 1 FROM user_accounts
                    WHERE resident_id IN (
                        SELECT resident_id FROM residents
                        WHERE apartment_id = %s AND LOWER(email) = LOWER(%s)
                    )
                """, (registration["apartment_id"], registration["email"]))
                if await cursor.fetchone():
                    raise HTTPException(409, "This resident already has an account.")

                await cursor.execute(
                    "SELECT COALESCE(MAX(resident_id), 0) + 1 AS new_id FROM residents"
                )
                resident_id = (await cursor.fetchone())["new_id"]

                await cursor.execute("""
                    INSERT INTO residents
                        (resident_id, full_name, email, phone, apartment_id)
                    VALUES (%s, %s, %s, %s, %s)
                """, (
                    resident_id,
                    registration["full_name"],
                    registration["email"],
                    registration["phone"],
                    registration["apartment_id"],
                ))

                await cursor.execute(
                    "SELECT COALESCE(MAX(account_id), 0) + 1 AS new_id FROM user_accounts"
                )
                account_id = (await cursor.fetchone())["new_id"]

                await cursor.execute("""
                    INSERT INTO user_accounts
                        (account_id, username, password_hash, role, resident_id)
                    VALUES (%s, %s, %s, 'Resident', %s)
                """, (
                    account_id,
                    registration["username"],
                    registration["password_hash"],
                    resident_id,
                ))

                await cursor.execute("""
                    UPDATE resident_registration_requests
                    SET status = 'Approved',
                        password_hash = '',
                        reviewed_at = CURRENT_TIMESTAMP,
                        reviewed_by = %s
                    WHERE request_id = %s
                """, (admin["account_id"], request_id))

    return {
        "message": "Registration approved. Resident account created.",
        "resident_id": resident_id,
        "account_id": account_id,
    }
