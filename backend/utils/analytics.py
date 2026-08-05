from datetime import date
from fastapi import Request
from sqlalchemy.orm import Session
from models import Link, CountryInfo, DeviceInfo, DayInfo

import geoip2.database

reader = geoip2.database.Reader(
    "geoip/GeoLite2-Country.mmdb"
)

def get_client_ip(request: Request) -> str:
    forwarded = request.headers.get("X-Forwarded-For")

    if forwarded:
        return forwarded.split(",")[0].strip()

    return request.client.host

import geoip2.errors

def get_country(request: Request) -> str:
    ip = get_client_ip(request)

    # Localhost while developing
    if ip in ("127.0.0.1", "::1"):
        return "Local"

    try:
        response = reader.country(ip)

        return response.country.name or "Unknown"

    except geoip2.errors.AddressNotFoundError:
        return "Unknown"

    except Exception:
        return "Unknown"
    

def get_device_type(user_agent: str) -> str:
    """
    Detect device type from User-Agent.
    """

    user_agent = user_agent.lower()

    if "ipad" in user_agent or "tablet" in user_agent:
        return "Tablet"

    if (
        "mobile" in user_agent
        or "android" in user_agent
        or "iphone" in user_agent
    ):
        return "Mobile"

    return "Desktop"


def update_analytics(db: Session,request: Request,link: Link):
    
    user_agent = request.headers.get("User-Agent", "")
    device = get_device_type(user_agent)
    country = get_country(request)
    today = date.today()
    


    country_info = (db.query(CountryInfo)
        .filter(
            CountryInfo.link_id == link.id,
            CountryInfo.country_name == country,
        ).first())

    if country_info:
        country_info.link_used_count += 1
    else:
        db.add(
            CountryInfo(
                link_id=link.id,
                country_name=country,
                link_used_count=1,
            )
        )


    device_info = (db.query(DeviceInfo)
        .filter(
            DeviceInfo.link_id == link.id,
            DeviceInfo.device_type == device,
        ).first())

    if device_info:
        device_info.link_used_count += 1
    else:
        db.add(
            DeviceInfo(
                link_id=link.id,
                device_type=device,
                link_used_count=1,
            )
        )

    day_info = (
        db.query(DayInfo)
        .filter(
            DayInfo.link_id == link.id,
            DayInfo.day == today,
        ).first())

    if day_info:
        day_info.link_used_count += 1
    else:
        db.add(
            DayInfo(
                link_id=link.id,
                day=today,
                link_used_count=1,
            )
        )