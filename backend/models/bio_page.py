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
    root_link_id = Column(Integer, ForeignKey("links.id"),unique=True, nullable=False, index=True)
    title = Column(String, nullable=False)
    description = Column(String, nullable=True)
    profile_image_url = Column(String,nullable=True)
    theme = Column(SQLEnum(Theme),default=Theme.Light,nullable=False)
    accent_color = Column(String,default="indigo",nullable=False)
    link_style = Column(String,default="brand",nullable=False)
    wallpaper_url = Column(String,nullable=True)
    photo_position = Column(String,default="top",nullable=False)
    photo_shape = Column(String,default="circle",nullable=False)
    photo_size = Column(String,default="medium",nullable=False)
    font_family = Column(String,default="system",nullable=False)
    text_size = Column(String,default="medium",nullable=False)
    link_spacing = Column(String,default="normal",nullable=False)
    created_at = Column(DateTime,default=datetime.utcnow)
    updated_at = Column(DateTime,default=datetime.utcnow,onupdate=datetime.utcnow)
    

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