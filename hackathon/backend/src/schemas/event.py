"""Event schemas"""

from pydantic import BaseModel, Field
from datetime import datetime


class EventCreate(BaseModel):
    """Schema for creating an event"""
    title: str = Field(..., min_length=1, max_length=200)
    date: datetime
    attendee_count: int = Field(default=0, ge=0)


class EventResponse(BaseModel):
    """Schema for event response"""

    id: int
    title: str
    date: datetime
    attendee_count: int
    created_at: datetime

    class Config:
        from_attributes = True
