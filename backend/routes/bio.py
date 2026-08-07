from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from core.database import get_db
from core.security import get_current_user
from models import User
from schemas.bio import BioPageCreate,BioPageUpdate,BioLinkUpdate,BioLinkCreate
from services.bio_pages import BioService

router = APIRouter(prefix="/bio-pages",tags=["Bio Pages"])



@router.post("/")
def create_bio_page(bio_data: BioPageCreate,db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)):

    return BioService.create_bio_page(
        db=db,
        current_user=current_user,
        bio_data=bio_data
    )


@router.get("/")
def get_my_bio_pages(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return BioService.get_my_bio_pages(
        db,
        current_user,
    )


@router.get("/{bio_page_id}")
def get_bio_page(
    bio_page_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return BioService.get_bio_page(
        db,
        current_user,
        bio_page_id,
    )


@router.put("/{bio_page_id}")
def update_bio_page(
    bio_page_id: int,
    data: BioPageUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return BioService.update_bio_page(
        db,
        current_user,
        bio_page_id,
        data,
    )


@router.delete("/{bio_page_id}")
def delete_bio_page(
    bio_page_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return BioService.delete_bio_page(
        db,
        current_user,
        bio_page_id,
    )


from schemas.bio import BioLinkCreate


@router.post("/{bio_page_id}/links")
def create_bio_link(
    bio_page_id:int,
    data:BioLinkCreate,
    db:Session=Depends(get_db),
    current_user:User=Depends(get_current_user),
):

    return BioService.create_bio_link(
        db,
        current_user,
        bio_page_id,
        data,
    )


@router.put("/links/{bio_link_id}")
def update_bio_link(
    bio_link_id:int,
    data:BioLinkUpdate,
    db:Session=Depends(get_db),
    current_user:User=Depends(get_current_user),
):

    return BioService.update_bio_link(
        db,
        current_user,
        bio_link_id,
        data,
    )



@router.delete("/links/{bio_link_id}")
def delete_bio_link(
    bio_link_id:int,
    db:Session=Depends(get_db),
    current_user:User=Depends(get_current_user),
):

    return BioService.delete_bio_link(
        db,
        current_user,
        bio_link_id,
    )