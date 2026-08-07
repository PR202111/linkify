import os
import secrets
import time
import threading

from dotenv import load_dotenv

load_dotenv()

# OTP TTL in seconds
OTP_TTL = int(os.getenv("OTP_TTL", "600"))  # 10 minutes
OTP_LENGTH = int(os.getenv("OTP_LENGTH", "6"))

_redis = None
_redis_available = None

# In-memory fallback: {email: (code, expires_at, attempts)}
_mem_store: dict[str, tuple[str, int, int]] = {}
_mem_lock = threading.Lock()
MAX_ATTEMPTS = 5


def _get_redis():
    global _redis, _redis_available
    if _redis_available is False:
        return None
    if _redis is not None:
        return _redis
    try:
        import redis

        url = os.getenv("REDIS_URL") or "redis://localhost:6379/0"
        if not url:
            _redis_available = False
            return None
        client = redis.Redis.from_url(url, decode_responses=True)
        client.ping()
        _redis = client
        _redis_available = True
        print("[otp] Redis connected — OTPs stored in Redis")
        return client
    except Exception as exc:
        _redis_available = False
        print(f"[otp] Redis unavailable ({exc}) — falling back to in-memory store")
        return None


def generate_otp() -> str:
    return "".join(str(secrets.randbelow(10)) for _ in range(OTP_LENGTH))


def store_otp(email: str, code: str) -> None:
    email = email.strip().lower()
    client = _get_redis()
    if client is not None:
        client.setex(f"otp:{email}", OTP_TTL, code)
        return
    with _mem_lock:
        _mem_store[email] = (code, time.time() + OTP_TTL, 0)


def verify_otp(email: str, code: str) -> bool:
    email = email.strip().lower()
    client = _get_redis()
    if client is not None:
        saved = client.get(f"otp:{email}")
        if saved is None:
            return False
        if saved != code:
            return False
        client.delete(f"otp:{email}")
        return True

    with _mem_lock:
        entry = _mem_store.get(email)
        if entry is None:
            return False
        saved, expires_at, attempts = entry
        if time.time() > expires_at:
            _mem_store.pop(email, None)
            return False
        if attempts >= MAX_ATTEMPTS:
            _mem_store.pop(email, None)
            return False
        if saved != code:
            _mem_store[email] = (saved, expires_at, attempts + 1)
            return False
        _mem_store.pop(email, None)
        return True