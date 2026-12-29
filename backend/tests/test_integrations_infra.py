import hashlib
import hmac
import uuid
from fastapi.testclient import TestClient
from app.main import app
from app.core.integration_security import (
    decrypt_secret,
    encrypt_secret,
    redact_secrets,
    verify_webhook_signature,
)

client = TestClient(app)


def _auth_headers(suffix: str) -> dict:
    uid = f"{suffix}_{uuid.uuid4().hex[:8]}"
    r = client.post(
        "/api/v1/auth/register",
        json={
            "email": f"integ_{uid}@example.com",
            "password": "Password123!",
            "full_name": "Integ Tester",
            "workspace_name": f"WS {uid}",
        },
    )
    assert r.status_code in (200, 201), r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def test_fernet_encryption_and_redaction():
    raw = "ghp_super_secret_token_1234567890"
    enc = encrypt_secret(raw)
    assert enc and enc.startswith("enc:v1:")
    assert raw not in enc
    assert decrypt_secret(enc) == raw
    redacted = redact_secrets(f"Authorization: Bearer {raw} failed")
    assert raw not in redacted
    assert "[REDACTED]" in redacted


def test_webhook_signature_verification():
    secret = "my_webhook_secret"
    body = b'{"event":"message"}'
    sig = "sha256=" + hmac.new(secret.encode(), body, hashlib.sha256).hexdigest()
    assert verify_webhook_signature(secret, body, sig) is True
    assert verify_webhook_signature(secret, body, "sha256=wrong") is False

    resp = client.post("/api/v1/integrations/webhooks/github", content=body)
    assert resp.status_code == 401


def test_no_fake_connected_status_on_invalid_tokens():
    hdrs = _auth_headers("nofake1")
    # Invalid / fake token must NOT return CONNECTED
    r_gmail = client.post(
        "/api/v1/integrations/gmail/connect",
        headers=hdrs,
        json={"access_token": "fake_invalid_token"},
    )
    assert r_gmail.status_code == 400

    r_gh = client.post(
        "/api/v1/integrations/github/connect",
        headers=hdrs,
        json={"access_token": "ghp_invalid_token"},
    )
    assert r_gh.status_code == 400

    # Verify list reflects non-CONNECTED state
    lst = client.get("/api/v1/integrations", headers=hdrs).json()
    gmail = next(i for i in lst if i["id"] == "gmail")
    assert gmail["status"] != "CONNECTED"


def test_mcp_ssrf_and_oauth_state_guard():
    hdrs = _auth_headers("ssrf1")
    r_ssrf = client.post(
        "/api/v1/integrations/mcp/servers",
        headers=hdrs,
        json={"name": "LocalProbe", "endpoint_url": "http://127.0.0.1:8000/mcp"},
    )
    assert r_ssrf.status_code == 400

    r_meta = client.post(
        "/api/v1/integrations/mcp/servers",
        headers=hdrs,
        json={"name": "MetaProbe", "endpoint_url": "http://169.254.169.254/latest/meta-data/"},
    )
    assert r_meta.status_code == 400

    r_cb = client.get("/api/v1/integrations/oauth/gmail/callback?code=abc&state=bad_state")
    assert r_cb.status_code == 400
