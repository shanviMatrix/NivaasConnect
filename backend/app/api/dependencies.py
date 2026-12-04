import jwt

from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from psycopg.rows import dict_row

from app.core.config import settings


bearer_scheme = HTTPBearer(auto_error=False)

# An account can sign in only while it is active and, for a Security account,
# while its guard is active too: marking a guard inactive locks them out
# without deleting their login. Used with `user_accounts ua LEFT JOIN
# security_guards g ON g.guard_id = ua.guard_id`.
ACCOUNT_IS_ACTIVE_SQL = """
    (ua.is_active
     AND (ua.role <> 'Security' OR COALESCE(g.is_active, FALSE))) AS is_active
"""


async def get_current_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
):
    unauthorized = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired authentication token.",
        headers={"WWW-Authenticate": "Bearer"},
    )

    # Browsers send the httpOnly cookie set at login. An Authorization: Bearer
    # header is still accepted for API tools (Swagger, scripts, tests).
    token = (
        credentials.credentials
        if credentials is not None
        else request.cookies.get(settings.auth_cookie_name)
    )

    if not token:
        raise unauthorized

    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret,
            algorithms=[settings.jwt_algorithm],
        )
        account_id = int(payload.get("sub", ""))
        if account_id <= 0:
            raise unauthorized
    except (jwt.InvalidTokenError, ValueError, TypeError):
        raise unauthorized

    async with request.app.state.db_pool.connection() as connection:
        async with connection.cursor(row_factory=dict_row) as cursor:
            await cursor.execute(
                f"""
                SELECT account_id, username, role,
                       resident_id, ua.guard_id, {ACCOUNT_IS_ACTIVE_SQL}
                FROM user_accounts ua
                LEFT JOIN security_guards g ON g.guard_id = ua.guard_id
                WHERE account_id = %s
                """,
                (account_id,),
            )
            account = await cursor.fetchone()

    if not account or not account["is_active"]:
        raise unauthorized

    return account


def require_roles(*allowed_roles: str):
    async def role_checker(
        current_user: dict = Depends(get_current_user),
    ):
        if current_user["role"] not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to access this resource.",
            )
        return current_user

    return role_checker


async def authorize_resource_access(
    request: Request,
    current_user: dict = Depends(get_current_user),
):
    role = current_user["role"]

    if role == "Admin":
        return current_user

    relative_path = request.url.path.removeprefix(
        settings.api_v1_prefix
    ).strip("/")
    parts = relative_path.split("/")
    resource = parts[0] if parts else ""

    # Shared information that residents and security may read.
    if (
        request.method == "GET"
        and resource in {"vendors", "facilities", "society-events"}
        and role in {"Resident", "Security"}
    ):
        return current_user

    # A resident may only access their own profile endpoint.
    if (
        request.method == "GET"
        and parts == ["residents", "me"]
        and role == "Resident"
    ):
        return current_user

    # A security guard may only access their own profile endpoint.
    if (
        request.method == "GET"
        and parts == ["security-guards", "me"]
        and role == "Security"
    ):
        return current_user

    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="You do not have permission to access this resource.",
    )
