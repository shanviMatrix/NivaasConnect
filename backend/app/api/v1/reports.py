from fastapi import APIRouter, Depends, Query, Request

from app.api.dependencies import require_roles
from app.services import report_service


router = APIRouter(
    prefix="/reports",
    tags=["Financial Reports"],
    dependencies=[Depends(require_roles("Admin"))],
)


@router.get("/financial-summary")
async def financial_summary(request: Request):
    return await report_service.get_financial_summary(
        request.app.state.db_pool
    )


@router.get("/monthly-collections")
async def monthly_collections(
    request: Request,
    months: int = Query(default=12, ge=1, le=60),
):
    return await report_service.get_monthly_collections(
        request.app.state.db_pool,
        months,
    )


@router.get("/outstanding-dues")
async def outstanding_dues(
    request: Request,
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
):
    return await report_service.get_outstanding_dues(
        request.app.state.db_pool,
        limit,
        offset,
    )


@router.get("/payment-methods")
async def payment_methods(request: Request):
    return await report_service.get_payment_method_summary(
        request.app.state.db_pool
    )
