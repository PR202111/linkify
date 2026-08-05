from pydantic import BaseModel,EmailStr,Field
from datetime import datetime

class CreateLinkRequest(BaseModel):
    link: str


class CreateLinkResponse(BaseModel):
  shortened_link:str
  original_link:str
  expiration_date:datetime

class CreateCustomLinkRequest(BaseModel):
  original_link: str
  custom_code: str