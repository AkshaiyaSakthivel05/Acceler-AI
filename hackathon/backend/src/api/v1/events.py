"""Events API routes"""

from fastapi import APIRouter
from typing import List

from ...core.dependencies import DatabaseDep
from ...models.event import Event
from ...schemas.event import EventCreate, EventResponse

router = APIRouter()


@router.get("", response_model=List[EventResponse])
async def get_events(db: DatabaseDep):
    """Get upcoming events"""
    events = db.query(Event).order_by(Event.date.desc()).limit(20).all()
    return events


@router.post("", response_model=EventResponse)
async def create_event(event: EventCreate, db: DatabaseDep):
    """Create a new event"""
    ev = Event(title=event.title, date=event.date, attendee_count=event.attendee_count)
    db.add(ev)
    db.commit()
    db.refresh(ev)
    return ev
