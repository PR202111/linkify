from pydantic import BaseModel,EmailStr,Field
from datetime import datetime
from typing import Optional

class CreateLinkRequest(BaseModel):
    link: str
    expiration_date: Optional[datetime] = None


class CreateLinkResponse(BaseModel):
  shortened_link:str
  original_link:str
  expiration_date:datetime

class CreateCustomLinkRequest(BaseModel):
  original_link: str
  custom_code: str
  expiration_date: Optional[datetime] = None

class UpdateLinkRequest(BaseModel):
  original_link: Optional[str] = None
  expiration_date: Optional[datetime] = None