<div align="center">

# RSQ — Rescue • Support • Quick Response

**An offline-first emergency response, peer-to-peer report relay, on-device multimodal triage, and centralized authority coordination platform.**

[![Kotlin](https://img.shields.io/badge/Kotlin-2.2.10-7F52FF?logo=kotlin&logoColor=white)](https://kotlinlang.org/)
[![Jetpack Compose](https://img.shields.io/badge/Jetpack%20Compose-Material%203-4285F4?logo=jetpackcompose&logoColor=white)](https://developer.android.com/compose)
[![Android](https://img.shields.io/badge/Android-SDK%2024--35-3DDC84?logo=android&logoColor=white)](https://developer.android.com/)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.2-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.3-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Python%203.10-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![ONNX Runtime](https://img.shields.io/badge/ONNX%20Runtime-1.20.0-005CED?logo=onnx&logoColor=white)](https://onnxruntime.ai/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth%20%7C%20Firestore%20%7C%20Storage-FFCA28?logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Razorpay](https://img.shields.io/badge/Razorpay-Payments-0C2451?logo=razorpay&logoColor=white)](https://razorpay.com/)

[Android App](android-app/) · [Authority Dashboard](authority-dashboard/) · [FastAPI Payment Service](android-app/backend/) · [ML Pipeline](android-app/ml/) · [Screenshots](docs/screenshots/)

</div>

---

RSQ is an offline-first emergency response and disaster coordination platform designed to connect affected individuals, field volunteers, and emergency authorities. It combines an Android application, on-device AI-assisted emergency assessment, peer-to-peer communication, cloud synchronization, and a centralized web dashboard to support emergency reporting and response coordination.

## Project Highlights

- **Offline-first emergency reporting:** Persists SOS reports, GPS metadata, and evidence photos locally before attempting cloud uploads.
- **Peer-to-peer report relay between nearby devices:** Propagates reports and media across nearby RSQ phones using Google Nearby Connections and application-level TTL forwarding until an internet-connected gateway syncs them.
- **On-device AI-assisted emergency severity assessment:** Runs a bundled `MobileNetV3-Large` ONNX image classifier and keyword text analysis locally via ONNX Runtime to suggest triage severity and equipment.
- **Centralized emergency command and coordination dashboard:** Provides emergency authorities with live incident queues, Leaflet geolocation maps, responder and depot resource dispatch, analytics, and relief finance tooling.
- **Server-side donation and payment verification:** Validates Razorpay payment signatures and transaction amounts in a dedicated FastAPI service before updating Firestore relief balances via Firebase Admin SDK.

> **Verification & Prototype Notice:** Technical descriptions in this document are verified directly against the repository source code. RSQ is an active engineering prototype; unfinished features, unmeasured ML evaluation metrics, unexecuted test suites, and cross-module integration gaps are explicitly disclosed in [Security](#14-security), [Testing and Verification](#18-testing-and-verification), and [Implementation Status and Known Limitations](#19-implementation-status-and-known-limitations).

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Problem Statement](#2-problem-statement)
3. [Proposed Solution](#3-proposed-solution)
4. [Key Features](#4-key-features)
5. [Screenshots and Visual Demonstration](#5-screenshots-and-visual-demonstration)
6. [System Architecture](#6-system-architecture)
7. [Complete Application Workflows](#7-complete-application-workflows)
8. [Android Application Technical Details](#8-android-application-technical-details)
9. [AI/ML Implementation](#9-aiml-implementation)
10. [Offline Communication and Mesh Networking](#10-offline-communication-and-mesh-networking)
11. [Backend and Firebase Architecture](#11-backend-and-firebase-architecture)
12. [Authority Dashboard](#12-authority-dashboard)
13. [Database Design and Data Flow](#13-database-design-and-data-flow)
14. [Security](#14-security)
15. [Technology Stack](#15-technology-stack)
16. [Project Directory Structure](#16-project-directory-structure)
17. [Installation and Setup](#17-installation-and-setup)
18. [Testing and Verification](#18-testing-and-verification)
19. [Implementation Status and Known Limitations](#19-implementation-status-and-known-limitations)
20. [Project Outcomes and Engineering Contributions](#20-project-outcomes-and-engineering-contributions)
21. [Future Enhancements](#21-future-enhancements)
22. [Project Team](#22-project-team)
23. [Acknowledgements and License](#23-acknowledgements-and-license)

---

## 1. Project Overview

Emergency reporting often fails at the exact moment disasters strike because cellular data and Wi-Fi drop out, while emergency control rooms struggle to triage unstructured distress messages and coordinate responders. RSQ addresses both ends of that gap through two primary user-facing applications supported by cloud and payment services:

- **Affected Citizens (`VICTIM`)** use the [Android application](android-app/) to capture GPS-tagged SOS alerts with up to five photos—even without internet connectivity.
- **Field Volunteers (`VOLUNTEER`)** use the Android app to inspect nearby active alerts (received directly via Firestore or relayed offline over peer devices), toggle availability, track assigned missions, and launch turn-by-turn navigation.
- **Emergency Authorities (`AUTHORITY`)** operate the React/TypeScript [Authority Dashboard](authority-dashboard/) to prioritize incoming incidents, monitor live map markers, dispatch volunteers and depot equipment, review operational analytics, and manage relief donations, programme funds, and disbursements.
- **Supporting Services** link these clients through Firebase Authentication, Cloud Firestore, Firebase Storage (`rsq-app`), and a containerized [FastAPI payment backend](android-app/backend/) paired with Razorpay.

---

## 2. Problem Statement

Disaster and emergency coordination workflows commonly break down across five practical failure points:

1. **Connectivity Blackouts:** Damaged infrastructure and network congestion leave standard cloud-only SOS apps unable to submit alerts or evidence photos.
2. **Manual Triage Bottlenecks:** Incoming incident text and unindexed images require manual inspection before operators can estimate hazard type, urgency, or required rescue gear.
3. **Disconnected Role Views:** Citizens, field responders, and command-center dispatchers lack shared visibility into report status, responder readiness, and incident escalation.
4. **Media Transfer Failures & Duplicate Writes:** Passing multi-photo evidence across intermittent links risks file truncation, out-of-order delivery, and duplicate submissions on retry.
5. **Disconnected Relief Accounting:** Donations, fund allocations, and operational expenses are often tracked outside the incident platform without clear linkage to backend verification.

---

## 3. Proposed Solution

RSQ pairs local-first mobile persistence, peer relay, edge AI support, and centralized web command tools. The table below separates **implemented mechanisms** in the repository from the **intended operational benefits** they aim to support:

| Challenge | Implemented RSQ Mechanism | Intended Operational Benefit |
| :--- | :--- | :--- |
| **Network Outages** | Room SQLite persistence, cached offline coordinate fallback, and Nearby Connections (`P2P_CLUSTER`) relay managed by an application-level `TTL = 3` relay engine | Allows distress capture and proximity forwarding without internet access, reaching the cloud once a node within range and TTL regains connectivity |
| **Triage Delays** | On-device `MobileNetV3-Large` ONNX classification and rule-based text scoring fused in `SeverityEngine`, plus deterministic resource suggestions | Surfaces draft hazard tags, severity levels (`LOW`–`CRITICAL`), and gear suggestions immediately for human review without cloud round-trips |
| **Transfer Corruption & Duplicates** | `OfflineMediaManager` SHA-256 and byte-size checks for binary integrity; `LocalMeshMessageRepository` (`messageId` deduplication), `OfflineSyncCoordinator` single-flight locking, and deterministic `reports/{reportId}` merge writes in Firestore | Verifies relayed photo integrity across unstable wireless links and avoids duplicate message forwarding or duplicate cloud report documents on retry |
| **Command Visibility** | Real-time Firestore dashboard views with client priority scoring, OpenStreetMap Leaflet markers, and transactional volunteer/resource dispatch | Consolidates multi-channel reports into a single queue where authorized operators can assign responders and track resolution |
| **Donation Integrity** | Server-side FastAPI HMAC-SHA256 verification and live Razorpay payment amount lookup before atomic Firebase Admin SDK balance updates | Prevents client-side spoofing of donation amounts or completion records before funds appear in the ledger |

---

## 4. Key Features

### Android Application (`android-app/`)
- **Role-Based Onboarding:** Email/password registration (with verification enforcement), password reset, Google Sign-In flow, and role selection (`VICTIM`, `VOLUNTEER`, plus gated `AUTHORITY` mode).
- **SOS Reporting:** GPS accuracy/freshness checks with offline cached fallback, incident description form, up to 5 camera or gallery evidence photos, and local persistence.
- **Volunteer Mission Feed:** Nearby report filtering by configurable radius (`5–100 km`, default `50 km`) and expiration (`1–72 hrs`, default `24 hrs`), duty toggle, status progression (`AVAILABLE` → `ASSIGNED` → `IN_PROGRESS` → `RESOLVED`), and external Maps launch.
- **Offline Mesh & Recovery Sync:** Foreground Bluetooth/Wi-Fi Direct peer discovery and advertising, multi-hop relay with gateway attribution, and WorkManager background upload recovery.
- **Relief Donations:** Live fund summary, personal donation history, and Razorpay Checkout flow verified server-side.
- **In-App Authority View *(Partially Implemented)*:** Displays cached/local operational counts and a volunteer assignment modal; its **Map View** and **Analyze** buttons currently have no-op handlers (`onClick = {}`).

### On-Device AI/ML (`android-app/app/.../ai/` & `android-app/ml/`)
- **Image Classification:** Evaluates the first attached image locally with `rsq_mobilenetv3_best.onnx` across `COLLAPSED_STRUCTURE`, `FIRE_SMOKE`, `FLOOD`, and `NORMAL`.
- **Keyword Text Scoring & Multimodal Fusion:** Scores title/description severity keywords, fuses image and text signals (`70% / 30%` configured weights, falling back to text-only when no photo is present), and outputs draft hazard tags, severity, and equipment suggestions.

### Authority Web Dashboard (`authority-dashboard/`)
- **Role-Gated Web Console:** Protected routes verifying Firebase Auth sessions and Firestore operator authorization.
- **Triage Overview & Incident Management:** KPI cards, 7-day trend and category charts, searchable/filterable incident table, manual incident creation, photo evidence lightbox, per-report activity logs, and transactional volunteer/resource dispatch, escalation, and resolution.
- **Live Map, Roster & Depot Inventory:** Interactive Leaflet map with severity markers, volunteer roster management, resource capacity allocation bars, and cross-incident audit stream.
- **Financial Management & Health:** Razorpay donation ledger with CSV export, programme fund allocations, multi-stage expense approval (`PENDING` → `APPROVED` → `PAID`), jsPDF financial reports, and Firebase health checks. *(Telemetry widgets for `Field Channels`, `Service Hours`, `Shift Board`, `Readiness Index`, and `Zone Readiness` are marked as not configured/not tracked in UI.)*

### Backend & Cloud Services (`android-app/backend/` & Firebase)
- **FastAPI Payment Service:** Dedicated REST endpoints (`/health`, `/donations/create_order`, `/donations/verify_payment`) integrating Razorpay Orders/Payments APIs with atomic Firebase Admin SDK writes.
- **Shared Firebase Infrastructure:** Firebase Authentication, Cloud Firestore operational collections, and Firebase Storage evidence buckets under project `rsq-app`.

---

## 5. Screenshots and Visual Demonstration

All six screenshots below were captured directly from running builds of the **RSQ Android Application** and **RSQ Authority Dashboard**.

> **Pre-Publication Privacy Notice:** The screenshots committed in this repository have **not** been redacted and visibly display development/test artifacts:
> - [`submit-emergency-report.jpeg`](docs/screenshots/android/submit-emergency-report.jpeg) displays partial latitude information.
> - [`incident-detail-dispatch.jpeg`](docs/screenshots/dashboard/incident-detail-dispatch.jpeg) displays full GPS coordinates and an internal Firestore report UUID.
> - [`command-dashboard.jpeg`](docs/screenshots/dashboard/command-dashboard.jpeg) contains sample test-incident labels.
>
> Review and blur coordinates and internal identifiers in those captures before sharing or publishing them broadly.

### Android Application — Permissions, SOS Submission, AI Triage & Responder Hub

| Permission Gate (`PermissionScreen`) | Emergency Report Submission (`ReportSubmissionScreen`) |
| :---: | :---: |
| ![RSQ Android Permissions Required](docs/screenshots/android/permissions-required.jpeg) | ![RSQ Android Submit Emergency Report](docs/screenshots/android/submit-emergency-report.jpeg) |
| *Startup permission check enforcing Location and Nearby Devices permissions required for GPS tagging and peer-to-peer relay readiness.* | *Victim SOS form showing active GPS status, Nearby Connections readiness banner, incident title/description inputs, and `2/5` attached fire evidence photos.* |

| Submission Confirmation | Responder Hub & AI Severity Output (`VolunteerHomeScreen`) |
| :---: | :---: |
| ![RSQ Android Report Submitted Confirmation](docs/screenshots/android/report-submitted.jpeg) | ![RSQ Android Responder Hub](docs/screenshots/android/responder-hub.jpeg) |
| *Confirmation state displayed after local persistence, image optimization, and on-device severity analysis complete.* | *Volunteer Responder Hub displaying active nearby alerts; the incident card surfaces the `CRITICAL` severity tag computed by `SeverityEngine` alongside navigation coordinates availability.* |

### Authority Dashboard — Command Overview & Incident Dispatch

#### Command Overview (`DashboardPage`)

![RSQ Authority Command Dashboard](docs/screenshots/dashboard/command-dashboard.jpeg)

*Centralized Authority workspace displaying live operational KPIs (`Active incidents`, `Volunteers deployed`, `Resource readiness`, `Funds available`), 7-day `Incident Volume` area chart (`Reported` vs. `Resolved`), `Incident Mix` breakdown, `Open live map` navigation, and Operations/Coordination/Finance sidebar sections.*

#### Incident Detail, Evidence & Dispatch (`ReportDetailPage`)

![RSQ Authority Incident Detail and Dispatch](docs/screenshots/dashboard/incident-detail-dispatch.jpeg)

*Single-incident triage view showing synchronized evidence photos fetched from Firebase Storage, location metadata, `Activity Log`, and Authority dispatch controls (`Assign Personnel`, `Deploy Resources`, `Update Status`, `Escalate Incident`, `Mark Resolved`).*

### Suggested Future Screenshot Additions

The following screens and features exist in source code and would strengthen future documentation once captured:
- Live operations map (`LiveMapPage`)
- Volunteer assignment modal or Android `AssignmentScreen`
- Donation checkout flow (`DonationScreen` / `DonationsPage`)
- Mesh diagnostics (`MeshDiagnosticsScreen` / `MeshTestScreen`)
- Programme funds, expenses, and PDF financial reporting (`FundsPage`, `ExpensesPage`, `FinancialReportsPage`)

---

## 6. System Architecture

### High-Level Architecture Overview

The simplified diagram below shows how citizens, responders, edge AI, peer relay, cloud services, payment verification, and the Authority Dashboard fit together without assuming direct client-to-dashboard links:

```mermaid
flowchart TB
    Users["Citizens, Field Volunteers & Authorities"] --> Android["Android App (Kotlin & Compose)\nOffline Reporting + Local SQLite Storage\n+ On-Device AI-Assisted Triage"]
    Android <-->|"Nearby Connections\nPeer-to-Peer Relay"| Peers["Nearby RSQ Devices\n(Relay Nodes & Online Gateways)"]
    Android -->|"Direct Cloud Sync (When Online)"| Firebase["Firebase Cloud Services\n(Auth, Cloud Firestore, Cloud Storage)"]
    Peers -->|"Gateway Sync (When Online)"| Firebase
    Firebase <-->|"Real-Time Incidents, Dispatch & Finance"| Dashboard["Authority Web Dashboard\n(React & TypeScript)"]
    Android -->|"Create Order & Verify Payment"| Backend["FastAPI Payment Service"]
    Android <-->|"Checkout SDK"| Razorpay["Razorpay Gateway"]
    Backend <-->|"Order & Payment Lookup"| Razorpay
    Backend -->|"Verified Donation Write (Admin SDK)"| Firebase
```

### Detailed Technical Architecture

The detailed diagram traces the concrete runtime modules and transport boundaries implemented across the repository:

```mermaid
flowchart LR
    subgraph Mobile["Android Application (com.example.rsq)"]
        ROLES["Victim, Volunteer & Authority UI"]
        AI["SeverityEngine\n(ONNX MobileNetV3 + Keywords)"]
        ROOM["Room SQLite DB (v9)\n+ Internal App Media"]
        MESH["MeshRelayEngine (TTL=3)\n+ NearbyMeshTransport (P2P_CLUSTER)"]
        SYNC["OfflineSyncCoordinator\n+ WorkManager + ReportSyncManager"]
        RZP_SDK["Razorpay Checkout SDK"]
    end

    subgraph Peers["Peer Devices"]
        RELAY["RSQ Peer / Gateway Nodes"]
    end

    subgraph Cloud["Firebase Project: rsq-app"]
        AUTH["Firebase Auth"]
        FS["Cloud Firestore"]
        ST["Firebase Storage"]
    end

    subgraph Backend["FastAPI Payment Service"]
        API["/donations/create_order\n/donations/verify_payment"]
    end

    subgraph Web["Authority Dashboard (Vite / React / TS)"]
        CONSOLE["Incident Queue, Leaflet Map,\nDispatch & Finance Console"]
    end

    RZP["Razorpay API"]

    ROLES --> AI
    AI --> ROOM
    ROLES --> ROOM
    ROOM <--> MESH
    MESH <-->|"BYTES + FILE Payloads\n(messageId Dedup, SHA-256 Media Check)"| RELAY
    RELAY -->|"Gateway Firestore Merge"| FS
    RELAY -->|"Gateway Image Upload"| ST
    ROOM --> SYNC
    SYNC -->|"Semaphore(3) Compressed JPEGs"| ST
    SYNC -->|"Deterministic reports/{id} Merge"| FS
    ROLES <--> AUTH

    ROLES --> API
    ROLES --> RZP_SDK
    RZP_SDK <--> RZP
    API <--> RZP
    API -->|"Firestore Transaction (Admin SDK)"| FS

    CONSOLE <--> AUTH
    CONSOLE <-->|"onSnapshot + runTransaction"| FS
    CONSOLE -->|"Evidence Media Read"| ST
```

<details>
<summary><strong>Architectural Layer Responsibilities (Click to Expand)</strong></summary>

1. **Client Presentation & Navigation (`AppNavigation`):** Single-activity Compose architecture hosting shared singletons (`LocalReportDatabase`, `MeshServiceManager`, `OfflineSyncCoordinator`) and `SavedStateHandle`-backed SOS draft state.
2. **Edge Triage Layer:** Runs `OnnxImageAnalyzer` and `KeywordTextAnalyzer` off the UI thread (`Dispatchers.Default`), allowing severity scoring even during complete connectivity loss.
3. **Peer Relay Foreground Layer:** `MeshForegroundService` (`START_STICKY`) keeps `MeshRelayEngine` and `NearbyMeshTransport` (or `MockMeshTransport` on emulators) active outside screen lifecycles.
4. **Cloud Synchronization Layer:** Pairs immediate coroutine triggers (`OfflineSyncCoordinator`) with `WorkManager` network constraints, exponential backoff, and `BootReceiver` scheduling recovery.
5. **Payment Trust Boundary:** Keeps Razorpay secret keys and Firestore `donations` / `funds/global_balance` write authority on the Python backend rather than Android clients.
6. **Command & Finance SPA:** React hooks subscribe directly to Firestore via modular services (`reportsService.ts`, `incidentService.ts`, `financeService.ts`).

</details>

---

## 7. Complete Application Workflows

```mermaid
sequenceDiagram
    actor Victim
    participant App as Android App
    participant AI as SeverityEngine
    participant Room as Room DB
    participant Mesh as Nearby Peers
    participant Cloud as Firebase (Storage & Firestore)
    participant Dash as Authority Dashboard

    Victim->>App: Submit SOS title, description & up to 5 photos (GPS gated)
    App->>AI: Analyze first photo (ONNX) + text keywords
    AI-->>App: Draft severity, hazards & recommended resources
    App->>Room: Save ReportEntity locally (LOCAL_ONLY / early cache)

    par Peer Broadcast
        App->>Mesh: Send MeshMessage (TTL=3) + FILE payloads (SHA-256 checksums)
    and Connectivity Branch
        alt Internet Available
            App->>Cloud: Downscale & upload photos (max 3 parallel) -> Storage
            App->>Cloud: Merge report document -> Firestore reports/{id}
            App->>Room: Mark SYNCED & prune temporary media
        else Offline
            Note over App,Mesh: Receiving peers deduplicate by messageId, check SHA-256 media, store locally & relay if TTL > 0
            Mesh->>Cloud: Gateway peer with internet syncs via ReportSyncManager
        end
    end

    Cloud-->>Dash: Real-time onSnapshot update
    Dash->>Cloud: Authority reviews AI metadata, assigns volunteer/resources, escalates, or resolves
```

### Step-by-Step Workflow Breakdown

1. **Registration & Authentication:** Android supports email/password (requiring email verification before home routing) and Google Sign-In, writing profiles to `users/{uid}` and gating `AUTHORITY` mode selection (`isAuthorized == true`). The Authority Dashboard checks `role === 'AUTHORITY' && authorized === true` on `users/{uid}`.
2. **Emergency Report Creation:** `PermissionScreen` and `ReportSubmissionScreen` verify Location and Nearby readiness. Submission requires non-blank text and a valid GPS fix (`accuracy <= 100 m`, age `< 60 s`, or cached offline coordinates via `LocationConnectivityPolicy`).
3. **AI-Assisted Severity Analysis:** `ReportViewModel` invokes `SeverityEngine.analyzeMultimodal()` on the title, description, and first photo URI (if present), attaching draft `aiScore`, `severity`, `detectedHazards`, and `recommendedResources`.
4. **Offline Persistence:** Reports are persisted to Room (`ReportEntity`) before/alongside cloud sync, with evidence images copied into app-private storage (`ImageStorageManager`).
5. **Nearby Peer-to-Peer Relay:** `MeshRelayEngine` serializes the report (`ttl = 3`, default 24-hour expiration) and sends `BYTES` metadata followed by `FILE` photo payloads over `NearbyMeshTransport`. Peers discard expired or already-seen `messageId` entries, verify received media byte sizes and SHA-256 digests, store validated artifacts locally, and re-forward while `ttl > 0`.
6. **Gateway Synchronization & Cloud Writes:** When the originating device or a relay gateway has connectivity, `OfflineSyncCoordinator` acquires a single-flight lock per `reportId`, downscales images `> 300 KB` (`max 1280 px`, JPEG `75%`), uploads missing images (`Semaphore(3)`) to `reports/{reportId}/{uuid}.jpg`, merges into Firestore `reports/{id}` (tagging `originUserId`, `relayUserId`, `relayDeviceId`, and `receivedViaRelay = true` when relayed), and waits up to `3 s` on a wake channel for late mesh media.
7. **Authority Monitoring & Dispatch:** Operators monitor real-time Firestore streams on `DashboardPage` / `ReportsPage`, inspect geotagged markers on `LiveMapPage`, review photos and timeline entries on `ReportDetailPage`, and run `incidentService.ts` transactions to assign volunteers/resources, update status (`OPEN` → `ASSIGNED` / `IN_PROGRESS` / `ESCALATED` → `RESOLVED`), and release responders/resources on resolution.
8. **Volunteer Field Response:** Volunteers filter nearby cloud/mesh incidents (`ReportVisibilityPolicy`), toggle duty availability, and track local/Firestore `assignments` (`AVAILABLE` → `ASSIGNED` → `IN_PROGRESS` → `RESOLVED`).
9. **Donation & Payment Verification:** Android `DonationViewModel` requests a Razorpay order from FastAPI `POST /donations/create_order`, completes Razorpay Checkout in `MainActivity`, and sends the signature payload to `POST /donations/verify_payment`, where FastAPI validates HMAC-SHA256, checks live payment amount via Razorpay's API, and executes an idempotent Firestore transaction updating `donations/{paymentId}` and `funds/global_balance`.

---

## 8. Android Application Technical Details

The native client (`com.example.rsq`) is structured as a single Gradle application module (`:app`) using Kotlin `2.2.10`, Jetpack Compose (Material 3), Navigation Compose, and KSP targeting SDK `35` (`minSdk = 24`).

- **Lifecycle & Navigation:** `MainActivity` preloads Razorpay Checkout, initializes `SeverityEngine` on `Dispatchers.IO`, handles notification deep links (`EXTRA_REPORT_ID`), and mounts `AppNavigation` with role-aware start destination routing.
- **State Preservation:** `ReportViewModel` stores form fields (`title`, `description`, `selectedImageUris`, `tempCameraUri`) in `SavedStateHandle` to survive external camera intent round-trips and process death; asynchronous UI streams use `StateFlow` and `SharedFlow`.
- **Local Persistence (`LocalReportDatabase` v9):** Room manages reports, assignments, cached volunteers (seeding 3 local demo rows if empty), and notifications across migrations `1→9`. `AssignmentRepositoryImpl` and `VolunteerRepositoryImpl` apply local writes (`syncState = "PENDING"`) and reconcile against Firestore on connectivity restoration.
- **Background Recovery:** `SyncScheduler` enqueues unique `OneTimeWorkRequest` sync jobs (`REPORT_SYNC_WORK`, `ExistingWorkPolicy.KEEP`, `NetworkType.CONNECTED`), while `BootReceiver` restarts `MeshForegroundService` and reschedules pending work after device reboot or app upgrade.
- **Location & Notifications:** `LocationRepository` requests high-accuracy `FusedLocationProviderClient` updates (`5 s` interval) with offline cached coordinate fallback, and `EmergencyNotificationManager` raises alarm-category notifications (`emergency_reports_channel`, `NT_SOS_{reportId}`) with tap-to-open report routing.

<details>
<summary><strong>Android Source Package Overview (Click to Expand)</strong></summary>

| Package (`com.example.rsq.*`) | Primary Responsibilities |
| :--- | :--- |
| `ai` | Multimodal inference & rules (`SeverityEngine`, `OnnxImageAnalyzer`, `KeywordTextAnalyzer`, `SeverityFusionEngine`, `ResourceRecommender`) |
| `auth` | Firebase Auth, Google Sign-In exchange, `User` profile model, `AuthViewModel`, onboarding UI |
| `data` | Room response DAOs/entities (`ResponseEntities`, `ResponseDao`), repository implementations, `SettingsRepository`, Retrofit `NetworkModule` & `RazorpayService` |
| `location` | Location updates, freshness/accuracy validation, offline fallback policy, `LocationViewModel` |
| `mesh` | `MeshServiceManager`, `MeshForegroundService`, `MeshRelayEngine`, `NearbyMeshTransport`, `MockMeshTransport`, `OfflineMediaManager`, `PendingMediaRegistry`, `LocalMeshMessageRepository`, `NodeIdentityRepository`, `MeshTestScreen` |
| `nearby` | `NearbyRepository` & `NearbyViewModel` radio/permission state |
| `receiver` | `BootReceiver` post-boot restoration |
| `reporting` | `LocalReportDatabase`, `ReportRepository`, `LocalReportRepository`, `ReportSyncManager`, `OfflineSyncCoordinator`, `ReportSyncWorker`, `SyncScheduler`, `ReportViewModel`, SOS screens |
| `storage` | `StorageRepository` Firebase Storage uploads |
| `ui` | Compose theme, `AppNavigation`, Victim/Volunteer/Authority views, `AssignmentScreen`, `DonationScreen`, `NotificationScreen`, `ProfileScreen`, `MeshDiagnosticsScreen` |
| `util` | `NetworkConnectivityObserver`, `BluetoothStateHelper`, `EmergencyNotificationManager`, `IncidentNavigationHelper`, `PaymentResultHandler` |

</details>

---

## 9. AI/ML Implementation

RSQ integrates an **AI-assisted decision support pipeline** directly on the Android device. Its outputs are heuristic triage aids designed to assist responders and command-center operators—they are **not** clinically validated, safety-certified, or independently benchmarked emergency diagnoses, and human authority review remains essential for dispatch and escalation decisions.

### Active On-Device Inference Pipeline (Android)

1. **Image Classifier (`OnnxImageAnalyzer` + `rsq_mobilenetv3_best.onnx`):**
   - Executes a bundled PyTorch `mobilenet_v3_large` ONNX opset 15 model (`26,266,914` bytes at [android-app/app/src/main/assets/rsq_mobilenetv3_best.onnx](android-app/app/src/main/assets/rsq_mobilenetv3_best.onnx)) via ONNX Runtime Android `1.20.0`.
   - Preprocesses the first attached image to `224 × 224` RGB `Float32` (`[1, 3, 224, 224]` `NCHW`), scaling pixels to `[0, 1]` and normalizing with ImageNet `mean = [0.485, 0.456, 0.406]` and `std = [0.229, 0.224, 0.225]`.
   - Applies softmax across four class indices:
     - `0` → `COLLAPSED_STRUCTURE`
     - `1` → `FIRE_SMOKE`
     - `2` → `FLOOD`
     - `3` → `NORMAL` (assigned a `0.1f` baseline signal without emitting a hazard tag)
2. **Rule-Based Text Analysis (`KeywordTextAnalyzer`):**
   - Evaluates lowercased `title + " " + description` against `SeverityRules` tiers: **Critical (`0.95`)** (`fire`, `explosion`, `collapse`, `earthquake`, `flood`, `building collapse`), **High (`0.80`)** (`accident`, `unconscious`, `bleeding`, `trapped`, `severe injury`), **Medium (`0.55`)** (`injury`, `medical`, `power outage`, `road blocked`, `stranded`), or **Baseline (`0.20`)**.
   - Maps matched terms (`fire`/`smoke`, `flood`/`earthquake`, `collapse`) into structured hazard indicators.
3. **Configured Fusion & Resource Suggestions (`SeverityFusionEngine`, `ResourceRecommender`):**
   - **Configured Fusion Weights:** Combines normalized scores as `clamp(0.70 × imageScore + 0.30 × textScore, 0.0, 1.0)`. **These `70%` / `30%` multipliers are fixed configuration weights—not measured model accuracy figures.**
   - **Text-Only Fallback:** When no photo is attached or ONNX inference cannot run, scoring falls back to `textScore` alone (`1.0 × textScore`).
   - **Thresholds & Gear Suggestions:** Maps final score (`>= 0.85` `CRITICAL`, `>= 0.70` `HIGH`, `>= 0.40` `MEDIUM`, `< 0.40` `LOW`) and deterministically suggests response gear per hazard (e.g., rescue boats/life jackets for `FLOOD`, fire/breathing/medical units for `FIRE_SMOKE`, structural rescue/ambulance for `COLLAPSED_STRUCTURE`, plus `emergency medical team` and `advanced life support` for `HIGH`/`CRITICAL`).

### PyTorch ONNX Track vs. Legacy TensorFlow Baseline (`android-app/ml/`)

> **Important Distinction:** The `android-app/ml/` folder contains **two distinct model tracks**. The active Android asset (`MobileNetV3-Large` ONNX) is separate from the earlier TensorFlow baseline scripts:

- **Active PyTorch ONNX Export & Check Scripts:**
  - [`export_onnx.py`](android-app/ml/export/export_onnx.py) builds PyTorch `mobilenet_v3_large`, loads an external `.pth` checkpoint (`rsq_mobilenetv3_best.pth`, not committed), and exports ONNX opset 15.
  - [`test_four_classes.py`](android-app/ml/export/test_four_classes.py) verifies ONNX Runtime output ordering (`COLLAPSED_STRUCTURE`, `FIRE_SMOKE`, `FLOOD`, `NORMAL`) matching Android.
- **Dataset Preparation & Unfinished TensorFlow Baseline:**
  - [`prepare_dataset.py`](android-app/ml/scripts/prepare_dataset.py) and [`split_dataset.py`](android-app/ml/scripts/split_dataset.py) consolidate CrisisNLP MEDIC and AIDER imagery (`70/15/15` split).
  - [`train.py`](android-app/ml/training/train.py), [`export_tflite.py`](android-app/ml/export/export_tflite.py), [`evaluate.py`](android-app/ml/evaluation/evaluate.py), and [`MODEL_CARD.md`](android-app/ml/models/MODEL_CARD.md) target an older TensorFlow `EfficientNetV2B0` → `.tflite` baseline with a different class index order (`NORMAL`, `FLOOD`, `FIRE_SMOKE`, `COLLAPSED_STRUCTURE`) and commented-out `model.fit(...)`; this TensorFlow model is **not** deployed in Android.
- **Missing Evaluation Metrics *(Known Limitation)*:** No PyTorch training pipeline or held-out precision, recall, F1 score, confusion matrix, or accuracy benchmarks for `rsq_mobilenetv3_best.onnx` are present in the repository (`MODEL_CARD.md` marks metrics `NOT YET MEASURED`).

---

## 10. Offline Communication and Mesh Networking

RSQ's offline dissemination layer separates transport mechanics from application-level relay logic:

- **Transport Layer (`NearbyMeshTransport`):** Uses Google Play Services Nearby Connections (`Strategy.P2P_CLUSTER`, service ID `com.example.rsq.MESH_SERVICE`) for single-hop peer advertising, discovery, connection setup (`localNodeId < remoteNodeId` initiates to prevent connection races), and `BYTES` / `FILE` payload transmission. Discovery automatically pauses while binary `FILE` transfers are active.
- **Application-Level Relay Logic (`MeshRelayEngine`):** Nearby Connections itself does **not** perform automatic multi-hop mesh routing. Instead, RSQ's `MeshRelayEngine` implements multi-hop forwarding across discrete single-hop peer connections using a default hop budget of **`ttl = 3`**, expiration filtering (`expirationTimestamp <= now`), local Room persistence, and **`messageId`-based deduplication** via `LocalMeshMessageRepository.hasMessage()` to prevent forwarding loops. Relayed packets decrement `ttl - 1` and re-broadcast while `ttl > 0`.

```mermaid
flowchart LR
    Origin["Origin Device\n(Offline SOS + Photos)"] -->|"Nearby P2P_CLUSTER\nBYTES + FILE (TTL=3)"| Peer1["Peer Node 1\n(messageId Dedup + SHA-256 Check,\nRoom Persist, TTL -> 2)"]
    Peer1 -->|"App-Level Relay Forward\n(TTL -> 1)"| Peer2["Peer Node 2\n(Offline Responder Device)"]
    Peer1 -->|"Gateway Has Internet\n(OfflineSyncCoordinator)"| Sync["Gateway Sync\n(WorkManager Retry +\nReportSyncManager)"]
    Peer2 -->|"Connectivity Restored"| Sync
    Sync -->|"Semaphore(3) Media"| Storage["Firebase Storage"]
    Sync -->|"Deterministic ID Merge\n(receivedViaRelay=true)"| Firestore["Cloud Firestore"]
```

- **Media Integrity & Out-of-Order Matching (`OfflineMediaManager`, `PendingMediaRegistry`):** Receivers match incoming `FILE` payloads against `MeshMediaMetadata` (`mediaId`, `filename`, `mimeType`, `sizeBytes`, SHA-256 `checksum`, max 5 per report) and buffer early file URIs until metadata arrives. Size and SHA-256 checks verify that transferred image bytes were **not corrupted or truncated in transit**—they do **not** cryptographically authenticate the sender or verify peer identity.
- **Gateway Sync, Retries & Expiry:** Any RSQ peer receiving a relayed report schedules cloud upload via `OfflineSyncCoordinator` and `SyncScheduler` (`WorkManager` with `NetworkType.CONNECTED`), preserving original creator metadata (`originUserId`, `originCreatedAt`) while recording gateway attribution (`relayUserId`, `relayDeviceId`, `receivedViaRelay = true`). `ReportSyncManager` holds a per-`reportId` lock and waits up to `3 s` on a wake channel for late-arriving media. Expired reports (`expirationTimestamp <= now`) are ignored by the relay engine and filtered from active feeds.
- **Practical Constraints:** Delivery requires active nearby RSQ devices within physical Bluetooth/BLE/Wi-Fi Direct radio range, granted Android location/Bluetooth/Wi-Fi permissions, compatible device radios, and at least one device along the `TTL = 3` relay path having or eventually regaining internet access to act as a cloud gateway. On debug Android Emulators, `MeshTransportFactory` falls back to `MockMeshTransport` for simulated testing.

---

## 11. Backend and Firebase Architecture

### FastAPI Payment Service (`android-app/backend/`)

Containerized Python `3.10` FastAPI service ([Dockerfile](android-app/backend/Dockerfile) exposes port `8080` for Cloud Run; [android-app/app/build.gradle.kts](android-app/app/build.gradle.kts) currently sets `DEV_LAN_BASE_URL` and `EMULATOR_BASE_URL` to `https://rsq-backend.onrender.com/`).

| Method | Endpoint | Input Model | Verified Behavior |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | None | Returns `{"status": "ok"}`. |
| `POST` | `/donations/create_order` | `OrderRequest` (`amount` in paise, `currency`, optional `receipt`) | Enforces `100`–`10,000,000` paise (`₹1`–`₹100,000`) and creates a Razorpay INR order via the Razorpay Orders API. |
| `POST` | `/donations/verify_payment` | `VerificationRequest` (`razorpay_order_id`, `razorpay_payment_id`, `razorpay_signature`, `amount`, `donor_name`, `user_id`) | 1. Validates HMAC-SHA256 Razorpay signature.<br>2. Fetches live payment details from Razorpay to verify paid amount matches (`epsilon = 0.01`).<br>3. Executes an idempotent Firebase Admin SDK Firestore transaction recording `donations/{paymentId}` (`status: "Completed"`) and updating `funds/global_balance`. |

### Firebase Cloud Platform (`rsq-app`, `asia-south1`)
- **Firebase Authentication:** Manages citizen, volunteer, and authority credentials across Android (email verification check + Google Sign-In) and Dashboard (operator email/password sign-in).
- **Cloud Firestore & Storage:** Coordinates incident documents, responder/resource rosters, financial workflows, and `reports/{reportId}/{uuid}.jpg` image blobs (`< 10 MB` upload check in Android `storage.rules`).

---

## 12. Authority Dashboard

The **Authority Dashboard** (`authority-dashboard/`) is an independent React `19.2`, TypeScript `~6.0`, Vite `8.2`, and Tailwind CSS `4.3` SPA. `DashboardLayout` and `useAuth` restrict protected routes to signed-in users whose `users/{uid}` document has `role === 'AUTHORITY'` and `authorized === true`.

| Route | Page | Implemented Capabilities |
| :--- | :--- | :--- |
| `/login` | `LoginPage` | Operator email/password sign-in and redirect on authorized session. |
| `/dashboard` | `DashboardPage` | Live KPI summary, 7-day Reported vs. Resolved chart, Incident Mix chart, client-scored priority queue (`useOperationalIntelligence`), activity feed, resource readiness, and fund utilization chart. |
| `/reports`, `/incidents` | `ReportsPage` | Filterable/searchable incident register, average assignment-time metric, and manual `ReportModal` creation. |
| `/reports/:id`, `/incidents/:id` | `ReportDetailPage` | Incident metadata, evidence image gallery + `ImageLightbox`, incident `activity` log, and transactional dispatch modals (`AssignVolunteerModal`, `AssignResourceModal`, `ChangeStatusModal`, `ResolveIncidentModal`, escalation). |
| `/live-map` (alias `/map`) | `LiveMapPage` | OpenStreetMap Leaflet map (`LiveIncidentMap`) with severity-colored incident pins. *`Field Channels` panel is marked `Not configured`.* |
| `/volunteers` | `VolunteersPage` | Roster CRUD (`VolunteerModal`), active-assignment removal guards, status filtering, and skill distribution bars. *`Service Hours` and `Shift Board` panels are marked `Not tracked` / `Shift tracking not configured`.* |
| `/resources` | `ResourcesPage` | Depot asset table, availability/utilization bar charts, and `ResourceModal` CRUD. |
| `/activity` | `ActivityPage` | `collectionGroup('activity')` timeline (latest 50 entries) filtered across `Dispatch`, `Alert`, `System`, `Finance`, and `Volunteer`. |
| `/analytics` | `AnalyticsPage` | 7-day assignment time, Reported vs. Resolved charts, and resolution rate KPIs. *`Readiness Index` and `Zone Readiness` are marked `Not configured`.* |
| `/donations` | `DonationsPage` | 6-month donation trend chart, Razorpay metadata inspection (`paymentId`, `orderId`, `userId`), filters, and CSV export (`downloadCsv`). |
| `/funds` | `FundsPage` | Programme budgets, allocation breakdown chart, `FundModal`, and transactional `AllocationModal`. |
| `/expenses` | `ExpensesPage` | Monthly category chart, fund-balance-checked `ExpenseModal`, and multi-stage approval/payment actions. |
| `/financial-reports` | `FinancialReportsPage` | Date-range income/expenditure chart, jsPDF/AutoTable PDF export, and persisted `financialReports` snapshots. |
| `/system` | `SystemHealthPage` | Live Firebase configuration, Auth, Firestore, and Storage bucket diagnostics. |

> **State Subscription Note:** Hooks (`useReports`, `useVolunteers`, `useResources`, `useFinance`, `useActivities`) register independent `onSnapshot` listeners per mounted route rather than reading from a centralized context store.

---

## 13. Database Design and Data Flow

### Android Local SQLite (`LocalReportDatabase` v9)
- **`reports` (`ReportEntity`):** Local cache of offline/relayed/cloud SOS incidents (`id`, `userId`, `title`, `description`, `severity`, `status`, coordinates, `imageUrls`, `localImagePaths`, `syncStatus`, `aiScore`, `detectedHazards`, `recommendedResources`, `expirationTimestamp`, `originUserId`, `relayDeviceId`, `relayUserId`, `receivedViaRelay`).
- **`assignments` (`AssignmentEntity`):** Cached volunteer missions and pending local status updates (`syncState`).
- **`volunteers` (`VolunteerEntity`):** Local volunteer mirror (seeds 3 sample rows locally when empty).
- **`notifications` (`NotificationEntity`):** Local notification store referencing associated `reportId`.

### Cloud Firestore Collections (`rsq-app`)

| Collection | Primary Writers | Primary Readers | Core Purpose & Key Relationships |
| :--- | :--- | :--- | :--- |
| `users/{uid}` | Android (`AuthRepository`, `VolunteerRepositoryImpl`) | Android, Dashboard `useAuth` | Account identity and authorization (`firebaseUid`, `name`, `email`, `role`, `isAuthorized` on Android / `authorized` on Web, `isAvailable`). |
| `reports/{reportId}` | Android `ReportRepository`, Dashboard `createReport` / `incidentService` | Android, Dashboard | Core emergency record (`title`, `description`, `severity`, `status`, coordinates, `userId`, `imageUrl`/`imageUrls`), extended with Android AI/expiration/relay fields and Dashboard dispatch/resolution fields (`assignedVolunteerId`, `assignedResourceIds`, `resolvedBy`, `resolutionNote`). |
| `reports/{reportId}/activity` | Dashboard `incidentService` | Dashboard (`ReportDetailPage`, `collectionGroup('activity')`) | Per-incident operational timeline (`type`, `timestamp`, `performedBy`, metadata). In [authority-dashboard/firestore.rules](authority-dashboard/firestore.rules), this subcollection enforces create-only rules (`update, delete: if false`); it is absent from `android-app/firestore.rules`. |
| `assignments/{assignmentId}` | Android `AssignmentRepositoryImpl` | Android | Volunteer assignment state linked to `reportId` and `volunteerFirebaseUid`. |
| `volunteers/{volunteerId}` | Dashboard (`VolunteerModal`, `incidentService`) | Dashboard | Web-managed volunteer roster (`name`, `role`, `status`, `contact`). |
| `resources/{resourceId}` | Dashboard (`ResourceModal`, `incidentService`) | Dashboard | Depot equipment inventory (`name`, `type`, `status`, `capacity`). |
| `activity/{activityId}` | Dashboard `financeService` | Dashboard | Financial event logs (`DONATION_*`, `FUND_*`, `ALLOCATION_*`, `EXPENSE_*`, `REPORT_GENERATED`). Note: [authority-dashboard/firestore.rules](authority-dashboard/firestore.rules) permits `update` and `delete` by authorities on this top-level collection (not append-only in rules). |
| `donations/{donationId}` | FastAPI Backend, Dashboard `financeService` | Android, Dashboard | Recorded Razorpay payments (`paymentId`, `orderId`, `amount`, `donorName`, `userId`, `status`). |
| `funds/{fundId}` | FastAPI (`global_balance`), Dashboard `FundModal` | Android, Dashboard | Holds FastAPI aggregate (`funds/global_balance`: `totalBalance`, `totalDonations`) vs. Dashboard programme budgets (`totalAmount`, `allocatedAmount`, `utilizedAmount`, `remainingAmount`). |
| `allocations`, `expenses`, `financialReports` | Dashboard `financeService` | Dashboard | Budget allocations, expense disbursements (`PENDING` → `APPROVED` → `PAID`), and create-only PDF report snapshots (`update, delete: if false` in Dashboard rules). |

### Critical Cross-Platform Schema Mismatches & Consequences

- **Volunteer & Assignment Divergence:** Android creates and queries responders from `users` (`role == "VOLUNTEER"`) and updates `assignments/{id}`. Meanwhile, the Authority Dashboard reads/writes `volunteers/{id}` and stores assignment fields (`assignedVolunteerId`, `assignedResourceIds`) directly on `reports/{reportId}`. Consequently, assigning a volunteer in the Web Dashboard does not write a matching `assignments/{id}` record for the Android Volunteer flow, and vice versa.
- **Funds Collection Shape Mismatch:** FastAPI writes `totalBalance` and `totalDonations` onto `funds/global_balance` (read by Android), whereas Dashboard `FundsPage` queries `funds` expecting programme budget schemas (`totalAmount`, `allocatedAmount`, `utilizedAmount`, `remainingAmount`).

---

## 14. Security

### Implemented Security Controls
- **Authentication & Role Gating:** Firebase Authentication protects cloud reads/writes; Android enforces email verification for email/password sign-in and hides `AUTHORITY` mode unless `userProfile.isAuthorized == true`, while Dashboard guards check `users/{uid}` for `role === 'AUTHORITY' && authorized === true`.
- **Server-Side Payment Trust Boundary:** [android-app/firestore.rules](android-app/firestore.rules) forbids direct client writes to `donations` and `funds` (`allow write: if false`). Paid donations enter through FastAPI only after HMAC-SHA256 signature verification and live Razorpay payment lookup.
- **Media Integrity Verification:** Nearby `FILE` transfers validate byte sizes and SHA-256 checksums before saving relayed evidence photos (protecting against transport corruption; not a sender authentication mechanism).
- **Repository Secret Hygiene:** `.gitignore` ignores `*.local`, `google-services.json`, and backend `.env`; web Firebase config loads from environment variables.

### Existing Security Weaknesses & Integration Inconsistencies

> **Prototype Warning:** RSQ has **not** undergone formal security review or penetration testing and is **not production-ready** until the conflicts and hardcoded configuration items below are resolved.

| Issue | Observed Evidence & Security/Operational Consequence |
| :--- | :--- |
| **Conflicting `firestore.rules`** | [android-app/firestore.rules](android-app/firestore.rules) allows users to create `users/{uid}`, submit `receivedViaRelay` reports, and use `assignments`, while omitting `volunteers`, `resources`, `activity`, `allocations`, `expenses`, and `financialReports`. [authority-dashboard/firestore.rules](authority-dashboard/firestore.rules) adds those operational/financial rules (and forbids self-creation of `users/{uid}` and authority modifications outside allow-listed keys), yet omits `receivedViaRelay` and `assignments`—meaning deploying either file breaks the sibling client. *(A separate `AUTHORITY_FULL_ACCESS_VERIFICATION.md` also documents a different rule iteration.)* |
| **Authority Claim Mismatch** | Android code and [android-app/firestore.rules](android-app/firestore.rules) evaluate `isAuthorized`, whereas Dashboard `useAuth.ts` and [authority-dashboard/firestore.rules](authority-dashboard/firestore.rules) evaluate `authorized`. Operators need both fields populated unless unified. |
| **Conflicting `storage.rules`** | [android-app/storage.rules](android-app/storage.rules) enforces `< 10 MB`, `image/.*` MIME type, and report-owner/new-report checks on `create` with open authenticated `read` and no `update`/`delete`. [authority-dashboard/storage.rules](authority-dashboard/storage.rules) allows any authenticated `create`, restricts `read` to `isAuthority() \|\| isReportOwner(reportId)`, and grants `update`/`delete` to `isAuthority()`. |
| **Hardcoded Client Config & Cleartext Flag** | `AndroidManifest.xml` (`com.razorpay.ApiKey`) and `DonationScreen.kt` (`checkout.setKeyID(...)`) hardcode a Razorpay test key in source/manifest; `strings.xml` sets `default_web_client_id` to `dummy_id`; `AndroidManifest.xml` enables `usesCleartextTraffic="true"` alongside `network_security_config.xml`. |
| **Web Finance Mutability in Rules** | Under `authority-dashboard/firestore.rules`, authenticated `AUTHORITY` accounts have full `read, create, update, delete` permissions on `donations`, `funds`, `allocations`, `expenses`, and top-level `activity` (even though Android rules block `donations`/`funds` client writes). |

### Required Production-Hardening Work
1. Consolidate one canonical Firebase `firestore.rules`, `storage.rules`, and `firestore.indexes.json` deployment verified via Firebase Emulator tests, and migrate authority gating onto Firebase custom claims or one standardized user flag (`isAuthorized` or `authorized`).
2. Externalize Razorpay Key IDs via build flavors/remote configuration, replace `dummy_id`, disable `usesCleartextTraffic` on release builds, and tighten `authority-dashboard/firestore.rules` permissions on `donations`, global `activity`, and aggregate funds.

---

## 15. Technology Stack

| Layer | Technologies & Versions in Repository |
| :--- | :--- |
| **Android** | Kotlin `2.2.10`, Jetpack Compose (BOM `2026.02.01`), Material 3, Navigation Compose `2.8.5`, Coil `2.7.0`, Coroutines Play Services `1.7.3`, Kotlinx Serialization `1.8.0` |
| **AI / ML** | ONNX Runtime Android `1.20.0`, PyTorch + `torchvision` (`MobileNetV3-Large` ONNX opset 15 export), `onnx`, Pillow, NumPy; TensorFlow `>=2.16.1`, Pandas, scikit-learn, OpenCV, Matplotlib, Seaborn (baseline scripts) |
| **Backend** | Python `3.10`, FastAPI, Uvicorn, Pydantic Settings, `python-dotenv`, Razorpay Python SDK, Firebase Admin SDK, Docker |
| **Cloud** | Firebase Authentication, Cloud Firestore (`asia-south1`), Firebase Cloud Storage, Razorpay Orders & Payments API |
| **Web Dashboard** | React `19.2.8`, TypeScript `~6.0.2`, Vite `8.2.2`, React Router DOM `7.18.3`, Tailwind CSS `4.3.3`, Leaflet `1.9.4`, `react-leaflet` `5.0.0`, Recharts `3.10.1`, React Hook Form `7.87.0`, Zod `3.25.76`, `jsPDF` `4.2.1`, `jspdf-autotable` `5.0.8`, Lucide React `0.575.0` |
| **Persistence** | Room `2.8.4` (SQLite schema v9 on Android), SharedPreferences, Cloud Firestore |
| **Networking** | Google Play Services Nearby `19.4.0` (`P2P_CLUSTER`), Play Services Location `21.3.0`, WorkManager `2.9.0`, Retrofit `2.9.0`, OkHttp `4.12.0` |
| **Build & Tooling** | Android Gradle Plugin `9.2.0`, Gradle `9.4.1`, KSP `2.2.10-2.0.2`, Google Services Plugin `4.4.2`, Oxlint `1.79.0`, JUnit `4.13.2`, Mockito-Kotlin `5.2.1`, Vercel SPA config (`vercel.json`) |

---

## 16. Project Directory Structure

```text
RSQ/
├── android-app/                          # Kotlin Android client, FastAPI backend, and ML workspace
│   ├── app/
│   │   ├── schemas/                      # Exported Room database schemas (v9)
│   │   ├── src/main/assets/              # Bundled ONNX model (rsq_mobilenetv3_best.onnx)
│   │   ├── src/main/java/com/example/rsq/
│   │   ├── src/test/                     # 24 JVM unit test files
│   │   └── src/androidTest/              # Instrumented test template
│   ├── backend/                          # FastAPI Razorpay payment service
│   │   ├── app/                          # main.py, config.py, firebase_config.py, razorpay_service.py, schemas.py
│   │   ├── Dockerfile
│   │   └── requirements.txt
│   ├── ml/                               # Dataset prep, TensorFlow baseline scripts & PyTorch ONNX export
│   │   ├── evaluation/
│   │   ├── export/
│   │   ├── models/                       # MODEL_CARD.md & rsq_mobilenetv3_best.onnx
│   │   ├── scripts/
│   │   └── training/
│   ├── build.gradle.kts / settings.gradle.kts / gradle/libs.versions.toml
│   └── firebase.json / firestore.rules / storage.rules / firestore.indexes.json
├── authority-dashboard/                  # React + TypeScript + Vite web command console
│   ├── public/
│   ├── src/
│   │   ├── components/                   # Widgets, LiveIncidentMap, ImageLightbox, Modals/
│   │   ├── firebase/                     # Web Firebase config & env check (config.ts)
│   │   ├── hooks/                        # Real-time Firestore & operational priority hooks
│   │   ├── layouts/                      # DashboardLayout & authority RBAC route guard
│   │   ├── pages/                        # 15 operational, map, analytics, finance & system pages
│   │   ├── services/                     # reportsService.ts, incidentService.ts, financeService.ts
│   │   ├── types/                        # TypeScript domain interfaces
│   │   └── utils/                        # CSV, status, currency & timestamp utilities
│   ├── .env.example / package.json / vite.config.ts / vercel.json
│   └── firebase.json / firestore.rules / storage.rules / firestore.indexes.json
├── docs/
│   └── screenshots/
│       ├── android/                      # Captured Android UI screenshots
│       └── dashboard/                    # Captured Authority Dashboard UI screenshots
└── README.md
```

---

## 17. Installation and Setup

> **Setup Verification Note:** Commands below were derived from repository configuration files (`build.gradle.kts`, `package.json`, `requirements.txt`, `Dockerfile`) and were **not executed** as part of this documentation audit. Do not commit secrets (`google-services.json`, `.env`, `.env.local`, or Firebase service account JSONs).

### 1. Prerequisites
- **Android Application:** Android Studio supporting AGP `9.2.0` / Kotlin `2.2.10`, JDK 17 or 21 (Gradle `9.4.1`), Android SDK Platform `35`, and a Firebase project (`google-services.json`). Two physical Android devices with GPS, Bluetooth, and Wi-Fi enabled are needed for real Nearby Connections testing.
- **Authority Dashboard:** Node.js `>= 20` and `npm`.
- **FastAPI Backend:** Python `>= 3.10` (or Docker), Razorpay API credentials (from the Razorpay Dashboard), and a Firebase Admin SDK service account JSON (generated in Firebase Console → Project Settings → Service Accounts).

### 2. Clone the Repository

```bash
git clone https://github.com/AKJenaX/RSQ.git
cd RSQ
```

### 3. Android Application Configuration & Build

1. Register an Android app with application ID `com.example.rsq` in Firebase Console, download `google-services.json`, and place it at `android-app/app/google-services.json`.
2. If enabling Google Sign-In, replace `dummy_id` in `android-app/app/src/main/res/values/strings.xml` (`default_web_client_id`) with your OAuth 2.0 Web Client ID from Firebase / Google Cloud Console.
3. Configure your Razorpay Key ID in `android-app/app/src/main/AndroidManifest.xml` (`com.razorpay.ApiKey`) and `DonationScreen.kt`, and adjust `DEV_LAN_BASE_URL` / `EMULATOR_BASE_URL` in `android-app/app/build.gradle.kts` (`http://10.0.2.2:8000/` points Android Emulator traffic to a local backend; `https://rsq-backend.onrender.com/` is currently configured).

**Windows PowerShell:**

```powershell
cd android-app
.\gradlew.bat assembleDebug
.\gradlew.bat testDebugUnitTest
```

**macOS / Linux:**

```bash
cd android-app
./gradlew assembleDebug
./gradlew testDebugUnitTest
```

### 4. Authority Dashboard Configuration & Run

1. Copy `.env.example` to `.env.local` inside `authority-dashboard/` and populate Firebase Web SDK values from Firebase Console → Project Settings → General → Your Apps:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_REPORTS_COLLECTION=reports`
2. Create an Authority operator account in Firebase Authentication and ensure its `users/{uid}` Firestore document has `role: "AUTHORITY"` and `authorized: true` (add `isAuthorized: true` as well if signing into Android Authority mode).

**Windows PowerShell:**

```powershell
cd authority-dashboard
Copy-Item .env.example .env.local
npm install
npm run dev
```

**macOS / Linux:**

```bash
cd authority-dashboard
cp .env.example .env.local
npm install
npm run dev
```

### 5. FastAPI Payment Backend Setup

1. Create `android-app/backend/.env` from `.env.example` and supply placeholders with your own values: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `FIREBASE_PROJECT_ID=rsq-app`, and `FIREBASE_SERVICE_ACCOUNT_PATH` pointing to your local service account JSON.

**Windows PowerShell:**

```powershell
cd android-app\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**macOS / Linux:**

```bash
cd android-app/backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Docker (port 8080):**

```bash
cd android-app/backend
docker build -t rsq-backend .
docker run -p 8080:8080 --env-file .env rsq-backend
```

<details>
<summary><strong>Firebase Rules & Optional ML Workspace Setup (Click to Expand)</strong></summary>

#### Firebase Rules & Indexes
Both `android-app/` and `authority-dashboard/` store separate `firebase.json`, `firestore.rules`, `storage.rules`, and `firestore.indexes.json` files targeting `rsq-app`. Reconcile the rule differences noted in [Security](#14-security) before running Firebase CLI deployment (`firebase deploy --only firestore:rules,firestore:indexes,storage`). `authority-dashboard/firestore.indexes.json` defines the `collectionGroup("activity")` descending `timestamp` field override needed by the Dashboard activity feed.

#### ML Scripts (Optional)
- `android-app/ml/export/test_four_classes.py` requires `onnxruntime`, `numpy`, and `Pillow` alongside local sample image/model paths configured in the script.
- Dataset preparation and legacy TensorFlow scripts use `pip install -r android-app/ml/requirements.txt` and locally downloaded MEDIC and AIDER datasets under `ml/data/raw/`.

</details>

---

## 18. Testing and Verification

Automated test execution was **not run** during this documentation audit; therefore, test pass/fail results are **unverified**, and the presence of test files below must not be interpreted as confirmed passing runs.

| Component | Repository Test Files Present | Logic Coverage vs. Placeholders | Manual / Diagnostic Verification | Execution Status in Audit |
| :--- | :--- | :--- | :--- | :--- |
| **Android (`android-app/`)** | **24 JVM unit test files** (`src/test/`) + **1 instrumented test template** (`ExampleInstrumentedTest`) | **21 files** contain domain/mock assertions (`assert*` / Mockito `verify*`). **3 unit files** are baseline templates or skeletons (`OnnxImageAnalyzerTest` uses two `assertTrue(true)` stubs; `ActiveReportFilteringTest` is an empty `@Test`; `ExampleUnitTest` is `2 + 2 = 4`). | `MeshTestScreen`, `MeshDiagnosticsScreen`, `MockMeshTransport` (emulator), physical multi-device Nearby tests | Not executed (unverified) |
| **Authority Dashboard (`authority-dashboard/`)** | None (no Vitest, Jest, or Playwright suite in `package.json`) | N/A | `npm run lint` (`oxlint`), `npm run build` (`tsc -b && vite build`), `SystemHealthPage`, manual UI walkthroughs | Not executed (unverified) |
| **FastAPI Backend (`android-app/backend/`)** | None (no `pytest` suite present) | N/A | `GET /health`, Swagger UI (`/docs`), Razorpay test-mode checkout + Firestore check | Not executed (unverified) |
| **ML Workspace (`android-app/ml/`)** | None | N/A | `export/test_four_classes.py`, `scripts/verify_dataset.py`, `scripts/verify_tflite.py` (with developer-local paths) | Not executed (unverified) |

<details>
<summary><strong>Android Unit Test Inventory (24 Files)</strong></summary>

- **Domain & Logic Tests with Assertions (21 files):** `MultimodalAiTest.kt`, `UserIdentityProviderTest.kt`, `AssignmentRepositoryTest.kt`, `VolunteerAvailabilityTest.kt`, `LocationConnectivityPolicyTest.kt`, `LocalMeshMessageRepositoryTest.kt`, `NearbyMeshTransportStateMachineTest.kt`, `OfflineMediaTransferTest.kt`, `MeshRelayEngineTest.kt`, `TTLExpirationRelayTest.kt`, `MeshMessageSerializationTest.kt`, `MeshForegroundServiceTest.kt`, `LiveNotificationTest.kt`, `ReportVisibilityPolicyTest.kt`, `TTLIntegrityTest.kt`, `ReportSyncManagerTest.kt`, `ReportMeshIntegrationTest.kt`, `ReportSubmissionFixTest.kt`, `ReportSubmissionLockTest.kt`, `BluetoothStateHelperTest.kt`, `IncidentNavigationHelperTest.kt`.
- **Skeleton / Empty / Template Tests (3 files):** `OnnxImageAnalyzerTest.kt` (placeholder `assertTrue(true)` stubs due to native ONNX asset dependencies), `ActiveReportFilteringTest.kt` (empty `@Test` method with no assertions), `ExampleUnitTest.kt` (default template).

</details>

---

## 19. Implementation Status and Known Limitations

| Area | Status | Verified State & Limitations |
| :--- | :--- | :--- |
| **Victim SOS Reporting, Room Cache & Sync** | `Implemented` | Local Room persistence, up-to-5 photo optimization, parallel Storage uploads, deterministic Firestore merge writes, and WorkManager recovery are implemented; test execution remains unverified in this audit. |
| **Peer-to-Peer Mesh Relay & Media Integrity** | `Implemented` | `NearbyMeshTransport` (`P2P_CLUSTER`), `MeshRelayEngine` (`ttl = 3`, `messageId` deduplication), `OfflineMediaManager` (SHA-256 verification), `PendingMediaRegistry`, and `MeshForegroundService` are implemented; constrained by physical radio range, OS permissions, and gateway availability. |
| **On-Device AI-Assisted Triage** | `Partially Implemented` | `OnnxImageAnalyzer` (`rsq_mobilenetv3_best.onnx`), `KeywordTextAnalyzer`, `SeverityFusionEngine` (`70/30` configured weights + text fallback), and `ResourceRecommender` are wired in Android; however, formal held-out evaluation metrics and PyTorch training scripts are absent and `OnnxImageAnalyzerTest` is a stub. |
| **Authority Web Dashboard Ops & Finance** | `Implemented` | Protected operator login, incident prioritization queue, Leaflet incident map, dispatch/resolution transactions, volunteer/resource CRUD, activity feed, donations CSV, funds, expenses, and jsPDF financial reports are implemented; no automated test suite is configured. |
| **FastAPI Razorpay Payment Flow** | `Implemented` | `/health`, `/donations/create_order`, `/donations/verify_payment` (signature check, Razorpay amount lookup, atomic Firestore write) are implemented; no `pytest` suite is configured. |
| **In-App Android Authority Console** | `Partially Implemented` | `AuthorityDashboardScreen` renders counts and volunteer assignment controls, while **Map View** and **Analyze** buttons contain empty `onClick = {}` handlers. |
| **Dashboard Telemetry Panels** | `Not Configured` | `Field Channels` (`LiveMapPage`), `Service Hours` & `Shift Board` (`VolunteersPage`), and `Readiness Index` & `Zone Readiness` (`AnalyticsPage`) render not-configured/not-tracked notices. |
| **Authorization Claim & Firebase Rules** | `Integration Issue` | `isAuthorized` (Android) vs. `authorized` (Dashboard) field mismatch and conflicting `firestore.rules` / `storage.rules` between subprojects prevent clean single-file Firebase deployment. |
| **Volunteer, Assignment & Fund Schemas** | `Integration Issue` | Android (`users` volunteers + `assignments`) and Dashboard (`volunteers` + `reports/{id}` dispatch fields) manage different collections; FastAPI `funds/global_balance` differs from Dashboard programme fund budgets. |
| **Automated Verification & Release Hardening** | `Incomplete / Planned` | Dashboard and FastAPI lack automated tests; Android test runs were not executed in this audit; Razorpay test key (`AndroidManifest.xml`/`DonationScreen.kt`), `dummy_id` web client ID, and `usesCleartextTraffic="true"` remain in config. |

---

## 20. Project Outcomes and Engineering Contributions

RSQ demonstrates full-stack system integration across four technology ecosystems—native Kotlin mobile engineering, edge ONNX machine learning, Python backend APIs, and a React/TypeScript command interface—addressing emergency response constraints under unreliable network connectivity:

- **Multi-Platform Disaster Coordination Platform:** Designed an end-to-end architecture connecting citizens, field volunteers, and command authorities across shared cloud data models and synchronized operational states.
- **Offline-First Persistence & Eventual Synchronization:** Built a Room v9 local store coupled with single-flight sync locks (`OfflineSyncCoordinator`), image compression pipelines, `WorkManager` retry constraints, and post-reboot service recovery so reports are not lost when connectivity fails.
- **Application-Layer Peer Relay & Transfer Verification:** Engineered a stateful `MeshRelayEngine` (`ttl = 3`, `messageId` deduplication, expiration bounds) over Google Nearby Connections, paired with SHA-256 checksum checks and out-of-order file matching (`PendingMediaRegistry`) for multi-photo relay integrity.
- **On-Device Multimodal Triage Integration:** Integrated `MobileNetV3-Large` ONNX Runtime inference directly into Android reporting alongside keyword scoring and deterministic gear recommendations, eliminating cloud latency for draft triage metadata.
- **Dedicated Payment Trust Boundary:** Separated untrusted mobile checkout from server-side Razorpay signature verification, live payment amount inspection, and transactional Firestore balance updates in FastAPI.
- **Centralized Operational & Financial Web Console:** Built a 15-page React/TypeScript dashboard uniting real-time dispatch (`runTransaction`), OpenStreetMap visualization, Recharts analytics, programme budget allocations, expense approvals, and PDF financial exports—while transparently documenting schema and security gaps remaining before production use.

---

## 21. Future Enhancements

### Security & Production Readiness
- Consolidate [android-app/](android-app/) and [authority-dashboard/](authority-dashboard/) into one canonical `firestore.rules`, `storage.rules`, and `firestore.indexes.json` suite tested against Firebase Emulator.
- Unify `isAuthorized` vs. `authorized` checks (or migrate to Firebase Auth custom claims), externalize Razorpay keys out of source/manifest, replace `dummy_id`, and disable `usesCleartextTraffic` for release builds.

### Mesh Networking, Synchronization & Mobile UX
- Complete the stubbed **Map View** and **Analyze** actions inside Android's `AuthorityDashboardScreen` and align Android `assignments` sync cleanly with Web Dashboard volunteer dispatch records.
- Add Firebase Cloud Messaging (FCM) push notifications to complement active-session polling and `MeshForegroundService` relay alerts.

### AI/ML Evaluation & Optimization
- Commit reproducible PyTorch training/evaluation scripts, measure held-out per-class precision/recall/F1 metrics for `rsq_mobilenetv3_best.onnx` (with specific attention to `NORMAL` false positives/false negatives), and explore model quantization to shrink the `26.3 MB` ONNX asset footprint.

### Dashboard & Operational Workflows
- Connect FastAPI `funds/global_balance` accounting cleanly with Dashboard programme fund tracking, centralize duplicated `onSnapshot` hooks into shared React contexts, add live responder/depot coordinates to `LiveIncidentMap`, and implement the unconfigured shift, service-hour, field-channel, and zone-readiness views.

### Testing & Deployment Automation
- Execute and CI-automate Gradle JVM unit and instrumented tests (replacing `OnnxImageAnalyzerTest` and `ActiveReportFilteringTest` stubs with real assertions), add automated `pytest` tests for FastAPI payment verification, and add Vitest/Playwright tests for Authority Dashboard workflows.

---

## 22. Project Team

This project was developed collaboratively by:

- **Shaik Irfan** — [GitHub](https://github.com/Irfan052)
- **Sharma Ravikumar Pannalal** — [GitHub](https://github.com/ravisharma62663)
- **Anup Kumar Jena** — [GitHub](https://github.com/AKJenaX)

---

## 23. Acknowledgements and License

### Acknowledgements
- **Disaster Imagery Datasets Referenced in `android-app/ml/`:** [CrisisNLP MEDIC](https://crisisnlp.qcri.org/medic/) (CC BY-NC-SA 4.0) and [AIDER](https://github.com/ckyrkou/AIDER/) (Academic Use Only).
- **Platforms & Open-Source Libraries:** Firebase (Authentication, Cloud Firestore, Cloud Storage), Google Play Services (Nearby Connections, Fused Location), Microsoft ONNX Runtime, Leaflet and OpenStreetMap contributors, Recharts, jsPDF, FastAPI, and Razorpay.

### License
No root `LICENSE` file exists in this repository yet (`authority-dashboard/package.json` is marked `"private": true`), so the project's software license has not yet been specified by the maintainers.
