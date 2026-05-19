# Mobile Module Guide — `holderapp/`

## What This Module Does
The mobile app is the digital wallet that citizens use on their phones. It allows them to:
- **Store** digital credentials (like IDs, certificates, permits)
- **View** credential details with a certificate-style layout
- **Request** new credentials from issuers
- **Share** credentials with verifiers via QR code
- **Work offline** when there is no internet connection

## How It's Built
- **Framework:** Expo (React Native)
- **Language:** TypeScript
- **Navigation:** Expo Router (file-based routing)
- **State Management:** React Context + hooks

## Folder Structure

```
holderapp/
├── App.tsx                           # App entry point
├── app/                              # File-based routing
│   ├── _layout.tsx                   # Root layout with providers
│   ├── login.tsx                     # Login screen
│   ├── signup.tsx                    # Registration screen
│   ├── pin-setup.tsx                 # PIN setup screen
│   ├── local-auth.tsx                # PIN/biometric authentication
│   ├── scan.tsx                      # QR scanner screen
│   ├── share.tsx                     # Share credential screen
│   ├── settings/
│   │   └── security.tsx              # Security Center route
│   └── (tabs)/                       # Bottom tab navigation
│       ├── _layout.tsx               # Tab layout
│       ├── index.tsx                 # Home dashboard
│       ├── credentials.tsx           # Credential wallet
│       ├── activity.tsx              # Activity history
│       └── settings.tsx              # Settings
├── src/
│   ├── screens/
│   │   ├── Credentials/              # Main credential screens
│   │   │   ├── index.tsx             # Credential list
│   │   │   ├── components/
│   │   │   │   ├── CredentialCard.tsx
│   │   │   │   ├── CredentialDetailsModal.tsx
│   │   │   │   ├── RequestModal.tsx           # 5-step wizard
│   │   │   │   ├── ShareModal.tsx             # Branded share
│   │   │   │   └── DownloadModal.tsx
│   │   │   └── hooks/
│   │   │       ├── useCredentials.ts
│   │   │       └── useIssuance.ts
│   │   ├── Settings/
│   │   │   ├── index.tsx             # Main settings
│   │   │   ├── SecurityScreen.tsx    # Security Center
│   │   │   └── components/
│   │   │       ├── SettingItem.tsx
│   │   │       ├── ProfileHeader.tsx
│   │   │       └── ChangePinModal.tsx
│   │   ├── Scan/                     # QR scanning
│   │   ├── Auth/                     # Authentication
│   │   └── Activity/                 # Activity history
│   ├── services/
│   │   ├── credentials/credentialApi.ts  # Credential API calls
│   │   ├── connectivity/
│   │   │   ├── NetworkService.ts         # Online/offline detection
│   │   │   └── OfflineQueue.ts           # Offline request queue
│   │   ├── presentation.ts               # Presentation generation
│   │   └── verification.ts               # Verification service
│   ├── utils/
│   │   └── uiHelpers.ts                  # Claim formatting & disclosure
│   └── constants/
│       └── design.ts                     # Theme colors and spacing
└── assets/images/
    └── icon.png                          # App icon
```

## Navigation Flow

```
App Start
  │
  ├── Not registered → Sign Up → Set PIN → Authenticate → Main Tabs
  │
  └── Authenticated → Main Tabs
       │
       ├── Home        → Dashboard with credential summary
       │
       ├── Credentials → Your digital documents
       │   ├── Filter: All / Active / Revoked
       │   ├── [+] → Request Modal (5 steps: Sector → Issuer → Type → Claims → Confirm)
       │   ├── Tap document → View details (Document / Data / Security tabs)
       │   └── Share → Select fields → Generate QR code
       │
       ├── Activity    → Request and verification history
       │
       └── Settings
           ├── Profile
           ├── Dark Mode, Notifications, Language
           ├── Security Center → Hardware, encryption, device info
           ├── Biometric Login, Update PIN
           ├── Sync, Export, Clear Cache
           ├── Clear Activity, Delete Wallet
           └── Logout
```

## Key Features

### 1. Credential Wallet
- Clean list with **All** / **Active** / **Revoked** filter chips
- Compact "Vault" header with secure badge
- Pull-to-refresh to reload credentials
- Skeleton loading while data loads

### 2. Request Credential — 5-Step Wizard
A step-by-step form that makes requesting a new credential easy:

```
Step 1: Choose Sector     → Government, Banking, Education, etc.
Step 2: Choose Issuer     → Select the organization
Step 3: Choose Type       → Select credential type with icon grid
Step 4: Additional Info   → Optional extra fields (can skip)
Step 5: Review & Confirm  → See summary and submit
```

### 3. Share Credential — Branded QR
- See a preview of the credential with issuer logo
- Select which fields to share (checkboxes)
- Generate a QR code with app branding
- Copy a share code or share via link
- QR expires after 60 minutes for security

### 4. Security Center
A dedicated page showing all security protections:
- **Hardware Secure Element** — Keys stored in device hardware
- **End-to-End Encryption** — Data encrypted during transfer
- **Biometric Authentication** — Fingerprint / face recognition
- **Credential Signatures** — W3C-standard digital signing
- **DID Key Management** — Secure key generation
- **Session Timeout** — Auto-lock after inactivity

### 5. Offline Support
- Detects when internet is available
- Queues requests when offline, sends them when reconnected
- Gracefully shows "offline" state instead of crashing

### 6. Credential Details
- **Document tab** — Certificate-style view with holder info, credential data, issuing authority
- **Data tab** — Structured claims organized by section
- **Security tab** — Wallet binding, digital signature validation

## API Endpoints Used

| Endpoint | Method | Purpose |
|---|---|---|
| `/holder/my-credentials/` | GET | List your credentials |
| `/holder/my-credentials/{id}/` | GET | View one credential |
| `/holder/my-credentials/{id}/download/` | GET | Download as PDF |
| `/holder/my-credentials/stats/` | GET | View credential statistics |
| `/holder/requests/` | POST | Request a new credential |
| `/holder/request-catalog/` | GET | See what credentials are available |
| `/issuer/credential-types/` | GET | List credential types |
| `/organizations/types/` | GET | List organization types |
| `/organizations/` | GET | List organizations |
| `/verification/presentations/` | GET | View presentation history |
| `/verification/holder/generate/` | POST | Generate a presentation for sharing |

## Improvements Made

1. ✅ **Share screen redesigned** — Preview card with credential icon, field badges, branded QR
2. ✅ **Request form redesigned** — 5-step wizard with progress indicator
3. ✅ **Credential screen optimized** — Removed duplicated stats, more compact
4. ✅ **Security Center created** — Dedicated page in Settings with hardware info
5. ✅ **Disclosure fix** — All selected fields now visible to verifiers

## How to Run

```bash
cd holderapp/
npm install
npx expo start            # Start development (use Expo Go app)
npx expo run:ios          # Build for iOS
npx expo run:android      # Build for Android