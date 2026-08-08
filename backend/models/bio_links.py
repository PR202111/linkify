from core.database import Base
from sqlalchemy.orm import relationship
from sqlalchemy import Column, Integer, ForeignKey, String, DateTime
from datetime import datetime


class BioLink(Base):
    __tablename__ = "biolinks"

    id = Column(Integer, primary_key=True, index=True)
    bio_page_id = Column(Integer, ForeignKey("biopages.id"), nullable=False, index=True)
    destination_url = Column(String(2048), nullable=False)
    display_alias = Column(String, nullable=False)
    position = Column(Integer, nullable=False,default=1)
    icon = Column(String,nullable=True)
    created_at = Column(DateTime,default=datetime.utcnow)
    updated_at = Column(DateTime,default=datetime.utcnow,onupdate=datetime.utcnow)

    bio_page = relationship(
        "BioPage",
        back_populates="bio_links",
    )
    
    

    