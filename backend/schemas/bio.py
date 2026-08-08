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
    photo_shape: str = "circle"
    photo_size: int = 96
    photo_border: int = 3
    photo_shadow: int = 20
    font_family: str = "system"
    name_size: int = 24
    description_size: int = 15
    link_size: int = 15
    name_weight: int = 700
    description_weight: int = 400
    link_spacing: int = 12
    title_padding: int = 18
    description_padding: int = 10
    first_link_padding: int = 28
    top_padding: int = 48
    theme: Theme = Theme.Dark
    accent_color: str = "indigo"
    link_style: str = "brand"
    background_type: str = "gradient"
    background_color: Optional[str] = None
    background_color_2: Optional[str] = None
    link_color: Optional[str] = None
    content_width: int = 420
    content_alignment: str = "center"
    custom_alias: Optional[str] = None
    expiration_date: Optional[datetime] = None


class BioPageUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    profile_image_url: Optional[str] = None
    wallpaper_url: Optional[str] = None
    photo_shape: Optional[str] = None
    photo_size: Optional[int] = None
    photo_border: Optional[int] = None
    photo_shadow: Optional[int] = None
    font_family: Optional[str] = None
    name_size: Optional[int] = None
    description_size: Optional[int] = None
    link_size: Optional[int] = None
    name_weight: Optional[int] = None
    description_weight: Optional[int] = None
    link_spacing: Optional[int] = None
    title_padding: Optional[int] = None
    description_padding: Optional[int] = None
    first_link_padding: Optional[int] = None
    top_padding: Optional[int] = None
    theme: Optional[Theme] = None
    accent_color: Optional[str] = None
    link_style: Optional[str] = None
    background_type: Optional[str] = None
    background_color: Optional[str] = None
    background_color_2: Optional[str] = None
    link_color: Optional[str] = None
    content_width: Optional[int] = None
    content_alignment: Optional[str] = None
    expiration_date: Optional[datetime] = None


class BioLinkCreate(BaseModel):
    destination_url: HttpUrl
    display_alias: str
    position: Optional[int] = 1
    icon: Optional[str] = None


class BioLinkUpdate(BaseModel):
    destination_url: Optional[HttpUrl] = None
    display_alias: Optional[str] = None
    position: Optional[int] = None
    icon: Optional[str] = None


class PublicBioLink(BaseModel):
    display_alias: str
    destination_url: HttpUrl
    position: int
    icon: Optional[str] = None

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
