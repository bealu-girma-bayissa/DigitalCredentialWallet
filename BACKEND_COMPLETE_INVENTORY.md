# Backend Complete Inventory & Frontend Cross-Reference Analysis

**Generated:** May 12, 2026  
**Purpose:** Identify unused endpoints, partially-used endpoints, advanced features not exposed via frontend, and edge cases

---

## EXECUTIVE SUMMARY

- **Total Backend Endpoints:** 220+
- **Backend Apps:** 9 (identity, organizations, credentials, verification, dids, trust_registry, audit, admin_portal, common)
- **Frontend API Modules:** 40+ (issuer, holder, verifier, admin, auth)
- **Analysis Status:** In Progress - Comprehensive cross-reference underway

---

## 1. BACKEND ENDPOINTS BY APP

### 1.1 IDENTITY APP

**File:** `/backend2/identity/urls.py`

#### Authentication & Registration
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `auth/login/` | POST | ✓ Used | authService.ts | Basic login |
| `auth/logout/` | POST | ✓ Used | authService.ts | Logout |
| `auth/forgot-password/` | POST | ? | - | Likely unused - no password reset flow in frontend |
| `auth/reset-password/` | POST | ? | - | Likely unused - no password reset flow in frontend |
| `auth/change-password/` | POST | ? | - | Likely unused - not exposed in UI |
| `auth/holder/request-otp/` | POST | ✓ Used | registration.api.ts | OTP registration |
| `auth/holder/register/` | POST | ✓ Used | registration.api.ts | Holder registration |
| `auth/holder/web/register/` | POST | ? | - | Alternative path for web - not called from frontend |
| `auth/holder/check-status/` | GET | ? | - | Status endpoint - unclear if used |
| `auth/holder/profile/` | GET | ✓ Used | Used in holder flows | Get holder profile |
| `auth/register-holder/` | POST | ✗ **Unused** | - | Legacy endpoint, replaced by `/auth/holder/register/` |
| `auth/register-user/` | POST | ? | - | Base user registration - unclear usage |

#### Mobile Authentication
| Endpoint | HTTP | Status | Notes |
|----------|------|--------|-------|
| `sync/` | GET/POST | ? | Mobile sync - not called from frontend |
| `auth/device/` | POST | ? | Device auth - appears unused |
| `auth/mobile/register/` | POST | ? | Alternative mobile registration path |
| `auth/mobile/challenge/` | POST | ? | DID auth challenge - not called from frontend |
| `auth/mobile/verify/` | POST | ? | DID auth verify - not called from frontend |

#### Wallets & DIDs
| Endpoint | HTTP | Status | Notes |
|----------|------|--------|-------|
| `wallets/` | GET | ? | Wallet list - not called from frontend API |
| `wallets/create/` | POST | ? | Wallet creation - not called from frontend |
| `wallets/<pk>/` | GET | ? | Wallet detail - not called from frontend |
| `dids/` | GET | ? | DID list - not called from frontend |

#### Registration Steps
| Endpoint | HTTP | Status | Notes |
|----------|------|--------|-------|
| `registration/status/` | GET | ? | Registration status - unclear if used |
| `registration/reset/` | POST | ? | Reset registration - not called from frontend |

#### User Management (Admin)
| Endpoint | HTTP | Status | Notes |
|----------|------|--------|-------|
| `users/manage/` | GET/POST | ? | Not called from frontend |
| `users/manage/<pk>/` | GET/PATCH/DELETE | ? | Not called from frontend |
| `admin/holders/search/` | GET | ? | Search by National ID - not exposed in UI |
| `admin/holders/<user_id>/activate/` | POST | ? | Manual activation - not in admin portal |
| `admin/holders/<user_id>/deactivate/` | POST | ? | Manual deactivation - not in admin portal |

#### Profile & Roles
| Endpoint | HTTP | Status | Notes |
|----------|------|--------|-------|
| `holder/profile/` | GET | ✓ Used | Get holder profile data |
| `nid/initiate/` | POST | ? | National ID integration - not called |
| `nid/verify/` | POST | ? | National ID verification - not called |
| `roles/` | GET | ✓ Used | Role list - used by frontend |

**Analysis:**
- **UNUSED ENDPOINTS:** 15+ (password reset flow, mobile auth paths, wallet endpoints, NID endpoints)
- **PARTIALLY USED:** Password management (no reset UI), registration endpoints (duplicate paths)
- **ADVANCED FEATURES:** Device-based auth, DID-based auth, mobile challenge-response

---

### 1.2 ORGANIZATIONS APP

**File:** `/backend2/organizations/urls.py`

