from core.database import Base
from sqlalchemy.orm import relationship
from enum import Enum
from sqlalchemy import Column, Integer, ForeignKey, String, DateTime
from sqlalchemy import Enum as SQLEnum
from datetime import datetime


class Theme(str, Enum):
    Light = "light"
    Dark = "dark"


class BioPage(Base):
    __tablename__ = "biopages"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    root_link_id = Column(Integer, ForeignKey("links.id"), unique=True, nullable=False, index=True)
    title = Column(String, nullable=False)
    description = Column(String, nullable=True)
    profile_image_url = Column(String, nullable=True)
    theme = Column(SQLEnum(Theme), default=Theme.Dark, nullable=False)
    accent_color = Column(String, default="indigo", nullable=False)
    link_style = Column(String, default="brand", nullable=False)
    wallpaper_url = Column(String, nullable=True)
    photo_shape = Column(String, default="circle", nullable=False)
    photo_size = Column(Integer, default=96, nullable=False)
    photo_border = Column(Integer, default=3, nullable=False)
    photo_shadow = Column(Integer, default=20, nullable=False)
    font_family = Column(String, default="system", nullable=False)
    name_size = Column(Integer, default=24, nullable=False)
    description_size = Column(Integer, default=15, nullable=False)
    link_size = Column(Integer, default=15, nullable=False)
    name_weight = Column(Integer, default=700, nullable=False)
    description_weight = Column(Integer, default=400, nullable=False)
    link_spacing = Column(Integer, default=12, nullable=False)
    title_padding = Column(Integer, default=18, nullable=False)
    description_padding = Column(Integer, default=10, nullable=False)
    first_link_padding = Column(Integer, default=28, nullable=False)
    top_padding = Column(Integer, default=48, nullable=False)
    background_type = Column(String, default="gradient", nullable=False)
    background_color = Column(String, nullable=True)
    background_color_2 = Column(String, nullable=True)
    link_color = Column(String, nullable=True)
    content_width = Column(Integer, default=420, nullable=False)
    content_alignment = Column(String, default="center", nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship(
        "User",
        back_populates="bio_pages",
    )

    root_link = relationship(
        "Link",
        back_populates="bio_page",
    )

    bio_links = relationship(
        "BioLink",
        back_populates="bio_page",
        cascade="all, delete-orphan",
        order_by="BioLink.position",
    )
