"""Investor schemas"""

from pydantic import BaseModel, Field
from datetime import datetime


class InvestorCreate(BaseModel):
    """Schema for creating an investor"""
    email: str = Field(..., description="User email")
    name: str = Field(..., min_length=1, max_length=200)
    firm: str = Field(..., min_length=1, max_length=200)
    investment_range: str = Field(..., description="e.g. 500K-2M")
    industries: str = Field(..., description="Comma-separated industries")


class InvestorResponse(BaseModel):
    """Schema for investor response"""

    id: int
    name: str
    firm: str
    investment_range: str
    industries: str
    total_invested: float
    created_at: datetime

    class Config:
        from_attributes = True
