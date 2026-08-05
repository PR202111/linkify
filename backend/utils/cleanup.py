from datetime import datetime
from sqlalchemy.orm import Session

from core.database import Session_local
from models import Link


def delete_expired_links():
    db: Session = Session_local()

    try:
        expired_links = (
            db.query(Link)
            .filter(Link.expiration_date < datetime.utcnow())
            .all()
        )

        for link in expired_links:
            db.delete(link)

        db.commit()

        print(f"Deleted {len(expired_links)} expired links.")

    finally:
        db.close()