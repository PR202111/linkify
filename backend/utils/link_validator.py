import re
from fastapi import HTTPException
RESERVED_CODES = {
    "api",
    "login",
    "register",
    "docs",
    "redoc",
    "openapi.json",
    
}


def validate_custom_code(code: str):
    if not re.fullmatch(r"[A-Za-z0-9_-]{3,30}", code):
        raise HTTPException(
            status_code=400,
            detail="Custom link must be 3-30 characters and contain only letters, numbers, '-' or '_'.",
        )

    if code.lower() in RESERVED_CODES:
        raise HTTPException(
            status_code=400,
            detail="This custom link is reserved.",
        )