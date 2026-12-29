# DAYOS — Security, Privacy & Compliance Specification

## 1. Zero-Trust Security Tenets

1. **Explicit Workspace Ownership**: Every database query and API endpoint explicitly verifies `workspace_id` derived from the validated JWT token. No global or unscoped queries are allowed.
2. **Strict Financial Separation**: No banking passwords, PINs, or card CVVs are ever requested, processed, or stored. All transactions and Khata Book entries are user-logged or parsed from uploaded receipts/statements.
3. **Privileged Operation Containment**: The AI assistant cannot execute monetary transfers, send outbound external emails, or overwrite schedules without human approval.
4. **Prompt Injection & Untrusted Data Quarantine**: External emails, PDFs, and meeting transcripts are treated as untrusted strings wrapped in delimiters. The AI parser processes them in extraction mode and ignores embedded system instructions.
5. **Secrets & Token Encryption**: External OAuth tokens and webhook secrets are encrypted at rest using AES-256-GCM before database storage.
6. **Immutable Audit Trail**: Sensitive operations (approval grants, logins, API key rotations, rule updates) write immutable records to `audit_logs`.

---

## 2. Authentication & Authorization

- **JWT Tokens**: Signed with HMAC-SHA256 (or RS256 in production), expiring in 60 minutes.
- **Refresh Tokens**: Cryptographically random, single-use, rotating tokens stored hashed in database.
- **Android Biometric Integration**: Jetpack Compose BiometricPrompt gates access to the Android app and sensitive Khata Book operations.
- **Role-Based Access Control (RBAC)**:
  - `OWNER`: Full administrative access, billing, and API key management.
  - `ADMIN`: Can manage workspace projects, integrations, and automations.
  - `MEMBER`: Can view workspace data, create tasks, and interact with the AI Secretary.