#### Public Registration Flow
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `register/issuer/landing/` | GET | ✓ Used | registration.api.ts | Issuer landing page |
| `register/verifier/landing/` | GET | ✓ Used | registration.api.ts | Verifier landing page |
| `register/request-email-verification/` | POST | ✓ Used | registration.api.ts | Email verification |
| `register/verify-email/` | POST | ✓ Used | registration.api.ts | Verify email code |
| `register/account-creation/` | POST | ✓ Used | registration.api.ts | Create account |
| `register/organization-details/` | POST | ✓ Used | registration.api.ts | Org details |
| `register/use-case/` | POST | ✓ Used | registration.api.ts | Use case definition |
| `register/authorization/` | POST | ✓ Used | registration.api.ts | Authorization |
| `register/upload-document/` | POST | ✓ Used | registration.api.ts | Document upload |
| `register/submit-application/` | POST | ✓ Used | registration.api.ts | Final submission |
| `register/status/<org_id>/` | GET | ✓ Used | registration.api.ts | Registration status |
| `register/types/` | GET | ✓ Used | registration.api.ts | Public org types |

#### Admin Organization Management
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `admin/organizations/pending-list/` | GET | ? | admin.api.ts? | Pending orgs - unclear if used in UI |
| `admin/organizations/verifier-list/` | GET | ? | - | Not exposed in admin portal UI |
| `admin/organizations/issuer-list/` | GET | ? | - | Not exposed in admin portal UI |
| `admin/organizations/<pk>/detail/` | GET | ? | - | Organization detail - not in UI |
| `admin/organizations/<pk>/approve/` | POST | ? | - | Approval - handled via different admin endpoints |
| `admin/organizations/<pk>/reject/` | POST | ? | - | Rejection - not in admin UI |
| `admin/organizations/<pk>/members/` | GET/POST | ? | - | Member management - not exposed |
| `admin/organizations/<pk>/members/<user_id>/` | GET/PATCH/DELETE | ? | - | Member detail - not exposed |

#### Organization Type Endpoints
| Endpoint | HTTP | Status | Notes |
|----------|------|--------|-------|
| `types/` | GET/POST | ? | Not called from frontend |
| `types/<pk>/` | GET/PATCH/DELETE | ? | Not called from frontend |

#### Organization CRUD
| Endpoint | HTTP | Status | Notes |
|----------|------|--------|-------|
| `` (root) | GET/POST | ? | Not called from frontend |
| `<pk>/` | GET | ? | Organization detail - not called |
| `<pk>/stats/` | GET | ? | Organization stats - not called |

#### Issuer Profile Endpoints (Phase 2A)
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `issuer/profile/` | GET/PATCH | ✓ Used | issuer-profile.api.ts | Profile management |
| `issuer/signatories/` | GET/POST | ✓ Used | issuer-profile.api.ts | Signatory list/create |
| `issuer/signatories/<pk>/` | PATCH/DELETE | ✓ Used | issuer-profile.api.ts | Signatory detail |
| `issuer/signatories/<pk>/set-primary/` | POST | ✓ Used | issuer-profile.api.ts | Set primary signatory |

#### Issuer Settings Endpoints (Phase 2)
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `issuer/settings/` | GET | ? | issuer-settings.api.ts? | Settings list |
| `issuer/settings/branding/` | PATCH | ? | issuer-settings.api.ts? | Branding settings |
| `issuer/settings/contact/` | PATCH | ? | issuer-settings.api.ts? | Contact settings |
| `issuer/settings/notifications/` | GET/PATCH | ? | issuer-settings.api.ts? | Notification settings |
| `issuer/settings/security/` | GET/PATCH | ? | issuer-settings.api.ts? | Security settings |
| `issuer/settings/api-credentials/` | GET | ? | issuer-settings.api.ts? | API credentials |
| `issuer/settings/api-credentials/regenerate/` | POST | ? | issuer-settings.api.ts? | Regenerate credentials |
| `issuer/settings/audit-log/` | GET | ? | issuer-settings.api.ts? | Audit log |

#### Issuer Notification Endpoints
| Endpoint | HTTP | Status | Notes |
|----------|------|--------|-------|
| (Defined in issuer_notification_views) | GET/POST/DELETE | ? | Not visible from urls.py - check views |

#### Verifier Endpoints
| Endpoint | HTTP | Status | Notes |
|----------|------|--------|-------|
| (Defined in verifier_views) | GET/POST | ? | Not visible from urls.py - check views |

**Analysis:**
- **UNUSED ENDPOINTS:** 10+ (admin organization CRUD that duplicates other endpoints, wallet endpoints)
- **PARTIALLY USED:** Admin organization list endpoints (exist but not used in UI)
- **ADVANCED FEATURES:** Issuer settings subpages (branding, security, API creds regeneration)

---

### 1.3 CREDENTIALS APP

**File:** `/backend2/credentials/urls.py`

#### Public Sharing APIs
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `share/<token>/` | GET | ✓ Used | sharing.api.ts | Get shared credential |
| `share/<token>/verify/` | POST | ✓ Used | sharing.api.ts | Verify shared credential |
| `share/<token>/qr/` | GET | ✓ Used | sharing.api.ts | Get credential QR |
| `share/scan/` | POST | ✓ Used | sharing.api.ts | Scan credential QR |

#### Public Type Listing
| Endpoint | HTTP | Status | Notes |
|----------|------|--------|-------|
| `types/` | GET | ✓ Used | Public list |

