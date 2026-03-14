"""Deals API routes"""

from fastapi import APIRouter
from typing import List

from ...core.dependencies import DealServiceDep, DatabaseDep
from ...schemas.deal import DealCreate, DealResponse

router = APIRouter()


@router.get("", response_model=List[DealResponse])
async def get_deals(deal_service: DealServiceDep):
    """Get all deals"""
    deals = deal_service.get_all()

    # Enrich with startup info
    result = []
    for deal in deals:
        deal_data = {
            "id": deal.id,
            "startup_id": deal.startup_id,
            "investor_id": deal.investor_id,
            "amount": deal.amount,
            "status": deal.status,
            "created_at": deal.created_at,
            "startup": {
                "id": deal.startup.id,
                "name": deal.startup.name,
                "industry": deal.startup.industry,
            } if deal.startup else None
        }
        result.append(deal_data)

    return result


@router.post("", response_model=DealResponse)
async def create_deal(deal: DealCreate, deal_service: DealServiceDep):
    """Create a new deal"""
    new_deal = deal_service.create(deal)

    return {
        "id": new_deal.id,
        "startup_id": new_deal.startup_id,
        "investor_id": new_deal.investor_id,
        "amount": new_deal.amount,
        "status": new_deal.status,
        "created_at": new_deal.created_at,
        "startup": {
            "id": new_deal.startup.id,
            "name": new_deal.startup.name,
            "industry": new_deal.startup.industry,
        } if new_deal.startup else None
    }
