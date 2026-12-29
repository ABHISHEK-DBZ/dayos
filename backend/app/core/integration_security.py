import base64
import hashlib
import hmac
import ipaddress
import re
import time
from collections import defaultdict, deque
from typing import Optional
from urllib.parse import urlparse

from cryptography.fernet import Fernet, InvalidToken
from fastapi import HTTPException

from app.core.config import settings


def _get_fernet() -> Fernet:
    raw_key = getattr(settings, "INTEGRATION_ENCRYPTION_KEY", None) or settings.SECRET_KEY
    digest = hashlib.sha256(raw_key.encode("utf-8")).digest()
    return Fernet(base64.urlsafe_b64encode(digest))


def encrypt_secret(plaintext: Optional[str]) -> Optional[str]:
    if not plaintext:
        return None
    token = _get_fernet().encrypt(plaintext.encode("utf-8"))
    return f"enc:v1:{token.decode('utf-8')}"


def decrypt_secret(ciphertext: Optional[str]) -> Optional[str]:
    if not ciphertext:
        return None
    if ciphertext.startswith("enc:v1:"):
        raw = ciphertext[len("enc:v1:"):]
        try:
            return _get_fernet().decrypt(raw.encode("utf-8")).decode("utf-8")
        except InvalidToken:
            return None
    # Legacy unencrypted value fallback (will be re-encrypted on next write)
    return ciphertext


_SECRET_PATTERNS = [
    re.compile(r"(Bearer\s+)[A-Za-z0-9\-._~+/]+=*", re.IGNORECASE),
    re.compile(r"\b(ghp|gho|ghu|ghs|ghr|xoxb|xoxp|xoxa|secret|sk|ya29)_[A-Za-z0-9\-._]+", re.IGNORECASE),
    re.compile(r"(client_secret|access_token|refresh_token|api_key|x-api-key)=([^&\s]+)", re.IGNORECASE),
]


def redact_secrets(text: str) -> str:
    if not text:
        return ""
    out = text
    out = _SECRET_PATTERNS[0].sub(r"\1[REDACTED]", out)
    out = _SECRET_PATTERNS[1].sub("[REDACTED_TOKEN]", out)
    out = _SECRET_PATTERNS[2].sub(r"\1=[REDACTED]", out)
    return out[:600]


def validate_external_url(url: str, allow_local_docker: bool = False) -> str:
    parsed = urlparse(url.strip())
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        raise HTTPException(status_code=400, detail="URL must be a valid http:// or https:// endpoint")

    host = parsed.hostname.lower()
    if host in ("169.254.169.254", "metadata.google.internal"):
        raise HTTPException(status_code=400, detail="Cloud metadata endpoints are blocked")

    if not allow_local_docker:
        if host in ("localhost", "127.0.0.1", "::1", "0.0.0.0"):
            raise HTTPException(
                status_code=400,
                detail="Loopback URLs are not reachable from remote cloud deployments. Use a public HTTPS URL.",
            )
        try:
            ip = ipaddress.ip_address(host)
            if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved:
                raise HTTPException(status_code=400, detail="Private network IPs are blocked for external endpoints")
        except ValueError:
            pass

    return url.strip().rstrip("/")


def verify_webhook_signature(secret: str, payload_bytes: bytes, signature_header: Optional[str]) -> bool:
    if not secret or not signature_header:
        return False
    expected = hmac.new(secret.encode("utf-8"), payload_bytes, hashlib.sha256).hexdigest()
    sig = signature_header.strip()
    if sig.startswith("sha256="):
        sig = sig[7:]
    return hmac.compare_digest(expected, sig)


_RATE_BUCKETS: dict[str, deque] = defaultdict(deque)


def check_rate_limit(key: str, max_requests: int = 30, window_seconds: int = 60) -> None:
    now = time.monotonic()
    bucket = _RATE_BUCKETS[key]
    while bucket and now - bucket[0] > window_seconds:
        bucket.popleft()
    if len(bucket) >= max_requests:
        raise HTTPException(status_code=429, detail="Rate limit exceeded. Please wait a moment and retry.")
    bucket.append(now)