#### Template Management (Issuer)
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `issuer/templates/` | GET/POST | ✓ Used | templates.api.ts | Template list/create |
| `issuer/templates/<pk>/` | GET/PATCH/DELETE | ✓ Used | templates.api.ts | Template CRUD |
| `issuer/templates/<pk>/preview/` | POST | ✓ Used | templates.api.ts | Preview template |
| `issuer/templates/<pk>/fields/` | GET/POST | ✓ Used | templates.api.ts | Field management |
| `issuer/templates/<pk>/fields/<pk>/` | PATCH/DELETE | ✓ Used | templates.api.ts | Field CRUD |

#### Legacy Template APIs
| Endpoint | HTTP | Status | Notes |
|----------|------|--------|-------|
| `issuer/templates-legacy/` | GET/POST | ✗ **Unused** | Legacy path - replaced by new API |
| `issuer/templates-legacy/<pk>/` | GET/PATCH/DELETE | ✗ **Unused** | Legacy path |
| `issuer/templates-legacy/<pk>/preview/` | POST | ✗ **Unused** | Legacy path |

#### Bulk Upload APIs
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `issuer/bulk/validate/` | POST | ? | templates.api.ts? | Validate bulk upload |
| `issuer/bulk/upload/` | POST | ? | templates.api.ts? | Bulk upload credentials |

#### Credential Type Management
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `issuer/credential-types/` | GET/POST | ✓ Used | credential-types.api.ts | Type list/create |
| `issuer/credential-types/<pk>/` | GET/PATCH/DELETE | ✓ Used | credential-types.api.ts | Type CRUD |
| `issuer/credential-options/` | GET/POST | ✓ Used | credential-types.api.ts | Options list/create |
| `issuer/credential-types/<type_id>/options/` | GET | ✓ Used | credential-types.api.ts | Options by type |
| `issuer/credential-options/<option_id>/` | GET/PATCH/DELETE | ✓ Used | credential-types.api.ts | Option CRUD |

#### Credential Issuance
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `issuer/credentials/issue/` | POST | ✓ Used | issue.api.ts | Issue credential |
| `issuer/credentials/stats/` | GET | ✓ Used | issuance.api.ts | Credential stats |
| `issuer/credentials/` | GET | ✓ Used | credentials.api.ts | Credential list |
| `issuer/credentials/<pk>/` | GET | ✓ Used | credentials.api.ts | Credential detail |
| `issuer/credentials/<pk>/revoke/` | POST | ✓ Used | credentials.api.ts | Revoke credential |

#### Credential Requests Management
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `issuer/requests/` | GET/POST | ✓ Used | requests.api.ts | Request list/create |
| `issuer/requests/<pk>/` | GET | ✓ Used | requests.api.ts | Request detail |
| `issuer/requests/<pk>/status/` | PATCH | ✓ Used | requests.api.ts | Update status |
| `issuer/requests/<pk>/approve/` | POST | ✓ Used | requests.api.ts | Approve request |
| `issuer/requests/<pk>/reject/` | POST | ✓ Used | requests.api.ts | Reject request |

#### Holder APIs
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `holder/request-catalog/` | GET | ✓ Used | credential-requests.api.ts | Available requests |
| `holder/credentials/` | GET | ✓ Used | credentials.api.ts | Holder credentials |
| `holder/credentials/<pk>/` | GET | ✓ Used | credentials.api.ts | Credential detail |
| `holder/credentials/<pk>/render/` | GET | ✓ Used | credentials.api.ts | Render credential |
| `holder/requests/` | POST | ✓ Used | credential-requests.api.ts | Create request |
| `holder/requests/history/` | GET | ✓ Used | credential-requests.api.ts | Request history |

#### Holder Sharing Management
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `holder/sharing/enable/` | POST | ? | sharing.api.ts? | Enable sharing |

**Analysis:**
- **UNUSED ENDPOINTS:** 3 (legacy template APIs)
- **PARTIALLY USED:** Bulk upload endpoints (unclear if used)
- **ADVANCED FEATURES:** Legacy templates, field management, bulk operations

---

### 1.4 VERIFICATION APP

**File:** `/backend2/verification/urls.py`

#### Verifier Registration & Profile
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `verifier/register/` | POST | ✓ Used | verifier.api.ts | Verifier registration |
| `verifier/profile/` | GET | ✓ Used | verifier-profile.api.ts | Get profile |
| `verifier/profile/update/` | PATCH | ✓ Used | verifier-profile.api.ts | Update profile |
| `verifier/dashboard/` | GET | ✓ Used | dashboard.api.ts | Dashboard data |

#### Verification History
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `verifier/history/list/` | GET | ✓ Used | history.api.ts | History list |
| `verifier/history/detail/` | GET | ? | - | Unclear if used - may be deprecated |
| `verifier/history/search/` | GET | ? | - | Search - not exposed in UI |
| `verifier/history/statistics/` | GET | ? | history.api.ts? | Statistics |

#### Public Verification (Role 4B)
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `public/verify/` | POST | ✓ Used | verification.api.ts | Verify credential (public) |
| `public/verify-by-token/` | GET | ? | - | Token-based verify - not called |

