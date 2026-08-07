from datetime import date, timedelta
from sqlalchemy.orm import Session
from calendar import monthrange
from models import DayInfo
from schemas.analytics import TrafficPoint
from sqlalchemy import extract, func
from models import DeviceInfo
from schemas.analytics import DeviceAnalytics
from models import CountryInfo
from schemas.analytics import CountryAnalytics


def get_weekly_traffic(db: Session,link_id: int) -> list[TrafficPoint]:

    today = date.today()
    start_date = today - timedelta(days=6)

    rows = (db.query(DayInfo).filter(DayInfo.link_id == link_id,DayInfo.day >= start_date,DayInfo.day <= today).all())

    click_map = {row.day: row.link_used_count for row in rows}

    traffic = []

    current = start_date

    while current <= today:
        traffic.append(
            TrafficPoint(
                label=current.strftime("%d %b %Y"),
                clicks=click_map.get(current, 0),
            )
        )

        current += timedelta(days=1)

    return traffic



def get_monthly_traffic(db: Session,link_id: int,month: int,year: int) -> list[TrafficPoint]:

    days_in_month = monthrange(year, month)[1]
    start_date = date(year, month, 1)
    end_date = date(year, month, days_in_month)

    rows = (
        db.query(DayInfo)
        .filter(
            DayInfo.link_id == link_id,
            DayInfo.day >= start_date,
            DayInfo.day <= end_date,
        )
        .all()
    )

    click_map = {
        row.day: row.link_used_count
        for row in rows
    }

    traffic = []

    for day in range(1, days_in_month + 1):
        current = date(year, month, day)

        traffic.append(
            TrafficPoint(
                label=current.strftime("%d %b %Y"),
                clicks=click_map.get(current, 0),
            )
        )

    return traffic


def get_yearly_traffic(db: Session,link_id: int,year: int) -> list[TrafficPoint]:

    rows = (db.query(extract("month", DayInfo.day).label("month"),func.sum(DayInfo.link_used_count).label("clicks"))
        .filter(
            DayInfo.link_id == link_id,
            extract("year", DayInfo.day) == year,
        )
        .group_by(extract("month", DayInfo.day))
        .all()
    )

    click_map = {
        int(row.month): row.clicks
        for row in rows
    }

    traffic = []

    for month in range(1, 13):
        traffic.append(
            TrafficPoint(
                label=date(year, month, 1).strftime("%b %Y"),
                clicks=click_map.get(month, 0),
            )
        )

    return traffic




def get_device_stats(db: Session,link_id: int) -> list[DeviceAnalytics]:

    rows = (
        db.query(
            DeviceInfo.device_type,
            func.sum(DeviceInfo.link_used_count).label("clicks"),
        )
        .filter(DeviceInfo.link_id == link_id)
        .group_by(DeviceInfo.device_type)
        .all()
    )

    total_clicks = sum(row.clicks for row in rows)

    if total_clicks == 0:
        return []

    devices = []

    for row in rows:
        devices.append(
            DeviceAnalytics(
                device=row.device_type,
                percentage=round(
                    (row.clicks / total_clicks) * 100,
                    2,
                ),
            )
        )

    return devices


def get_country_stats(db: Session,link_id: int) -> list[CountryAnalytics]:

    rows = (
        db.query(
            CountryInfo.country_name,
            func.sum(CountryInfo.link_used_count).label("clicks"),
        )
        .filter(CountryInfo.link_id == link_id)
        .group_by(CountryInfo.country_name)
        .all()
    )

    total_clicks = sum(row.clicks for row in rows)

    if total_clicks == 0:
        return []

    countries = []

    for row in rows:
        countries.append(
            CountryAnalytics(
                country=row.country_name,
                percentage=round(
                    (row.clicks / total_clicks) * 100,
                    2,
                ),
            )
        )

    return countries


def get_analytics_summary(db: Session, link) -> dict:

    devices = get_device_stats(db, link.id)
    countries = get_country_stats(db, link.id)
    week_traffic = get_weekly_traffic(db, link.id)

    top_device = max(devices, key=lambda d: d.percentage, default=None)
    top_country = max(countries, key=lambda c: c.percentage, default=None)
    busiest = max(week_traffic, key=lambda t: t.clicks, default=None)

    return {
        "short_code": link.shortened_link,
        "original_link": link.original_link,
        "total_clicks": link.link_used_count,
        "expiration_date": link.expiration_date,
        "top_device": top_device.model_dump() if top_device else None,
        "top_country": top_country.model_dump() if top_country else None,
        "busiest_day": busiest.label if busiest and busiest.clicks > 0 else None,
        "week_traffic": [point.model_dump() for point in week_traffic],
    }