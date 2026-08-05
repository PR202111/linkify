from core.database import Base
from sqlalchemy import Column, Integer, ForeignKey, String,DateTime
from sqlalchemy.orm import relationship


class Link(Base):
    __tablename__ = "links"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    original_link = Column(String, nullable=False)
    shortened_link = Column(String, nullable=False)
    link_used_count = Column(Integer, default=0)
    expiration_date = Column(DateTime, nullable=False)

    owner = relationship(
        "User",
        back_populates="links"
    )
    countryinfo = relationship(
        "CountryInfo",
        back_populates="owner",
        cascade="all, delete-orphan"
    )

    deviceinfo = relationship(
        "DeviceInfo",
        back_populates="owner",
        cascade="all, delete-orphan"
    )

    dayinfo = relationship(
        "DayInfo",
        back_populates="owner",
        cascade="all, delete-orphan"
    )