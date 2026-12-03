from typing import Literal

from fastapi import APIRouter, Depends, Query, Request

from app.api.dependencies import require_roles
from app.services import audit_service


router = APIRouter(
    prefix="/audit-logs",
    tags=["Audit Logs"],
    dependencies=[Depends(require_roles("Admin"))],
)


@router.get("")
async def list_audit_logs(
    request: Request,
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    table_name: str | None = Query(default=None, min_length=1, max_length=63),
    operation: Literal["INSERT", "UPDATE", "DELETE"] | None = None,
):
    return await audit_service.get_audit_logs(
        request.app.state.db_pool,
        limit,
        offset,
        table_name,
        operation,
    )
