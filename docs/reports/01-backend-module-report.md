# Backend Module Guide — `backend2/`

## What This Module Does
The backend is the server that runs all the behind-the-scenes work. Think of it as the engine room. It handles:
- **Logging in** users and keeping them secure
- **Storing** digital credentials and their information
- **Checking** if a credential is genuine
- **Managing** organizations (banks, schools, government offices)
- **Auditing** everything for security

## How It's Built
- **Language:** Python (Django framework)
- **Database:** PostgreSQL
- **API Style:** REST — sends and receives JSON data
- **Security:** JWT tokens (like digital ID cards for login)

## Folder Structure

```
backend2/
├── manage.py                    # Main command to run the server
├── digital_wallet/              # Core settings
│   └── settings/
│       ├── base.py              # Common settings for everything
│       ├── api.py               # How the API works (JWT, CORS)
│       └── production.py        # Settings for live server
├── identity/                    # User accounts, registration, OTP
├── organizations/               # Organization management
├── credentials/                 # Creating and storing digital docs
├── verification/                # Checking if docs are genuine
├── dids/                        # Digital ID system
├── trust_registry/              # Who is trusted to issue/verify
├── audit/                       # Security logging
├── common/                      # Shared tools (encryption, keys)
└── tests/                       # Automatic tests
```

## Each Section Explained

### 1. `identity/` — User Accounts
**What it stores:** Users, their digital wallets, devices, OTP codes

**Available Endpoints:**
```
POST   /api/auth/login/                  → Sign in with email + password
POST   /api/auth/logout/                 → Sign out
POST   /api/auth/holder/register/        → Register as a citizen using OTP
POST   /api/auth/device/                 → Register your phone for secure access
GET    /api/auth/device/list/            → See all your registered devices
POST   /api/auth/mobile/challenge/       → Start secure mobile login
POST   /api/auth/mobile/verify/          → Complete secure mobile login
GET    /api/sync/                        → Sync data to your phone
POST   /api/nid/initiate/               → Start National ID (Fayda) verification
```

### 2. `organizations/` — Managing Organizations
**What it stores:** Organizations (banks, ministries, schools), their members, registration documents

**How Organizations Register:**
```
Step 1 → POST /api/organizations/register/account-creation/   Create account
Step 2 → POST /api/organizations/register/organization-details/ Add details
Step 3 → POST /api/organizations/register/use-case/           What will you use it for?
Step 4 → POST /api/organizations/register/authorization/      Confirm authorization
Step 5 → POST /api/organizations/register/upload-document/     Upload business license
Step 6 → POST /api/organizations/register/submit-application/ Submit for review
```

**How Admins Manage Organizations:**
```
GET    /admin/organizations/pending-list/    → See applications waiting for review
GET    /admin/organizations/approved-list/   → See approved organizations
POST   /admin/organizations/{id}/approve/    → Approve an organization
POST   /admin/organizations/{id}/reject/      → Reject with reason
POST   /admin/organizations/{id}/suspend/     → Suspend temporarily
POST   /admin/organizations/{id}/reactivate/  → Reactivate after suspension
GET    /admin/organizations/{id}/members/     → See members of an organization
POST   /admin/organizations/{id}/members/     → Add a new member
```

### 3. `credentials/` — Digital Documents
**What it stores:** Credential types, templates, issued documents, revocation records

**For Issuers (Creating Documents):**
```
POST   /issuer/templates/{id}/issue/           → Issue one document
POST   /issuer/templates/{id}/bulk-validate/   → Check many records at once
POST   /issuer/templates/{id}/bulk-issue/     → Issue many documents at once
GET    /issuer/templates/                      → See all templates
POST   /issuer/templates/                      → Create a new template
GET    /issuer/credentials/                    → See all issued documents
POST   /issuer/credentials/{id}/revoke/        → Cancel a document
```

**For Citizens (Mobile Users):**
```
GET    /holder/my-credentials/                 → See your documents
GET    /holder/my-credentials/{id}/            → View one document
GET    /holder/my-credentials/{id}/download/   → Download as PDF
GET    /holder/my-credentials/stats/           → See document statistics
POST   /holder/requests/                       → Request a new document
```

**For Sharing:**
```
GET    /share/{token}/                         → View a shared document
GET    /share/{token}/verify/                  → Check shared document is real
GET    /share/{token}/qr/                      → Get QR code for sharing
```

### 4. `verification/` — Checking Documents
**What it stores:** Verification requests, presentations, results, API keys

**Available Endpoints:**
```
POST   /api/verification/verify/{id}/          → Check if a document is real
GET    /api/verification/results/              → See verification history
POST   /api/verification/public/verify/        → Check without logging in
GET    /api/verification/holder/history/       → Citizen: see verification history
GET    /api/verification/analytics/summary/    → See verification statistics
```

### 5. `dids/` — Digital IDs (Keys)
**What it stores:** Digital identifiers (DIDs), their keys, and documents

This is like a national ID system but for computers. Each organization gets a unique digital ID.

### 6. `trust_registry/` — Trusted Organizations
**What it stores:** Which organizations are allowed to issue or verify credentials

### 7. `audit/` — Security Logs
**What it stores:** Every important action is logged for security

## How Data Flows

```
[Issuer Office] → Creates a digital document → [Server stores it]
[Citizen Phone] → Requests document → [Server sends it]
[Citizen Phone] → Shares document → [Verifier checks it]
[Verifier] → Verifies → [Server confirms it's real]
```

## Problems Fixed

1. ✅ **Duplicate paths** — Removed extra route that caused confusion
2. ✅ **Member management** — Fixed bug where IDs weren't matching
3. ✅ **Permission typo** — Fixed spelling mistake in code
4. ✅ **Duplicate verification code** — Merged two versions into one
5. ✅ **Member list loading** — Now uses dedicated endpoint (faster)

## Things Still to Do

- Merge two DID systems into one
- Connect organization records to proper DID system
- Delete old unused file