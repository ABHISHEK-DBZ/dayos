# DAYOS — Native Android Specification

## 1. Architectural Stack

- **Language**: Kotlin 2.0+
- **UI Framework**: Jetpack Compose + Material 3 with DAYOS custom Dark Theme
- **Local Persistence**: Room Database (SQLite) with TypeConverters and Migration strategies
- **Background Synchronization**: Android Jetpack WorkManager (`PeriodicWorkRequest` + `OneTimeWorkRequest`)
- **Networking**: Retrofit 2 + OkHttp 4 + KotlinX Serialization
- **Architecture Pattern**: Clean Architecture + MVVM (Model-View-ViewModel) + Single Source of Truth Repository Pattern
- **Dependency Injection**: Koin / Hilt compatible modular structure
- **Biometric Security**: AndroidX Biometric (`BiometricPrompt`)

---

## 2. Navigation Architecture & Screen Hierarchy

The Android experience uses a dedicated native mobile navigation hierarchy rather than replicating desktop layouts:

### Bottom Navigation Bar
1. **Home**: Daily summary greeting, AI assistant card, quick action grid (Task, Expense, Meet, Note), Today's Agenda list.
2. **Calendar**: Monthly/weekly date strip, chronological time blocks (e.g. 9:00 AM DBMS Class, 11:00 AM Team Sync, 4:00 PM Hackathon Review, 7:00 PM Focus).
3. **Central Action FAB (`+`)**: Opens bottom-sheet Quick Capture menu:
   - Voice Command (Audio visualizer)
   - Add Task
   - Add Expense
   - Create Note
   - Schedule Meeting
4. **Projects / Finance**: Multi-tab workspace with category filter chips (All, Active, College, Hackathon) and full financial overview.
5. **More**: Contacts, Documents, Automations, Settings, Biometric toggle.

---

## 3. Offline-First & Sync Engine

### 3.1 Room Database Entities
- `TaskEntity`: Fields mirror backend schema + `isDirty: Boolean`, `isDeleted: Boolean`, `localUpdatedAt: Long`.
- `TransactionEntity`: Integer minor amount in paise + `isDirty: Boolean`.
- `KhataEntity`: Contact name, direction, remaining balance + `isDirty: Boolean`.
- `CalendarEventEntity`: Local cache of events for zero-latency schedule view.

### 3.2 Sync Protocol
1. User creates or updates a record offline (e.g. logs ₹350 food expense while disconnected).
2. Record is written immediately to Room with `isDirty = true`.
3. WorkManager `SyncWorker` triggers on network connection (`NetworkType.CONNECTED`).
4. Worker pushes uncommitted records to `POST /api/v1/sync/push`.
5. Server resolves conflicts using timestamp logic and returns canonical state.
6. Worker writes canonical IDs, sets `isDirty = false`, and updates the local sync cursor.

