from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status

FREE_MAX_DAYS = 30
PREMIUM_DEFAULT_DAYS = 365


def resolve_expiration(is_premium: bool, requested) -> datetime:
    now = datetime.utcnow()

    if requested is None:
        days = PREMIUM_DEFAULT_DAYS if is_premium else FREE_MAX_DAYS
        return now + timedelta(days=days)

    if requested.tzinfo is not None:
        requested = requested.astimezone(timezone.utc).replace(tzinfo=None)

    if requested <= now:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Expiration date must be in the future.",
        )

    if not is_premium:
        if requested > now + timedelta(days=FREE_MAX_DAYS):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Free plan links can expire at most {FREE_MAX_DAYS} days out.",
            )

    return requested