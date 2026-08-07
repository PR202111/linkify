from core.database import Base
from sqlalchemy import Column, Integer, Boolean, String
from sqlalchemy.orm import relationship


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, nullable=False)
    hashed_password = Column(String, nullable=True)
    google_id = Column(String, nullable=True)
    email_verified = Column(Boolean, default=False, nullable=False)

    is_premium_user = Column(Boolean, default=False)
    number_of_links = Column(Integer, default=0)
    number_of_linktrees = Column(Integer, default=0)

    links = relationship(
        "Link",
        back_populates="owner",
        cascade="all, delete-orphan"
    )

    bio_pages = relationship(
        "BioPage",
        back_populates="user",
        cascade="all, delete-orphan",
    )
    
    