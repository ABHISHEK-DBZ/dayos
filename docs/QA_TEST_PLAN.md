# DAYOS — Quality Assurance & Test Plan

## 1. Scope & Strategy
The DAYOS QA strategy enforces verification at every level:
1. **Backend Unit & Integration Tests**: Test data integrity, foreign key ownership scoping, money calculations in integer minor units (paise), and AI tool execution policies.
2. **Frontend Static Analysis & Contract Verification**: TypeScript compile-time checks, component rendering tests, responsive breakpoints.
3. **Android Persistence & Synchronization Tests**: Room database roundtrips, offline capture state verification, and conflict resolution rules.
4. **End-to-End Functional Flows**: Executive dashboard aggregation, approval queue execution, and automation triggers.

---

## 2. Automated Test Matrix

### 2.1 Backend Tests (`backend/tests/`)
- `test_auth.py`: User registration, password hashing verification, JWT generation, invalid token rejection.
- `test_ownership.py`: Verifies that User B cannot read or mutate entities belonging to User A's workspace.
- `test_finance_precision.py`: Verifies all monetary values are stored in integer minor units (paise), transfer operations do not affect income/expense aggregates, and Khata Book partial settlements properly calculate remaining balances.
- `test_ai_orchestrator.py`: Tests the intent router, ensures tool calls adhere to strict JSON schemas, and verifies that sensitive actions require user approval.
- `test_automations.py`: Tests trigger evaluation, condition logic filters, and idempotent step execution.
- `test_sync_api.py`: Validates delta batch push and pull endpoints for mobile offline synchronization.

### 2.2 Web Application Checks
- Next.js build validation (`npm run build`).
- TypeScript type-check (`tsc --noEmit`).
- Responsive layout verification at 360px, 768px, 1024px, 1440px.

### 2.3 Android Local Persistence Checks
- Room database entity migrations and DAO query execution.
- Dirty flag persistence and sync queue state machine.