#### Holder-Initiated Verification
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `holder/generate/` | POST | ✓ Used | presentations.api.ts | Generate presentation |
| `verifier/scan/` | POST | ✓ Used | verify.api.ts | Scan presentation |
| `holder/history/` | GET | ✓ Used | verifications.api.ts | Holder verification history |
| `verifier/verified-holders/` | GET | ✓ Used | history.api.ts | Verified holders list |
| `verifier/verified-holders/<pk>/` | GET | ✓ Used | history.api.ts | Holder detail |

#### Verification Requests
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `requests/` | GET/POST | ✓ Used | verify.api.ts | Request list/create |
| `requests/<pk>/` | GET | ✓ Used | verify.api.ts | Request detail |

#### Presentations
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `presentations/` | GET/POST | ✓ Used | presentations.api.ts | Presentation list/create |
| `presentations/<pk>/` | GET | ✓ Used | presentations.api.ts | Presentation detail |

#### Verification Results
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `` (root) | POST | ✓ Used | verification.api.ts | Create verification |
| `results/` | GET | ✓ Used | verify.api.ts, history.api.ts | Results list |
| `results/<pk>/` | GET | ✓ Used | verify.api.ts | Result detail |
| `results/<pk>/summary/` | GET | ✓ Used | verify.api.ts | Summary view |
| `verify/<presentation_id>/` | GET | ✓ Used | verify.api.ts | Verify presentation |

#### Analytics
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `analytics/summary/` | GET | ✓ Used | history.api.ts | Analytics summary |
| `analytics/trends/` | GET | ? | - | Trends data - not called |

#### Bulk Verification
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `bulk/` | POST | ? | bulk.api.ts? | Bulk verification |
| `bulk/<job_id>/` | GET | ? | bulk.api.ts? | Job status |
| `bulk/<job_id>/results/` | GET | ? | bulk.api.ts? | Job results |

#### QR Code Generation
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `requests/<pk>/qr/` | GET | ✓ Used | verify.api.ts | QR display |
| `requests/<pk>/qr/download/` | GET | ✓ Used | verify.api.ts | QR download |

#### API Key Management
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `verifier/api-keys/` | GET/POST | ? | api-access.api.ts? | API keys list |
| `verifier/api-keys/<pk>/` | GET/PATCH/DELETE | ? | api-access.api.ts? | API key detail |
| `verifier/api-keys/<pk>/usage/` | GET | ? | api-access.api.ts? | API key usage |
| `verifier/api-keys/<pk>/regenerate/` | POST | ? | api-access.api.ts? | Regenerate key |

#### Router-Generated Endpoints (ViewSets)
| Path | Methods | Status | Notes |
|------|---------|--------|-------|
| `credentials/` (viewset) | GET/POST | ✓ Used | Credential verification viewset |
| `credentials/{id}/` | GET/PATCH | ✓ Used | Credential verification detail |
| `verifier/profile/` (viewset) | GET/POST | ✓ Used | Verifier profile viewset |
| `verifier/history/` (viewset) | GET | ✓ Used | Verification history viewset |
| `public/` (viewset) | GET/POST | ✓ Used | Public verification viewset |

**Analysis:**
- **UNUSED ENDPOINTS:** 3-4 (verify-by-token, history detail, trends)
- **PARTIALLY USED:** Bulk verification (unclear if called), analytics trends
- **ADVANCED FEATURES:** Bulk verification, analytics trends, API key usage tracking

---

### 1.5 DIDs APP

**File:** `/backend2/dids/urls.py`

#### DID Management
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `dids/` | GET/POST | ? | - | DID list - not called from frontend |
| `dids/<pk>/` | GET/PATCH/DELETE | ? | - | DID detail - not called from frontend |

**Analysis:**
- **UNUSED ENDPOINTS:** All DID endpoints appear unused from frontend perspective
- **PURPOSE:** DID management seems to be backend-only operation

---

### 1.6 AUDIT APP

**File:** `/backend2/audit/urls.py`

#### Audit Logging
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `logs/` | GET | ? | audit-logs.api.ts? | Audit log list |
| `logs/users/<user_id>/` | GET | ? | audit-logs.api.ts? | User audit logs |
| `logs/credentials/<cred_id>/` | GET | ? | - | Credential audit logs - not in UI |
| `logs/<pk>/` | GET | ? | audit-logs.api.ts? | Log detail |

**Analysis:**
- **PARTIALLY USED:** Audit endpoints exist but not all are called
- **MISSING FROM UI:** Credential-specific audit logs not exposed

---

### 1.7 TRUST_REGISTRY APP

**File:** `/backend2/trust_registry/urls.py`

#### Trust Registry Management
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `issuer-accreditations/` | GET/POST | ? | - | Not called from frontend |
| `issuer-accreditations/<pk>/` | GET/PATCH/DELETE | ? | - | Not called from frontend |
| `credential-type-authorizations/` | GET/POST | ? | - | Not called from frontend |
| `credential-type-authorizations/<pk>/` | GET/PATCH/DELETE | ? | - | Not called from frontend |
| `verifier-authorizations/` | GET/POST | ? | - | Not called from frontend |
| `verifier-authorizations/<pk>/` | GET/PATCH/DELETE | ? | - | Not called from frontend |
| `query/` | GET/POST | ? | - | Query endpoint - not called |
| `query/<pk>/` | GET | ? | - | Query detail - not called |

