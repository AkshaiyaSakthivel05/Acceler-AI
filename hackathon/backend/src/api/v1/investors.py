"""Investors API routes"""

from fastapi import APIRouter
from typing import List

from ...core.dependencies import DatabaseDep
from ...models.investor import Investor
from ...models.user import User
from ...schemas.investor import InvestorCreate, InvestorResponse

router = APIRouter()


@router.get("", response_model=List[InvestorResponse])
async def get_investors(db: DatabaseDep):
    """Get all investors"""
    return db.query(Investor).all()


@router.post("", response_model=InvestorResponse)
async def create_investor(investor: InvestorCreate, db: DatabaseDep):
    """Create a new investor"""
    user = db.query(User).filter(User.email == investor.email).first()
    if not user:
        user = User(email=investor.email, name=investor.name, role="INVESTOR")
        db.add(user)
        db.flush()

    inv = Investor(
        user_id=user.id,
        name=investor.name,
        firm=investor.firm,
        investment_range=investor.investment_range,
        industries=investor.industries,
    )
    db.add(inv)
    db.commit()
    db.refresh(inv)
    return inv
