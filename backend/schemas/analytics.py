from datetime import date
from pydantic import BaseModel


class TrafficPoint(BaseModel):
    label: str
    clicks: int


class DeviceAnalytics(BaseModel):
    device: str
    percentage: float


class CountryAnalytics(BaseModel):
    country: str
    percentage: float


class AnalyticsResponse(BaseModel):
    traffic: list[TrafficPoint]
    devices: list[DeviceAnalytics]
    countries: list[CountryAnalytics]