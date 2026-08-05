from pydantic import BaseModel
from typing import Optional


class TopLink(BaseModel):
    short_code: str
    original_link: str
    clicks: int


class UserStatsResponse(BaseModel):
    total_clicks: int
    clicks_this_week: int
    top_link: Optional[TopLink] = None
    expiring_soon: int