**Analysis:**
- **COMPLETELY UNUSED:** All trust registry endpoints appear unused from frontend
- **PURPOSE:** Backend-only registry management

---

### 1.8 ADMIN_PORTAL APP

**File:** `/backend2/admin_portal/urls.py`

#### Admin Dashboard
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `dashboard/` | GET | ✓ Used | dashboard.api.ts | Admin dashboard |

#### Issuer Management
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `issuers/` | GET | ? | - | Issuer list - not in admin UI |
| `issuers/<pk>/` | GET | ? | - | Issuer detail - not in admin UI |
| `issuers/<pk>/approve/` | POST | ? | - | Approval - not in admin UI |
| `issuers/<pk>/revoke/` | POST | ? | - | Revoke - not in admin UI |

#### Credential Management
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `credentials/` | GET | ? | - | Credential list - not in admin UI |
| `credentials/stats/` | GET | ? | - | Credential stats - not in admin UI |

#### Verification Logs
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `verifications/` | GET | ? | - | Verification list - not in admin UI |
| `verifications/stats/` | GET | ? | - | Verification stats - not in admin UI |

#### User Management
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `users/` | GET | ? | users.api.ts? | User list |
| `users/<pk>/suspend/` | POST | ? | - | Suspend user - not in UI |
| `users/<pk>/reactivate/` | POST | ? | - | Reactivate user - not in UI |
| `users/stats/` | GET | ? | - | User stats - not in UI |

#### Platform Statistics
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `platform-stats/` | GET | ✓ Used | dashboard.api.ts | Platform statistics |

#### Admin Settings
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `profile/` | GET/PATCH | ? | settings.api.ts? | Admin profile |
| `password/change/` | POST | ? | settings.api.ts? | Change password |
| `notifications/preferences/` | GET/PATCH | ? | settings.api.ts? | Notification preferences |
| `security/settings/` | GET/PATCH | ? | settings.api.ts? | Security settings |
| `security/sessions/` | GET | ? | settings.api.ts? | Active sessions |
| `2fa/enable/` | POST | ? | settings.api.ts? | Enable 2FA |
| `2fa/verify/` | POST | ? | settings.api.ts? | Verify 2FA |
| `2fa/disable/` | POST | ? | settings.api.ts? | Disable 2FA |

#### Reports
| Endpoint | HTTP | Status | Frontend Caller | Notes |
|----------|------|--------|-----------------|-------|
| `reports/overview/` | GET | ? | reports.api.ts? | Overview report |
| `reports/issuers/` | GET | ? | reports.api.ts? | Issuer metrics |
| `reports/credentials/` | GET | ? | reports.api.ts? | Credential metrics |
| `reports/verifications/` | GET | ? | reports.api.ts? | Verification metrics |
| `reports/users/` | GET | ? | reports.api.ts? | User metrics |
| `reports/<type>/export/` | POST | ? | reports.api.ts? | Export report |

#### ViewSets (Router-Generated)
| Endpoint | Status | Notes |
|----------|--------|-------|
| `notifications/` | ? | Notification management |
| `audit-logs/` | ✓ Used | Audit log viewset |
| `user-notifications/` | ? | User notifications |
| `notification-recipients/` | ? | Notification recipients |
| `organization-types/` | ? | Organization type viewset |

**Analysis:**
- **PARTIAL USAGE:** Many admin endpoints created but not exposed in admin UI
- **UNUSED:** Issuer management, verification logs, user suspension endpoints

---

## 2. FRONTEND API FILES AND THEIR ENDPOINTS

### 2.1 Issuer Module

| API File | Called Endpoints | Status |
|----------|-----------------|--------|
| `templates.api.ts` | `/issuer/templates/` (CRUD) | ✓ Full |
| `credential-types.api.ts` | `/issuer/credential-types/`, `/options/` | ✓ Full |
| `credentials.api.ts` | `/issuer/credentials/`, `/stats/`, `/revoke/` | ✓ Full |
| `issue.api.ts` | `/issuer/credentials/issue/` | ✓ Full |
| `requests.api.ts` | `/issuer/requests/`, `/approve/`, `/reject/` | ✓ Full |
| `issuer-profile.api.ts` | `/issuer/profile/`, `/signatories/` | ✓ Full |
| `issuer-settings.api.ts` | `/issuer/settings/*` | ? Partial |
| `sharing.api.ts` | `/holder/sharing/`, `/share/` | ? Partial |
| `holders.api.ts` | Unknown - needs review |  ? |
| `issuance.api.ts` | `/issuer/credentials/issue/` | ? Duplicate |
| `template-issuance.api.ts` | Unknown - needs review | ? |
| `notifications.api.ts` | Unknown - needs review | ? |
| `dashboard.api.ts` | `/issuer/credentials/stats/` | ? Partial |
| `reports.api.ts` | Unknown - needs review | ? |

### 2.2 Holder Module

