import re
import urllib.request
from urllib.parse import urlparse

from fastapi import APIRouter
from fastapi.responses import Response

router = APIRouter(prefix="/api", tags=["Media"])

MAX_BYTES = 12 * 1024 * 1024  # 12 MB
UA = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"
)


def _drive_file_id(url: str) -> str | None:
    m = re.search(r"/file/d/([A-Za-z0-9_-]+)", url)
    if m:
        return m.group(1)
    m = re.search(r"[?&]id=([A-Za-z0-9_-]+)", url)
    return m.group(1) if m else None


def _fetch(url: str):
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": UA,
            "Accept": "image/webp,image/*,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.9",
        },
    )
    resp = urllib.request.urlopen(req, timeout=20)
    data = resp.read(MAX_BYTES + 1)
    return data, resp.headers.get("Content-Type", "application/octet-stream")


def _drive_image_ph(id: str):
    # Don't trust intermediary HTML; if a shared file, extract consent token and fetch.
    try:
        data, ctype = _fetch(f"https://drive.google.com/uc?export=download&id={id}")
    except Exception:
        return None, None
    if ctype.startswith("image/"):
        return data, ctype
    # Consent / virus-scan page -> grab the confirm token and re-fetch.
    text = data.decode("utf-8", "ignore")
    m = re.search(r"name=\"(?:confirm|uuid)\"\s+value=\"([A-Za-z0-9_-]+)\"", text)
    if not m:
        m = re.search(r"[?&]confirm=([A-Za-z0-9_-]+)", text)
    if m:
        token = m.group(1)
        try:
            return _fetch(
                f"https://drive.google.com/uc?export=download&id={id}&confirm={token}"
            )
        except Exception:
            return None, None
    return None, None


@router.get("/media")
def proxy_image(url: str):
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https"):
        return Response(b"Invalid scheme", status_code=400)

    host = (parsed.hostname or "").lower()
    if host in ("localhost", "127.0.0.1", "::1", "0.0.0.0") or host.endswith(".local"):
        return Response(b"Blocked", status_code=400)

    # Direct image URLs (incl. ordinary hosts): just fetch.
    if "drive.google.com" in host:
        file_id = _drive_file_id(url)
        if not file_id:
            return Response(b"Invalid drive url", status_code=400)
        data, ctype = _drive_image_ph(file_id)
        if data is None:
            return Response(b"Image is not publicly shared", status_code=403)
    else:
        try:
            data, ctype = _fetch(url)
        except Exception:
            return Response(b"Failed to fetch image", status_code=502)

    if len(data) == 0 or len(data) > MAX_BYTES:
        return Response(b"Image too large or empty", status_code=502)
    if not ctype.startswith("image/"):
        return Response(b"Not an image", status_code=502)

    return Response(
        content=data,
        media_type=ctype,
        headers={"Cache-Control": "public, max-age=86400"},
    )