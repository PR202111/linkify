from enum import Enum
from pydantic import BaseModel, HttpUrl
from typing import Optional
from datetime import datetime


class Theme(str, Enum):
    Light = "light"
    Dark = "dark"


class BioPageCreate(BaseModel):
    title: str
    description: Optional[str] = None
    profile_image_url: Optional[str] = None
    wallpaper_url: Optional[str] = None
    photo_position: str = "top"
    photo_shape: str = "circle"
    photo_size: str = "medium"
    font_family: str = "system"
    text_size: str = "medium"
    link_spacing: str = "normal"
    theme: Theme = Theme.Light
    accent_color: str = "indigo"
    link_style: str = "brand"
    custom_alias: Optional[str] = None
    expiration_date: Optional[datetime] = None


class BioPageUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    profile_image_url: Optional[str] = None
    wallpaper_url: Optional[str] = None
    photo_position: Optional[str] = None
    photo_shape: Optional[str] = None
    photo_size: Optional[str] = None
    font_family: Optional[str] = None
    text_size: Optional[str] = None
    link_spacing: Optional[str] = None
    theme: Optional[Theme] = None
    accent_color: Optional[str] = None
    link_style: Optional[str] = None
    expiration_date: Optional[datetime] = None



class BioLinkCreate(BaseModel):
    destination_url: HttpUrl
    display_alias: str
    position: Optional[int] = 1


class BioLinkUpdate(BaseModel):
    destination_url: Optional[HttpUrl] = None
    display_alias: Optional[str] = None
    position: Optional[int] = None



class PublicBioLink(BaseModel):
    display_alias: str
    destination_url: HttpUrl
    position: int

    class Config:
        from_attributes = True



class PublicBioPage(BaseModel):
    title: str
    description: str | None
    profile_image_url: HttpUrl | None
    theme: Theme
    links: list[PublicBioLink]

    class Config:
        from_attributes = True