import random
import string
from models import Link
from sqlalchemy.orm import Session

ALPHABET = string.ascii_letters + string.digits
CODE_LENGTH = 6


def generate_unique_short_code(db: Session) -> str:
    """Generate a unique short code."""

    while True:
        code = "".join(random.choices(ALPHABET, k=CODE_LENGTH))

        exists = (
            db.query(Link)
            .filter(Link.shortened_link == code)
            .first()
        )

        if not exists:
            return code