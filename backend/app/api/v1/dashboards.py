from fastapi import APIRouter, Depends, HTTPException, Request, status

from app.api.dependencies import require_roles
from app.services import dashboard_service


router = APIRouter(prefix="/dashboards", tags=["Dashboards"])


@router.get("/admin")
async def admin_dashboard(
    request: Request,
    user: dict = Depends(require_roles("Admin")),
):
    return await dashboard_service.get_admin_dashboard(
        request.app.state.db_pool
    )


@router.get("/resident")
async def resident_dashboard(
    request: Request,
    user: dict = Depends(require_roles("Resident")),
):
    dashboard = await dashboard_service.get_resident_dashboard(
        request.app.state.db_pool,
        user["resident_id"],
    )
    if dashboard is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resident profile not found.",
        )
    return dashboard


@router.get("/security")
async def security_dashboard(
    request: Request,
    user: dict = Depends(require_roles("Security")),
):
    dashboard = await dashboard_service.get_security_dashboard(
        request.app.state.db_pool,
        user["guard_id"],
    )
    if dashboard is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Security guard profile not found.",
        )
    return dashboard
