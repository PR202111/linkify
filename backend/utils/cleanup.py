from datetime import datetime
from sqlalchemy.orm import Session

from core.database import Session_local
from models import Link, BioPage, LinkType


def delete_expired_links():
    db: Session = Session_local()

    try:
        expired_links = (
            db.query(Link)
            .filter(
                Link.expiration_date < datetime.utcnow(),
                Link.link_type == LinkType.NORMAL,
            )
            .all()
        )

        for link in expired_links:
            db.delete(link)

        db.commit()

        print(f"Deleted {len(expired_links)} expired normal links.")

    finally:
        db.close()


def delete_expired_bio_pages():
    db: Session = Session_local()

    try:
        expired_root_links = (
            db.query(Link)
            .filter(
                Link.expiration_date < datetime.utcnow(),
                Link.link_type == LinkType.BIO_ROOT,
            )
            .all()
        )

        for root_link in expired_root_links:
            bio_page = (
                db.query(BioPage)
                .filter(BioPage.root_link_id == root_link.id)
                .first()
            )
            if bio_page:
                db.delete(bio_page)
            db.delete(root_link)

        db.commit()

        print(f"Deleted {len(expired_root_links)} expired bio pages (and their links).")

    finally:
        db.close()