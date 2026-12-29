# DAYOS — Integration Specification

## 1. Supported Integration Adapters

DAYOS interfaces with external productivity providers via clean, decoupled adapters. No provider integration executes privileged client-side scripts.

| Provider | Purpose | Protocol / Scopes | Safe Default State |
| :--- | :--- | :--- | :--- |
| **Google Calendar** | Events & Class Schedules | OAuth 2.0 (`calendar.readonly`, `calendar.events`) | Read-only sync; modifications require approval |
| **Google Meet / Zoom** | Meeting attendance & transcripts | OAuth 2.0 (`meetings.read`) | Read-only transcript ingestion |
| **Gmail** | Hackathon alerts, student communications | OAuth 2.0 (`gmail.readonly`, `gmail.compose`) | Read-only + Drafts only (zero autonomous send) |
| **Microsoft Graph** | Outlook Mail & Calendar | OAuth 2.0 (`Calendars.ReadWrite`, `Mail.Read`) | Read-only sync + Draft creation |
| **WhatsApp Business** | Customer/peer messaging | Official Cloud API (Webhook + Graph API) | Authorized templates only; no personal scrape |
| **GitHub** | Hackathon repository status & sprint commits | Personal Access Token / App (`repo:status`) | Read-only commit & issue tracking |

---

## 2. Connector Lifecycle & Status Management

Each integration maintains state in `integrations`:
- `DISCONNECTED`: Not configured.
- `CONNECTED`: Active credentials validated with recent heartbeat.
- `SYNCING`: Background worker pulling delta updates.
- `EXPIRED`: Refresh token expired or revoked by provider.
- `FAILED`: Unrecoverable error recorded; user notification sent.

---

## 3. Webhook Ingress & Idempotency

All external inbound webhook events (e.g. Gmail Push notifications via Cloud Pub/Sub, WhatsApp Business incoming messages) are processed through an idempotent intake pipeline:
1. Verify provider signature / HMAC header.
2. Check `webhook_events` for existing `provider_event_id`. If exists, return HTTP 200 immediately.
3. Record raw payload and transition status to `PROCESSING`.
4. Dispatch to Automation Studio trigger engine.
5. Mark event as `PROCESSED`.

