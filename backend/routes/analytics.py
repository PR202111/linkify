from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from core.database import get_db
from core.security import get_current_user
from models import Link, User
from services.analytics import (
    get_weekly_traffic,
    get_monthly_traffic,
    get_yearly_traffic,
    get_device_stats,
    get_country_stats,
    get_analytics_summary,
)

router = APIRouter(prefix="/api/analytics",tags=["Analytics"],)

def get_user_link(
    db: Session,
    short_code: str,
    current_user: User,
) -> Link:

    link = (
        db.query(Link)
        .filter(
            Link.shortened_link == short_code,
            Link.user_id == current_user.id,
        )
        .first()
    )

    if not link:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Link not found.",
        )

    return link


@router.get("/{short_code}/week")
def weekly_analytics(short_code: str,db: Session = Depends(get_db),current_user: User = Depends(get_current_user)):

    link = get_user_link(db,short_code,current_user)
    return get_weekly_traffic(db,link.id)




@router.get("/{short_code}/month")
def monthly_analytics(
    short_code: str,
    month: int = Query(..., ge=1, le=12),
    year: int = Query(..., ge=2000),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    link = get_user_link(db,short_code,current_user)
    return get_monthly_traffic(db,link.id,month,year)



@router.get("/{short_code}/year")
def yearly_analytics(
    short_code: str,
    year: int = Query(..., ge=2000),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    link = get_user_link(db,short_code,current_user)
    return get_yearly_traffic(db,link.id,year)



@router.get("/{short_code}/stats")
def analytics_stats(
    short_code: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    link = get_user_link(db,short_code,current_user)

    return {
        "devices": get_device_stats(db,link.id),
        "countries": get_country_stats(db,link.id)
    }


@router.get("/{short_code}/summary")
def analytics_summary(
    short_code: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    link = get_user_link(db, short_code, current_user)
    return get_analytics_summary(db, link)