"""API v1 routes"""

from fastapi import APIRouter
from . import dashboard, startups, deals, events, ai, investors

api_router = APIRouter()

api_router.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])
api_router.include_router(startups.router, prefix="/startups", tags=["startups"])
api_router.include_router(investors.router, prefix="/investors", tags=["investors"])
api_router.include_router(deals.router, prefix="/deals", tags=["deals"])
api_router.include_router(events.router, prefix="/events", tags=["events"])
api_router.include_router(ai.router, prefix="/ai", tags=["ai"])
