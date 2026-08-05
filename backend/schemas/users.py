from pydantic import BaseModel,EmailStr,Field

class TokenResponse(BaseModel):
    access_token: str
    token_type: str


class CreateUserRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)


class CreateUserResponse(BaseModel):
  id: int
  email: str
  is_premium_user: bool
  number_of_links: int


class GoogleLoginRequest(BaseModel):
    id_token: str