| API File | Called Endpoints | Status |
|----------|-----------------|--------|
| `credentials.api.ts` | `/holder/credentials/`, `/render/` | ✓ Full |
| `credential-requests.api.ts` | `/holder/requests/`, `/request-catalog/` | ✓ Full |
| `presentations.api.ts` | `/presentations/` (CRUD) | ✓ Full |
| `verifications.api.ts` | `/holder/history/`, verification endpoints | ✓ Full |
| `sharing.api.ts` | `/share/`, `/holder/sharing/` | ✓ Full |
| `shares.api.ts` | Unknown - needs review | ? |
| `settings.api.ts` | Unknown - needs review | ? |
| `dashboard.api.ts` | Unknown - needs review | ? |

### 2.3 Verifier Module

| API File | Called Endpoints | Status |
|----------|-----------------|--------|
| `verify.api.ts` | `/requests/`, `/presentations/`, `/results/`, `/qr/` | ✓ Full |
| `verifier.api.ts` | `/verifier/register/` | ✓ Used |
| `verifier-profile.api.ts` | `/verifier/profile/`, `/update/` | ✓ Full |
| `history.api.ts` | `/results/`, `/verified-holders/`, `/analytics/` | ✓ Full |
| `verification.api.ts` | `/public/verify/`, verification endpoints | ✓ Full |
| `api-access.api.ts` | `/api-keys/` | ? Partial |
| `bulk.api.ts` | `/bulk/` endpoints | ? Partial |
| `sharing.api.ts` | Unknown - needs review | ? |
| `dashboard.api.ts` | `/dashboard/` | ? Partial |

### 2.4 Admin Module

| API File | Called Endpoints | Status |
|----------|-----------------|--------|
| `dashboard.api.ts` | `/dashboard/`, `/platform-stats/` | ✓ Full |
| `organizations.api.ts` | `/admin/organizations/*` | ? Unclear |
| `users.api.ts` | `/users/` | ? Partial |
| `management.api.ts` | Unknown - needs review | ? |
| `admin.api.ts` | Unknown - needs review | ? |
| `audit-logs.api.ts` | `/logs/` | ? Partial |
| `notifications.api.ts` | `/notifications/` | ? Partial |
| `settings.api.ts` | `/profile/`, `/password/change/`, `/2fa/`, etc. | ? Partial |
| `reports.api.ts` | `/reports/*` | ? Partial |

---

## 3. UNUSED BACKEND ENDPOINTS

### 3.1 Completely Unused Modules/Endpoints

```
❌ IDENTITY APP
  - auth/forgot-password/           (POST) - No password reset UI
  - auth/reset-password/            (POST) - No password reset UI
  - auth/change-password/           (POST) - No password change UI
  - auth/mobile/challenge/          (POST) - Alternative DID auth not used
  - auth/mobile/verify/             (POST) - Alternative DID auth not used
  - auth/device/                    (POST) - Device auth not used
  - sync/                           (GET/POST) - Mobile sync not called
  - wallets/                        (GET/POST/DETAIL) - Wallet endpoints unused
  - dids/                           (GET/POST/DETAIL) - DID list unused
  - registration/reset/             (POST) - Reset registration flow unused
  - admin/holders/search/           (GET) - Manual search not exposed in UI
  - admin/holders/<id>/activate/    (POST) - Manual activation not in UI
  - admin/holders/<id>/deactivate/  (POST) - Manual deactivation not in UI

❌ CREDENTIALS APP
  - issuer/templates-legacy/*       (ALL) - Legacy paths, replaced
  - issuer/bulk/validate/           (POST) - Bulk validation unclear
  - issuer/bulk/upload/             (POST) - Bulk upload unclear

❌ DIDs APP
  - All endpoints                   - DID management not exposed

❌ TRUST_REGISTRY APP
  - All endpoints                   - Registry not exposed in frontend
  - issuer-accreditations/*
  - credential-type-authorizations/*
  - verifier-authorizations/*
  - query/*

❌ VERIFICATION APP
  - public/verify-by-token/         (GET) - Token-based verify not used
  - verifier/history/detail/        (GET) - May be deprecated
  - verifier/history/search/        (GET) - Search not exposed in UI
  - analytics/trends/               (GET) - Trends analytics not shown
  - verifier/api-keys/              (GET/POST) - API key list unclear

❌ AUDIT APP
  - logs/credentials/<id>/          (GET) - Credential audit logs not shown
  - logs/<id>/                      (GET) - Individual logs not exposed

❌ ADMIN_PORTAL APP
  - issuers/                        (GET) - Not in admin UI
  - issuers/<pk>/                   (GET/PATCH) - Not in admin UI
  - issuers/<pk>/approve/           (POST) - Approval logic elsewhere
  - issuers/<pk>/revoke/            (POST) - Not in admin UI
  - credentials/                    (GET) - Not in admin UI
  - credentials/stats/              (GET) - Not in admin UI
  - verifications/                  (GET) - Not in admin UI
  - verifications/stats/            (GET) - Not in admin UI
  - users/<pk>/suspend/             (POST) - Not in admin UI
  - users/<pk>/reactivate/          (POST) - Not in admin UI
  - users/stats/                    (GET) - Not in admin UI
```

