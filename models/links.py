from core.database import Base
from sqlalchemy import Column, Integer, ForeignKey, String
from sqlalchemy.orm import relationship


class Link(Base):
    __tablename__ = "links"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    original_link = Column(String, nullable=False)
    shortened_link = Column(String, nullable=False)
    link_used_count = Column(Integer, default=0)

    owner = relationship(
        "User",
        back_populates="links"
    )