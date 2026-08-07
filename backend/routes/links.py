from core.database import get_db
from core.security import get_current_user
from fastapi import APIRouter,HTTPException,status,Depends,Request
from fastapi.responses import RedirectResponse, StreamingResponse, HTMLResponse
from sqlalchemy.orm import Session
from schemas.links import CreateLinkRequest,CreateLinkResponse,CreateCustomLinkRequest,UpdateLinkRequest
from models import User,Link,LinkType
from datetime import datetime,timedelta
from dotenv import load_dotenv
from utils.shortner import generate_unique_short_code
from utils.analytics import update_analytics
from utils.link_validator import validate_custom_code
from fastapi.responses import StreamingResponse
from io import BytesIO
import qrcode
from services.bio_pages import BioService
from utils.expiration import resolve_expiration



import os

load_dotenv()
BASE_URL = os.getenv("BASE_URL")

if not BASE_URL:
    raise RuntimeError("No BASE_URL Provided")



router = APIRouter(prefix="/api/links",tags=["links"])
redirect_router = APIRouter()

@router.post(
    "/create",
    status_code=status.HTTP_201_CREATED,
    response_model=CreateLinkResponse
)
def create_link(
    payload: CreateLinkRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    max_links_allowed = 50 if current_user.is_premium_user else 10

    if current_user.number_of_links >= max_links_allowed:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Maximum link limit reached."
        )

    expiration = resolve_expiration(
        current_user.is_premium_user,
        payload.expiration_date,
    )

    short_code = generate_unique_short_code(db)
    

    link = Link(
        user_id=current_user.id,
        original_link=payload.link,
        shortened_link=short_code,
        expiration_date=expiration,
    )

    db.add(link)

    current_user.number_of_links += 1

    db.commit()
    db.refresh(link)

    return CreateLinkResponse(
        shortened_link=f"{BASE_URL}/{short_code}",
        original_link=link.original_link,
        expiration_date=link.expiration_date,
    )


@router.get("/")
def get_my_links(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    links = (
        db.query(Link)
        .filter(
            Link.user_id == current_user.id,
            Link.link_type != LinkType.BIO_ROOT,
        )
        .order_by(Link.id.desc())
        .all()
    )

    return links


@router.delete("/{short_code}", status_code=status.HTTP_204_NO_CONTENT)
def delete_link(
    short_code: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    link = (
        db.query(Link)
        .filter(
            Link.shortened_link == short_code,
            Link.user_id == current_user.id,
        )
        .first()
    )

    if not link:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Link not found."
        )

    db.delete(link)

    current_user.number_of_links = max(
        0,
        current_user.number_of_links - 1
    )

    db.commit()


@router.patch("/{short_code}")
def update_link(
    short_code: str,
    payload: UpdateLinkRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    link = (
        db.query(Link)
        .filter(
            Link.shortened_link == short_code,
            Link.user_id == current_user.id,
        )
        .first()
    )

    if not link:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Link not found."
        )

    if link.link_type == LinkType.BIO_ROOT:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Use bio page endpoints to update bio page links."
        )

    update_data = payload.model_dump(exclude_unset=True)

    if "original_link" in update_data and update_data["original_link"] is not None:
        link.original_link = update_data["original_link"]

    if "expiration_date" in update_data and update_data["expiration_date"] is not None:
        link.expiration_date = resolve_expiration(
            current_user.is_premium_user,
            update_data["expiration_date"],
        )

    db.commit()
    db.refresh(link)

    return {
        "id": link.id,
        "original_link": link.original_link,
        "shortened_link": link.shortened_link,
        "expiration_date": link.expiration_date,
        "link_used_count": link.link_used_count,
        "link_type": link.link_type.value,
    }


from fastapi import Request

@redirect_router.get("/{short_code}")
def redirect_link(
    short_code: str,
    request: Request,
    db: Session = Depends(get_db),
):
    # Find the link
    link = (
        db.query(Link)
        .filter(Link.shortened_link == short_code)
        .first()
    )

    if not link:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Link not found.",
        )

    # Get the owner of the link
    user = link.owner

    # Check expiration
    if link.expiration_date < datetime.utcnow():
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Link has expired.",
        )

    # Update click count
    link.link_used_count += 1

    # Update analytics for premium users
    if user.is_premium_user:
        update_analytics(
            db=db,
            request=request,
            link=link,
        )

    # Save all changes
    db.commit()

    if link.link_type == LinkType.BIO_ROOT:
        bio_page = BioService.get_public_bio_page(db, link)
        html_content = BioService.render_bio_page_html(bio_page)
        return HTMLResponse(
            content=html_content,
            status_code=status.HTTP_200_OK,
        )

    # Redirect to original URL
    return RedirectResponse(
        url=link.original_link,
        status_code=status.HTTP_302_FOUND,
    )


@router.post("/custom",status_code=status.HTTP_201_CREATED,response_model=CreateLinkResponse)
def create_custom_link(
    payload: CreateCustomLinkRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    if not current_user.is_premium_user:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Custom links are available only for premium users.",
        )

    max_links_allowed = 50

    if current_user.number_of_links >= max_links_allowed:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Maximum link limit reached.",
        )

    existing = (db.query(Link).filter(Link.shortened_link == payload.custom_code).first())

    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Custom link already exists.",
        )
    
    validate_custom_code(payload.custom_code)

    expiration = resolve_expiration(
        current_user.is_premium_user,
        payload.expiration_date,
    )

    link = Link(
        user_id=current_user.id,
        original_link=payload.original_link,
        shortened_link=payload.custom_code,
        expiration_date=expiration,
    )

    db.add(link)

    current_user.number_of_links += 1

    db.commit()
    db.refresh(link)

    return CreateLinkResponse(
        shortened_link=f"{BASE_URL}/{link.shortened_link}",
        original_link=link.original_link,
        expiration_date=link.expiration_date,
    )


@router.get("/{short_code}/qr")
def get_qr_code(
    short_code: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    link = (
        db.query(Link)
        .filter(
            Link.shortened_link == short_code,
            Link.user_id == current_user.id,
        )
        .first()
    )

    if not link:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Link not found.",
        )

    qr = qrcode.QRCode(
        version=1,
        box_size=10,
        border=4,
    )

    qr.add_data(f"{BASE_URL}/{short_code}")
    qr.make(fit=True)

    image = qr.make_image(
        fill_color="black",
        back_color="white",
    )

    buffer = BytesIO()
    image.save(buffer, format="PNG")
    buffer.seek(0)

    return StreamingResponse(
        buffer,
        media_type="image/png",
    )