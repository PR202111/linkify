from datetime import timedelta
from fastapi import APIRouter,HTTPException,Depends,status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from core.database import get_db
from core.security import verify_password,get_password_hash,create_access_token,get_current_user
from core.mail_service import send_mail
from core.otp_store import generate_otp, store_otp, verify_otp
from models import User
from schemas.users import (
    TokenResponse,
    CreateUserRequest,
    CreateUserResponse,
    GoogleLoginRequest,
    SetPasswordRequest,
    ChangePasswordRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    SendOtpRequest,
    VerifyOtpRequest,
    MeResponse,
)
from google.oauth2 import id_token
from google.auth.transport import requests
import os

router = APIRouter(prefix="/api/user",tags=["user"])

@router.post("/create",status_code=status.HTTP_201_CREATED,response_model=CreateUserResponse)
def create_users(
    payload: CreateUserRequest,
    db: Session = Depends(get_db),

):
    existing = db.query(User).filter(User.email == payload.email).first()

    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="User already exists"
        )

    user_data = {
        "email": payload.email,
        "hashed_password": None,
    }

    if payload.password:
        user_data["hashed_password"] = get_password_hash(payload.password)
        user_data["email_verified"] = True

    new_user = User(**user_data)

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    if not payload.password:
        code = generate_otp()
        store_otp(payload.email, code)

        send_mail(
            to_email=payload.email,
            subject="Verify your email for Linkify",
            text=(
                f"Welcome to Linkify! Your verification code is: {code}\n\n"
                "Please verify your email to continue. "
                "This code is valid for 10 minutes."
            ),
        )

    send_mail(
        to_email=payload.email,
        subject="Welcome to Linkify 🎉",
        text=(
            "Your Linkify account has been created.\n\n"
            "You can now start creating short, trackable links.\n"
            "Welcome aboard!"
        ),
    )

    return new_user


@router.post("/login", response_model=TokenResponse)
def user_login(
    payload: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.email == payload.username).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials"
        )
    if user.hashed_password is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This account uses Google Sign-In."
        )
    if not user.email_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Please verify your email first.",
        )

    if not verify_password(
        payload.password,
        user.hashed_password
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials"
        )

    token = create_access_token(
        data={"sub": str(user.email)},
        expires_delta=timedelta(hours=12)
    )

    return {
        "access_token": token,
        "token_type": "bearer"
    }


@router.post("/send-otp")
def send_otp(
    payload: SendOtpRequest,
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.email == payload.email).first()

    if user:
        if user.email_verified:
            return {"message": "Email already verified."}
    else:
        user = User(
            email=payload.email,
            hashed_password=None,
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    code = generate_otp()
    store_otp(payload.email, code)

    send_mail(
        to_email=payload.email,
        subject="Your Linkify verification code",
        text=(
            f"Your verification code is: {code}\n\n"
            "This code is valid for 10 minutes."
        ),
    )

    return {"message": "Verification code sent."}


@router.post("/verify-otp")
def verify_otp_endpoint(
    payload: VerifyOtpRequest,
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.email == payload.email).first()

    if not user:
        user = User(
            email=payload.email,
            hashed_password=get_password_hash(payload.password) if payload.password else None,
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    if not verify_otp(payload.email, payload.otp):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired verification code."
        )

    user.email_verified = True
    if payload.password:
        user.hashed_password = get_password_hash(payload.password)
    db.commit()
    db.refresh(user)

    send_mail(
        to_email=user.email,
        subject="Welcome to Linkify 🎉",
        text=(
            "Your Linkify account has been created.\n\n"
            "You can now start creating short, trackable links.\n"
            "Welcome aboard!"
        ),
    )

    return {"message": "Email verified successfully."}


@router.post("/google", response_model=TokenResponse)
def google_login(
    payload: GoogleLoginRequest,
    db: Session = Depends(get_db),
):
    try:
        google_info = id_token.verify_oauth2_token(
            payload.id_token,
            requests.Request(),
            os.getenv("GOOGLE_CLIENT_ID"),
        )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Google token",
        )

    email = google_info["email"]
    google_id = google_info["sub"]

    user = db.query(User).filter(User.email == email).first()

    if user:
        if user.google_id is None:
            user.google_id = google_id
            db.commit()
            db.refresh(user)
    else:
        user = User(
            email=email,
            google_id=google_id,
            hashed_password=None,
            email_verified=True,
        )

        db.add(user)
        db.commit()
        db.refresh(user)

        send_mail(
            to_email=email,
            subject="Welcome to Linkify 🎉",
            text=(
                "Your Linkify account has been created.\n\n"
                "You can now start creating short, trackable links.\n"
                "Welcome aboard!"
            ),
        )

    token = create_access_token(
        data={"sub": user.email},
        expires_delta=timedelta(hours=12),
    )

    return {
        "access_token": token,
        "token_type": "bearer",
    }


@router.get("/me",response_model=MeResponse)
def get_me(
    current_user: User = Depends(get_current_user)
):
    return MeResponse(
        id=current_user.id,
        email=current_user.email,
        is_premium_user=current_user.is_premium_user,
        number_of_links=current_user.number_of_links,
        email_verified=current_user.email_verified,
        has_password=current_user.hashed_password is not None,
    )


@router.post("/set-password")
def set_password(
    payload: SetPasswordRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not current_user.email_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Email must be verified before setting a password.",
        )

    if current_user.hashed_password is not None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You already have a password.",
        )

    current_user.hashed_password = get_password_hash(payload.password)
    db.commit()
    db.refresh(current_user)

    return {"message": "Password set successfully"}


@router.post("/change-password")
def change_password(
    payload: ChangePasswordRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.hashed_password is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This account uses Google Sign-In. Use 'Set a password' instead.",
        )

    if not verify_password(payload.old_password, current_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Old password is incorrect.",
        )

    current_user.hashed_password = get_password_hash(payload.new_password)
    db.commit()
    db.refresh(current_user)

    return {"message": "Password changed successfully"}


@router.post("/forgot-password")
def forgot_password(
    payload: ForgotPasswordRequest,
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.email == payload.email).first()

    if user is not None and user.hashed_password is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This account was created with Google Sign-In and has no password to reset.",
        )

    code = generate_otp()
    store_otp(payload.email, code)

    send_mail(
        to_email=payload.email,
        subject="Your password reset code",
        text=(
            f"Your password reset code is: {code}\n\n"
            "This code is valid for 10 minutes. "
            "If you did not request this, you can ignore this email."
        ),
    )

    return {"message": "If the email exists, a reset code has been sent."}


@router.post("/reset-password")
def reset_password(
    payload: ResetPasswordRequest,
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.email == payload.email).first()

    if not user or user.hashed_password is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This account was created with Google Sign-In and has no password to reset.",
        )
    if user.google_id is not None:
        user.google_id = None

    if not verify_otp(payload.email, payload.otp):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset code.",
        )

    user.hashed_password = get_password_hash(payload.new_password)
    user.email_verified = True
    db.commit()
    db.refresh(user)

    return {"message": "Password reset successfully"}


@router.post("/upgrade", status_code=status.HTTP_202_ACCEPTED)
def upgrade_user(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    if not current_user.email_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Email must be verified before upgrading.",
        )

    current_user.is_premium_user = True

    for link in current_user.links:
        link.expiration_date += timedelta(days=365)

    db.commit()
    db.refresh(current_user)

    return {
        "message": "Upgrade Successful"
    }