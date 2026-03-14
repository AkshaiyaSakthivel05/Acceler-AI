"""Startups API routes"""

from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional

from ...core.dependencies import StartupServiceDep
from ...schemas.startup import StartupCreate, StartupResponse

router = APIRouter()


@router.get("", response_model=List[StartupResponse])
async def get_startups(
    startup_service: StartupServiceDep,
    industry: Optional[str] = Query(None),
    stage: Optional[str] = Query(None),
    min_score: Optional[float] = Query(None, ge=0, le=100),
):
    """Get all startups with optional filters"""
    return startup_service.get_all(industry=industry, stage=stage, min_score=min_score)


@router.get("/{startup_id}", response_model=StartupResponse)
async def get_startup(startup_id: int, startup_service: StartupServiceDep):
    """Get a specific startup by ID"""
    startup = startup_service.get_by_id(startup_id)
    if not startup:
        raise HTTPException(status_code=404, detail="Startup not found")
    return startup


@router.post("", response_model=StartupResponse)
async def create_startup(startup: StartupCreate, startup_service: StartupServiceDep):
    """Create a new startup"""
    return startup_service.create(startup)
