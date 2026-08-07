from pydantic import BaseModel,EmailStr,Field

class TokenResponse(BaseModel):
    access_token: str
    token_type: str


class CreateUserRequest(BaseModel):
    email: EmailStr
    password: str | None = None


class CreateUserResponse(BaseModel):
  id: int
  email: str
  is_premium_user: bool
  number_of_links: int


class GoogleLoginRequest(BaseModel):
    id_token: str


class SetPasswordRequest(BaseModel):
    password: str = Field(min_length=8)


class ChangePasswordRequest(BaseModel):
    old_password: str
    new_password: str = Field(min_length=8)


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    email: EmailStr
    otp: str
    new_password: str = Field(min_length=8)


class SendOtpRequest(BaseModel):
    email: EmailStr


class VerifyOtpRequest(BaseModel):
    email: EmailStr
    otp: str
    password: str | None = None


class MeResponse(BaseModel):
    id: int
    email: str
    is_premium_user: bool
    number_of_links: int
    email_verified: bool
    has_password: bool

    class Config:
        from_attributes = True