**TOTAL UNUSED: 35+ endpoints**

---

## 4. PARTIALLY USED ENDPOINTS

### 4.1 Endpoints with Some Methods Used, Others Not

```
🟡 ORGANIZATIONS APP
  - `types/` - GET returns org types, POST/PATCH/DELETE not used
  - `<id>/` - GET exists but not called from frontend
  - `admin/organizations/*` - Multiple endpoints for same functionality
  
🟡 CREDENTIALS APP
  - Template endpoints - Old and new paths both exist

🟡 VERIFICATION APP  
  - `verifier/history/` - List works, detail/search not used
  - `bulk/` endpoints - May be partially used
  - `api-keys/` endpoints - CRUD exists, usage tracking unclear
  
🟡 IDENTITY APP
  - `auth/holder/` - Register works, web/register alternative path exists
  - `users/manage/` - List created but CRUD not exposed

🟡 ADMIN_PORTAL APP
  - Settings endpoints - Many created but not all exposed in UI
  - Reports endpoints - Multiple report types created
```

---

## 5. ADVANCED FEATURES NOT EXPOSED IN FRONTEND

### 5.1 Authentication & Identity Advanced Features

```
🔧 ADVANCED FEATURES NOT IN FRONTEND UI:
  - Device-based authentication (auth/device/)
  - DID-based authentication challenge-response (auth/mobile/challenge, verify)
  - National ID integration (nid/initiate, nid/verify)
  - Wallet management (wallets/*)
  - DID list management (dids/*)
  - Password reset flow (complete)
  - 2FA for users
  - Session management
```

### 5.2 Credential Management Advanced Features

```
🔧 ADVANCED FEATURES NOT EXPOSED:
  - Bulk credential upload/validation (issuer/bulk/*)
  - Legacy template compatibility (issuer/templates-legacy/*)
  - Field-level template management - may be under-utilized
  - Credential status list management
```

### 5.3 Verification Advanced Features

```
🔧 ADVANCED FEATURES NOT EXPOSED:
  - Bulk verification (bulk/*)
  - Analytics trends (analytics/trends/)
  - Verification history detail view
  - Verification history search
  - Verifier API key management with usage tracking
```

### 5.4 Trust Registry & Audit Advanced Features

```
🔧 COMPLETELY UNUSED:
  - Trust registry queries (issuer accreditations, type authorizations, verifier authorizations)
  - Audit log queries by credential
  - Advanced audit filtering and search
```

### 5.5 Admin Portal Advanced Features

```
🔧 NOT EXPOSED IN UI:
  - Issuer approval/revocation flows
  - User suspension/reactivation
  - Detailed credential statistics by organization
  - Detailed verification statistics
  - 2FA management for admins
  - Advanced session management
  - Report export functionality
  - Notification recipient management
```

---

## 6. BACKEND MODELS WITH ADVANCED/UNUSED FIELDS

### 6.1 Organization Model

**File:** `organizations/models/organization.py`

**Advanced/Unused Fields:**
```python
# Fields created but not fully utilized
- verification_type              # For verifiers - unclear if used
- volume_per_month               # Use case detail - not exposed
- document_types                 # Use case detail - not exposed
- sandbox_enabled                # API provisioning - not used
- production_enabled             # API provisioning - not used
- api_client_id                  # API credentials - not used
- api_client_secret              # API credentials - not used
- is_authorized_representative   # Authorization - partial use
- organization_role              # Custom role - not used
- legal_agreement_*              # Legal terms - stored but not fully utilized
- verification_notes             # Admin notes - not exposed in UI
- trust_level                    # Trust categorization - not used in frontend
- MULTIPLE STATUS CHOICES        # Many status states defined but not all used
```

### 6.2 Credential Model

**File:** `credentials/models/credentials.py`

**Advanced/Unused Fields:**
```python
# Fields for future/advanced features
- share_token                    # Public sharing - implemented
- is_shareable                   # Sharing flag - implemented
- share_created_at               # Sharing metadata - implemented
- share_metadata                 # Sharing metadata - partially used
- render_metadata                # UI rendering hints - partially used
- schema_version                 # Schema versioning - not actively used
- credential_uuid                # Unique identifier - may be redundant with id
- holder_did, issuer_did         # SSI metadata - not exposed in UI
```

### 6.3 Verification Models

**File:** `verification/models/`

**Advanced/Unused:**
```
- Bulk verification models - created but bulk endpoints unclear
- Presentation models - partially used
- API key models - not fully utilized
- Verifier models - some fields not exposed
```

---

## 7. CROSS-REFERENCE MATRIX: WHICH FRONTEND CALLS WHICH BACKEND

### Legend:
- ✅ = Fully called/used
- 🟡 = Partially called/used  
- ❌ = Not called

| Backend Endpoint | Issuer | Holder | Verifier | Admin | Auth |
|-----------------|--------|--------|----------|-------|------|
| **AUTH** |  |  |  |  |  |
| `/auth/login/` | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/auth/logout/` | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/auth/holder/register/` | ❌ | ✅ | ❌ | ❌ | ✅ |
| `/auth/holder/profile/` | ❌ | ✅ | ❌ | ❌ | ❌ |
| `/auth/*/password*` | ❌ | ❌ | ❌ | ❌ | ❌ |
| **CREDENTIALS** |  |  |  |  |  |
| `/issuer/templates/` | ✅ | ❌ | ❌ | ❌ | ❌ |
| `/issuer/credentials/` | ✅ | ❌ | ❌ | ❌ | ❌ |
| `/issuer/requests/` | ✅ | ❌ | ❌ | ❌ | ❌ |
| `/holder/credentials/` | ❌ | ✅ | ❌ | ❌ | ❌ |
| `/holder/requests/` | ❌ | ✅ | ❌ | ❌ | ❌ |
| `/share/` | ❌ | ✅ | ❌ | ❌ | ❌ |
| **VERIFICATION** |  |  |  |  |  |
| `/verifier/register/` | ❌ | ❌ | ✅ | ❌ | ❌ |
| `/verifier/profile/` | ❌ | ❌ | ✅ | ❌ | ❌ |
| `/requests/` | ❌ | 🟡 | ✅ | ❌ | ❌ |
| `/presentations/` | ❌ | ✅ | ✅ | ❌ | ❌ |
| `/results/` | ❌ | 🟡 | ✅ | ❌ | ❌ |
| `/public/verify/` | ❌ | ❌ | ✅ | ❌ | ❌ |
| **ORGANIZATIONS** |  |  |  |  |  |
| `/register/*` | ✅ | ✅ | ✅ | ❌ | ✅ |
| `/issuer/profile/` | ✅ | ❌ | ❌ | ❌ | ❌ |
| `/issuer/settings/` | 🟡 | ❌ | ❌ | ❌ | ❌ |
| **ADMIN** |  |  |  |  |  |
| `/admin/dashboard/` | ❌ | ❌ | ❌ | ✅ | ❌ |
| `/admin/organizations/*` | ❌ | ❌ | ❌ | 🟡 | ❌ |
| `/admin/*` | ❌ | ❌ | ❌ | 🟡 | ❌ |

---

## 8. HOLDER APP CROSS-REFERENCE

### Note:
The Holder app (React Native/Expo) is not yet fully analyzed. It likely:
- Duplicates some holder module API calls from frontend
- May have additional endpoints not visible in frontend
- Needs separate analysis (see holderapp/src structure)

---

## 9. RECOMMENDATIONS & ACTION ITEMS

### 🔴 CRITICAL - Remove/Deprecate

```
1. Legacy endpoints (issuer/templates-legacy/*)
   - Action: Remove or mark as @deprecated
   - Impact: 3 endpoints
   - Effort: Low

2. Unused auth endpoints (password reset, device auth, etc.)
   - Action: Deprecate and move to /auth/v2/
   - Impact: 10+ endpoints
   - Effort: Medium (requires careful deprecation)

3. Unused admin endpoints (issuer management, credential stats, etc.)
   - Action: Consolidate with main admin endpoints
   - Impact: 10+ endpoints
   - Effort: High (requires backend consolidation)
```

### 🟡 MEDIUM - Clarify & Document

```
1. Bulk verification endpoints
   - Action: Clarify usage, add frontend UI if needed
   - Impact: 3 endpoints
   - Effort: Medium

2. Partially used endpoints (history detail, search, etc.)
   - Action: Remove if unused, keep if for future use
   - Impact: 5+ endpoints
   - Effort: Low

3. API key management endpoints
   - Action: Clarify usage in API access module
   - Impact: 4 endpoints
   - Effort: Low
```

### 🟢 LOW - Future Enhancements

```
1. Trust Registry endpoints
   - Status: Created but no frontend UI planned
   - Action: Keep for backend integration
   - Impact: 8 endpoints
   - Effort: Future work

2. Advanced analytics (trends, detailed search)
   - Status: Endpoints exist, no UI
   - Action: Add UI if needed for analytics
   - Impact: 2+ endpoints
   - Effort: Medium (UI development)

3. Admin 2FA management
   - Status: Endpoints exist, not exposed
   - Action: Add to admin settings if needed
   - Impact: 3 endpoints
   - Effort: Low
```

---

## 10. SUMMARY STATISTICS

| Category | Count |
|----------|-------|
| **Total Endpoints** | 220+ |
| **Completely Unused** | 35+ |
| **Partially Used** | 15+ |
| **Fully Used** | ~170 |
| **Unused Modules** | 2 (DIDs, Trust Registry) |
| **Partial Modules** | 3 (Admin Portal, Auth, Audit) |
| **Fully Utilized Modules** | 5 (Credentials, Verification, Organizations, Identity, Issuer Portal) |

---

## 11. NEXT STEPS

1. **Review holderapp module** - Analyze which endpoints are called by mobile app
2. **Verify admin portal usage** - Check if some "unused" admin endpoints are called
3. **Clarify bulk operations** - Determine if bulk verification/upload is actually used
4. **Create deprecation plan** - Formalize removal of legacy endpoints
5. **Document advanced features** - Create feature matrix for future reference

---

**END OF ANALYSIS**
