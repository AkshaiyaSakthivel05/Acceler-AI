"""Dashboard API routes"""

from fastapi import APIRouter

from ...core.dependencies import DashboardServiceDep
from ...schemas.dashboard import DashboardStats

router = APIRouter()


@router.get("/stats", response_model=DashboardStats)
async def get_dashboard_stats(dashboard_service: DashboardServiceDep):
    """Get aggregated dashboard statistics"""
    return dashboard_service.get_stats()
