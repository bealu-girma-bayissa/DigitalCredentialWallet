# Frontend Module Guide — `frontend/`

## What This Module Does
The frontend is the website that different users see when they log in. Each type of user sees a different dashboard:

- **Admins** (Ministry officials) — See all organizations, approve or reject them
- **Issuers** (Banks, Schools, Government offices) — Create and issue digital documents
- **Verifiers** (Employers, Police, Other offices) — Check if documents are genuine
- **Citizens** (Web users) — View their digital documents

## How It's Built
- **Language:** TypeScript (React)
- **Build tool:** Vite (fast loading)
- **Styling:** Tailwind CSS
- **Data fetching:** TanStack Query (automatically refreshes data)

## Folder Structure

```
frontend/src/
├── main.tsx                        # App starting point
├── app/
│   └── App.tsx                     # Main routing (which page goes where)
├── core/
│   ├── api/baseClient.ts           # How the website talks to the server
│   └── auth/useAuth.ts             # Login/logout logic
├── modules/
│   ├── auth/                       # Login screens, registration
│   ├── admin/                      # Admin dashboard & tools
│   ├── issuer/                     # Issuer tools (templates, issuance)
│   └── verifier/                   # Verification tools
├── pages/
│   ├── admin/                      # Admin pages (dashboard, orgs, users)
│   ├── issuer/                     # Issuer pages (dashboard, templates)
│   ├── verifier/                   # Verifier pages (verify, history)
│   ├── VerifyPage.tsx              # Public QR scanner page
│   ├── PublicVerifyPage.tsx        # Public verification result page
│   └── auth/                       # Registration pages
└── shared/
    ├── components/                 # Shared buttons, cards, etc.
    └── layouts/                    # Page layouts for each role
```

## Who Can See What

| Website Address | Who Can See It | What's There |
|---|---|---|
| `/admin/*` | Ministry Admins | Dashboard, Organizations, Users, DIDs, Trust Registry, Audit Logs, Settings |
| `/issuer/*` | Issuer Staff | Dashboard, Credentials, Templates, Issue Documents, Requests, Settings |
| `/verifier/*` | Verifier Staff | Dashboard, Verify Credentials, History, Analytics, Settings |
| `/holder/*` | Citizens (Web) | Dashboard, Credentials, History, Settings |
| `/verify` | Anyone | Scan a QR code to check a document |
| `/verify/p/:id` | Anyone | See verification result |

## How Login Works

```
1. You visit the website — You see the home page
2. You click "Sign In" — A login window pops up
3. You enter email + password — Server checks your details
4. Server sends back a security token — Saved in your browser
5. Every request includes this token — You stay logged in
6. If token expires — You're automatically logged out
```

## How the Website Talks to the Server

The website uses a tool called **Axios** to communicate. Every request includes your security token automatically.

**If something goes wrong:**
- **401 (Unauthorized)** — Your session expired, please log in again
- **403 (Forbidden)** — You don't have permission to do this
- **500 (Server error)** — Something went wrong on our end

## For Each Type of User

### 1. Admin Users (Ministry Staff)

**What they can do:**
- See all organizations waiting for approval
- Approve or reject new organizations
- Add or remove members from organizations
- View all digital IDs (DIDs)
- Check the trust registry
- Review audit logs
- View reports and analytics

**Key pages:**
- **Dashboard** — Overview of platform statistics
- **Organizations** — Manage all registered organizations
- **Users** — Manage user accounts
- **DIDs** — View digital identifiers
- **Trust Registry** — See which organizations are trusted
- **Audit Logs** — Review all important actions

### 2. Issuer Users (Banks, Schools, Government Offices)

**What they can do:**
- Create credential templates (decide what info goes on a document)
- Issue documents to citizens (one at a time or in bulk using CSV)
- Revoke documents if needed
- View issued documents
- Manage their organization profile

**Key pages:**
- **Dashboard** — Overview of issued credentials
- **Credentials** — View all issued documents
- **Templates** — Create and manage document templates
- **Issue** — Issue new documents
- **Requests** — See what citizens are asking for

### 3. Verifier Users (Employers, Police, Other Offices)

**What they can do:**
- Scan QR codes from citizens' phones
- Enter document IDs manually
- See verification results (green = genuine, red = fake)
- View verification history
- See analytics and trends

**Key pages:**
- **Dashboard** — Overview of verifications
- **Verify** — Scan QR or enter ID to check
- **History** — Past verification results
- **Analytics** — Statistics about verifications

### 4. Public Users (Anyone)

**What they can do:**
- Scan a QR code using their phone camera
- Upload a QR code image
- Enter a document ID manually
- See verification result (who issued it, is it real?)

**Key pages:**
- `/verify` — Scanner page with camera, upload, and manual entry options
- `/verify/p/:id` — Result page showing:
  - **Status** — Green checkmark means genuine, Red X means fake
  - **Issuing Authority** — Which organization issued the document
  - **Verified Data** — Personal info, credential info, issuer info organized in sections
  - **Security Checks** — Each check shown as passed or failed

## Improvements Made

1. **Verification results now show clear labels** — "Full Name" instead of "full_name"
2. **Issuer info is prominent** — Blue card shows which organization issued the document
3. **Public verification page** — Now shows actual values, not just field names
4. **Print button** — You can print verification reports
5. **Member list loads faster** — Now uses a dedicated endpoint instead of loading full detail

## Technical Details

**Environment file (`.env`):**
```
VITE_API_URL=http://localhost:8000/api
```

**To run the website:**
```bash
cd frontend/
npm install            # Install all needed packages
npm run dev            # Start development server (port 5173)
npm run build          # Build for production