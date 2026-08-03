from datetime import timedelta
from fastapi import APIRouter,HTTPException,Depends,status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from core.database import get_db
from core.security import verify_password,get_password_hash,create_access_token,get_current_user
from models import User
from schemas.users import TokenResponse,CreateUserRequest,CreateUserResponse

router = APIRouter(prefix="/api/user",tags=["user"])

@router.post("/create",status_code=status.HTTP_201_CREATED,response_model=CreateUserResponse)
def create_users(
    payload: CreateUserRequest,
    db: Session = Depends(get_db),

):
    print("Indide Create")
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

    print("Inside Login\n")
    print(payload.username)
    print(payload.password)
    user = db.query(User).filter(User.email == payload.username).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials"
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

@router.get("/me",response_model=CreateUserResponse)
def get_me(
    current_user: User = Depends(get_current_user)
):
    return current_user