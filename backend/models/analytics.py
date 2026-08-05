from core.database import Base
from sqlalchemy import Column,Integer,String,ForeignKey,Date
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

 

class CountryInfo(Base):
    __tablename__ = "countryinfo"

    id = Column(Integer, primary_key=True, index=True)
    link_id = Column(Integer, ForeignKey("links.id"), nullable=False, index=True)
    country_name = Column(String, nullable=False)
    link_used_count = Column(Integer, default=0)

    owner = relationship(
        "Link",
        back_populates="countryinfo"
    )

    


class DeviceInfo(Base):
    __tablename__ = "deviceinfo"

    id = Column(Integer, primary_key=True, index=True)
    link_id = Column(Integer, ForeignKey("links.id"), nullable=False, index=True)
    device_type = Column(String, nullable=False)
    link_used_count = Column(Integer, default=0)

    owner = relationship(
        "Link",
        back_populates="deviceinfo"
    )

    


class DayInfo(Base):
    __tablename__ = "dayinfo"

    id = Column(Integer, primary_key=True, index=True)
    link_id = Column(Integer, ForeignKey("links.id"), nullable=False, index=True)
    day = Column(Date, default=func.current_date())
    link_used_count = Column(Integer, default=0)

    owner = relationship(
        "Link",
        back_populates="dayinfo"
    )