from datetime import timedelta
from fastapi import APIRouter,HTTPException,Depends,status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from core.database import get_db
from core.security import verify_password,get_password_hash,create_access_token,get_current_user
from models import User
from schemas.users import TokenResponse,CreateUserRequest,CreateUserResponse,GoogleLoginRequest
from google.oauth2 import id_token
from google.auth.transport import requests
import os

router = APIRouter(prefix="/api/user",tags=["user"])

@router.post("/create",status_code=status.HTTP_201_CREATED,response_model=CreateUserResponse)
def create_users(
    payload: CreateUserRequest,
    db: Session = Depends(get_db),

):
    
    print(payload.email)
    print(payload.password)
    existing = db.query(User).filter(User.email == payload.email).first()

    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="User already exists"
        )

    new_user = User(
        email=payload.email,
        hashed_password=get_password_hash(payload.password)
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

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
        )

        db.add(user)
        db.commit()
        db.refresh(user)

    token = create_access_token(
        data={"sub": user.email},
        expires_delta=timedelta(hours=12),
    )

    return {
        "access_token": token,
        "token_type": "bearer",
    }

@router.get("/me",response_model=CreateUserResponse)
def get_me(
    current_user: User = Depends(get_current_user)
):
    return current_user



@router.post("/upgrade", status_code=status.HTTP_202_ACCEPTED)
def upgrade_user(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    current_user.is_premium_user = True

    for link in current_user.links:
        link.expiration_date += timedelta(days=365)

    db.commit()
    db.refresh(current_user)

    return {
        "message": "Upgrade Successful"
    }

