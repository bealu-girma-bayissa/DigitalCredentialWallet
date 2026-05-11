# Backend Flows Analysis - Django Digital Credential Wallet

**Generated:** May 11, 2026  
**Scope:** Complete analysis of backend API flows, services, models, and authentication patterns

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [URL Routes & API Endpoints](#url-routes--api-endpoints)
3. [Authentication & Permissions](#authentication--permissions)
4. [Core Flows by Module](#core-flows-by-module)
5. [Database Models & Relationships](#database-models--relationships)
6. [Service Layer Patterns](#service-layer-patterns)
7. [Transaction Boundaries & Atomicity](#transaction-boundaries--atomicity)
8. [Error Handling Patterns](#error-handling-patterns)
9. [Middleware & Decorators](#middleware--decorators)
10. [Detailed Endpoint Specifications](#detailed-endpoint-specifications)

---

## Architecture Overview

### Framework & Dependencies
- **Framework:** Django REST Framework (DRF)
- **Authentication:** JWT (Simple JWT)
- **API Documentation:** drf-spectacular (OpenAPI/Swagger)
- **CORS:** corsheaders
- **Custom Auth User:** `identity.User` (UUID primary key)

### Settings Structure
- **Base Settings:** `backend2/digital_wallet/settings/base.py`
- **API Settings:** `backend2/digital_wallet/settings/api.py`
- **Extra Settings:** `backend2/digital_wallet/settings/extra.py`

### Installed Apps
```
django.contrib (auth, contenttypes, sessions, messages, admin)
rest_framework
rest_framework_simplejwt
drf_spectacular
corsheaders
identity
organizations
common
dids
credentials
verification
audit
trust_registry
admin_portal
```

---

## URL Routes & API Endpoints

### Root URL Configuration
**File:** [backend2/digital_wallet/urls.py](backend2/digital_wallet/urls.py)

```
Base routes:
├── admin/                          — Django admin
├── api/token/refresh/              — JWT token refresh
├── api/                            — Identity routes
├── api/organizations/              — Organization routes
├── api/dids/                       — DID routes
├── api/                            — Credentials routes (overlapped with identity)
├── api/verification/               — Verification routes
├── api/trust-registry/             — Trust registry routes
├── api/audit-logs/                 — Audit routes
├── api/admin/                      — Admin portal routes
├── api/schema/                     — OpenAPI schema
├── api/docs/                       — Swagger UI
├── api/redoc/                      — ReDoc UI
```

### 1. IDENTITY & AUTH ROUTES
**File:** [backend2/identity/urls.py](backend2/identity/urls.py)

#### Authentication Endpoints
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| POST | `auth/login/` | login | None | User login, returns JWT tokens |
| POST | `auth/logout/` | logout | Authenticated | Invalidate tokens |
| POST | `auth/forgot-password/` | forgot-password | None | Initiate password reset |
| POST | `auth/reset-password/` | reset-password | None | Reset password with token |
| POST | `auth/change-password/` | change-password | Authenticated | Change own password |

#### Holder Registration (National ID + OTP, NO Email/Password)
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| POST | `auth/holder/request-otp/` | holder-request-otp | None | Request OTP via NID |
| POST | `auth/holder/register/` | holder-register | None | Register holder with NID + OTP |
| POST | `auth/holder/web/register/` | holder-web-register | None | Web-based holder registration |
| GET | `auth/holder/check-status/` | holder-check-status | None | Check registration status |
| GET | `auth/holder/profile/` | holder-profile | Holder | Get holder profile |

#### Mobile & DID-Based Auth
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| POST | `auth/mobile/register/` | mobile-register-holder | None | Mobile app holder registration |
| POST | `auth/mobile/challenge/` | did-auth-challenge | None | DID authentication challenge |
| POST | `auth/mobile/verify/` | did-auth-verify | None | Verify DID authentication |
| POST | `auth/device/` | device-auth | None | Device authentication |

#### Wallet & DID Management
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `wallets/` | wallet-list | Holder | List holder wallets |
| POST | `wallets/create/` | wallet-create | Holder | Create new wallet |
| GET | `wallets/<uuid:pk>/` | wallet-detail | Holder | Get wallet details |
| GET | `dids/` | did-list | Holder | List holder DIDs |

#### National ID Integration
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| POST | `nid/initiate/` | nid-initiate | None | Initiate NID verification |
| POST | `nid/verify/` | nid-verify | None | Verify NID OTP |

#### Admin User Management
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `users/manage/` | user-admin-list | Admin | List all users (paginated) |
| GET | `users/manage/<uuid:pk>/` | user-admin-detail | Admin | Get user details |
| GET | `admin/holders/search/` | admin-search-holder | Admin | Search holder by NID |
| POST | `admin/holders/<uuid:user_id>/activate/` | admin-activate-holder | Admin | Activate holder account |
| POST | `admin/holders/<uuid:user_id>/deactivate/` | admin-deactivate-holder | Admin | Deactivate holder account |
| GET | `users/profile/` | user-profile | Authenticated | Get own profile |

#### Registration & Roles
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `registration/status/` | registration-status | Authenticated | Check registration step |
| POST | `registration/reset/` | registration-reset | Authenticated | Reset registration state |
| GET | `roles/` | role-list | None | List available roles |

---

### 2. ORGANIZATION ROUTES
**File:** [backend2/organizations/urls.py](backend2/organizations/urls.py)

#### Registration Flow (Landing → Application Submission)
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `register/issuer/landing/` | issuer-landing | None | Issuer registration landing |
| GET | `register/verifier/landing/` | verifier-landing | None | Verifier registration landing |
| POST | `register/account-creation/` | account-creation | None | Create account during registration |
| POST | `register/organization-details/` | organization-details | None | Enter org details |
| POST | `register/use-case/` | use-case | None | Define use case |
| POST | `register/authorization/` | authorization | None | Confirm authorization |
| POST | `register/upload-document/` | upload-document | None | Upload supporting docs |
| POST | `register/submit-application/` | submit-application | None | Submit registration application |
| GET | `register/status/<uuid:org_id>/` | registration-status | None | Check application status |
| GET | `register/types/` | register-types | None | Get organization types |

#### Admin Organization Management
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `admin/organizations/pending-list/` | admin-org-pending-list | Admin | List pending organizations |
| GET | `admin/organizations/verifier-list/` | admin-org-verifier-list | Admin | List verifier organizations |
| GET | `admin/organizations/issuer-list/` | admin-org-issuer-list | Admin | List issuer organizations |
| GET | `admin/organizations/<uuid:pk>/detail/` | admin-org-detail-view | Admin | View org details |
| POST | `admin/organizations/<uuid:pk>/approve/` | admin-org-approve | Admin | Approve organization |
| POST | `admin/organizations/<uuid:pk>/reject/` | admin-org-reject | Admin | Reject organization |
| GET | `admin/organizations/<uuid:pk>/members/` | admin-org-members | Admin | List org members |
| GET | `admin/organizations/<uuid:pk>/members/<uuid:user_id>/` | admin-org-member-detail | Admin | View org member detail |

#### Organization CRUD
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `types/` | organization-type-list-create | Auth | List org types |
| POST | `types/` | organization-type-list-create | Admin | Create org type |
| GET | `types/<uuid:pk>/` | organization-type-detail | Auth | Get org type |
| GET | `` | organization-list-create | Auth | List organizations |
| POST | `` | organization-list-create | Issuer/Verifier | Create organization |
| GET | `<uuid:pk>/` | organization-detail | Auth | Get org details |
| GET | `<uuid:pk>/stats/` | organization-stats | Org Member | Get org statistics |

#### Issuer Profile Management (Phase 2A)
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `issuer/profile/` | issuer-profile | Issuer | Get issuer profile |
| PATCH | `issuer/profile/` | issuer-profile | Issuer | Update issuer profile |
| GET | `issuer/signatories/` | signatory-list | Issuer | List signatories |
| POST | `issuer/signatories/` | signatory-list | Issuer | Add signatory |
| PATCH | `issuer/signatories/<uuid:pk>/` | signatory-detail | Issuer | Update signatory |
| DELETE | `issuer/signatories/<uuid:pk>/` | signatory-detail | Issuer | Remove signatory |
| POST | `issuer/signatories/<uuid:pk>/set-primary/` | signatory-set-primary | Issuer | Set primary signatory |

---

### 3. CREDENTIALS ROUTES
**File:** [backend2/credentials/urls.py](backend2/credentials/urls.py)

#### Public Sharing APIs (No Auth Required)
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `share/<str:share_token>/` | public-shared-credential | None | View shared credential |
| POST | `share/<str:share_token>/verify/` | public-verify-credential | None | Verify shared credential |
| GET | `share/<str:share_token>/qr/` | public-credential-qr | None | Get QR code for shared credential |
| POST | `share/scan/` | public-scan-qr | None | Scan credential QR code |

#### Template Management (Issuer)
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `issuer/templates/` | issuer-template-list-create | Issuer | List templates |
| POST | `issuer/templates/` | issuer-template-list-create | Issuer | Create template |
| GET | `issuer/templates/<uuid:pk>/` | issuer-template-detail | Issuer | Get template |
| PATCH | `issuer/templates/<uuid:pk>/` | issuer-template-detail | Issuer | Update template |
| DELETE | `issuer/templates/<uuid:pk>/` | issuer-template-detail | Issuer | Delete template |
| POST | `issuer/templates/<uuid:pk>/preview/` | issuer-template-preview | Issuer | Preview template rendering |
| GET | `issuer/templates/<uuid:template_id>/fields/` | issuer-template-fields-list-create | Issuer | List template fields |
| POST | `issuer/templates/<uuid:template_id>/fields/` | issuer-template-fields-list-create | Issuer | Add template field |
| PATCH | `issuer/templates/<uuid:template_id>/fields/<uuid:pk>/` | issuer-template-field-detail | Issuer | Update field |
| DELETE | `issuer/templates/<uuid:template_id>/fields/<uuid:pk>/` | issuer-template-field-detail | Issuer | Delete field |

#### Credential Types & Options
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `types/` | credential-type-list-public | None | List credential types (public) |
| GET | `issuer/credential-types/` | issuer-credential-type-list-create | Issuer | List credential types |
| POST | `issuer/credential-types/` | issuer-credential-type-list-create | Issuer | Create credential type |
| GET | `issuer/credential-types/<uuid:pk>/` | issuer-credential-type-detail | Issuer | Get credential type |
| GET | `issuer/credential-options/` | issuer-credential-option-list-create | Issuer | List credential options |
| POST | `issuer/credential-options/` | issuer-credential-option-list-create | Issuer | Create credential option |
| GET | `issuer/credential-types/<uuid:type_id>/options/` | issuer-credential-options-by-type | Issuer | List options for type |
| GET | `issuer/credential-options/<uuid:option_id>/` | issuer-credential-option-detail | Issuer | Get credential option |

#### Issuance
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| POST | `issuer/credentials/issue/` | issuer-credential-issue | Issuer | Issue signed credential |
| GET | `issuer/credentials/stats/` | issuer-credential-stats | Issuer | Get issuance statistics |
| GET | `issuer/credentials/` | issuer-credential-list | Issuer | List issued credentials |
| GET | `issuer/credentials/<uuid:pk>/` | issuer-credential-detail | Issuer | Get credential details |
| POST | `issuer/credentials/<uuid:pk>/revoke/` | issuer-credential-revoke | Issuer | Revoke credential |

#### Credential Requests
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `issuer/requests/` | issuer-request-list | Issuer | List requests for org |
| POST | `issuer/requests/` | issuer-request-list | Holder | Create new request |
| GET | `issuer/requests/<uuid:pk>/` | issuer-request-detail | Auth | Get request details |
| PATCH | `issuer/requests/<uuid:pk>/status/` | issuer-request-status-update | Issuer | Update request status |
| POST | `issuer/requests/<uuid:pk>/approve/` | issuer-request-approve | Issuer | Approve request |
| POST | `issuer/requests/<uuid:pk>/reject/` | issuer-request-reject | Issuer | Reject request |

#### Holder Credentials
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `holder/request-catalog/` | holder-request-catalog | Holder | Get available credential offers |
| GET | `holder/credentials/` | holder-credential-list | Holder | List holder's credentials |
| GET | `holder/credentials/<uuid:pk>/` | holder-credential-detail | Holder | Get credential details |
| GET | `holder/credentials/<uuid:pk>/render/` | holder-credential-render | Holder | Render credential (SVG/display) |
| POST | `holder/requests/` | holder-credential-request-create | Holder | Create credential request |
| GET | `holder/requests/history/` | holder-request-history | Holder | Get request history |

#### Credential Sharing Management
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| POST | `holder/sharing/enable/` | holder-enable-sharing | Holder | Enable credential sharing |
| (Others) | (sharing management endpoints) | | | |

#### Bulk Upload (Issuer)
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| POST | `issuer/bulk/validate/` | issuer-bulk-validate | Issuer | Validate bulk CSV/JSON |
| POST | `issuer/bulk/upload/` | issuer-bulk-upload | Issuer | Upload and issue credentials |

---

### 4. DID ROUTES
**File:** [backend2/dids/urls.py](backend2/dids/urls.py)

#### DID Operations (Router-based)
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `dids/` | did-list | Auth | List DIDs |
| POST | `dids/` | did-create | Auth | Create DID |
| GET | `dids/<uuid:pk>/` | did-detail | Auth | Get DID |
| PATCH | `dids/<uuid:pk>/` | did-update | Auth | Update DID |
| DELETE | `dids/<uuid:pk>/` | did-delete | Auth | Delete DID |

---

### 5. VERIFICATION ROUTES
**File:** [backend2/verification/urls.py](backend2/verification/urls.py)

#### Verifier Profile & Registration (Role 4A)
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| POST | `verifier/register/` | verifier-register | None | Register as verifier |
| GET | `verifier/profile/` | verifier-profile | Verifier | Get verifier profile |
| PATCH | `verifier/profile/update/` | verifier-profile-update | Verifier | Update profile |
| GET | `verifier/dashboard/` | verifier-dashboard | Verifier | Get dashboard data |

#### Verification History (Role 4A)
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `verifier/history/list/` | verification-history-list | Verifier | List verifications |
| GET | `verifier/history/detail/` | verification-history-detail | Verifier | Get detail |
| GET | `verifier/history/search/` | verification-history-search | Verifier | Search history |
| GET | `verifier/history/statistics/` | verification-history-statistics | Verifier | Get statistics |

#### Public Verification (Role 4B - Guest)
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| POST | `public/verify/` | public-verify | None | Verify credential (public) |
| GET | `public/verify-by-token/` | public-verify-by-token | None | Verify by token |

#### Verification Requests
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `requests/` | verification-request-list-create | Auth | List verification requests |
| POST | `requests/` | verification-request-list-create | Verifier | Create request |
| GET | `requests/<uuid:pk>/` | verification-request-detail | Auth | Get request details |
| GET | `requests/<uuid:pk>/qr/` | verification-request-qr | Auth | Get QR code |
| GET | `requests/<uuid:pk>/qr/download/` | verification-request-qr-download | Auth | Download QR |

#### Presentations (Holder-Initiated)
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `presentations/` | presentation-list-create | Auth | List presentations |
| POST | `presentations/` | presentation-list-create | Holder | Create presentation |
| GET | `presentations/<uuid:pk>/` | presentation-detail | Auth | Get presentation |

#### Verification Results
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| POST | `` | verification-create | Verifier | Trigger verification |
| GET | `results/` | verification-list | Verifier | List results |
| GET | `results/<uuid:pk>/` | verification-detail | Auth | Get result detail |
| GET | `results/<uuid:pk>/summary/` | verification-summary | Auth | Get summary (required claims) |
| POST | `verify/<uuid:presentation_id>/` | verify-presentation | Verifier | Verify presentation |

#### Holder-Initiated Verification
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| POST | `holder/generate/` | holder-presentation-generate | Holder | Generate presentation |
| POST | `verifier/scan/` | verifier-presentation-scan | Verifier | Scan presentation |
| GET | `holder/history/` | holder-verification-history | Holder | Get verification history |
| GET | `verifier/verified-holders/` | verifier-verified-holders | Verifier | List verified holders |
| GET | `verifier/verified-holders/<uuid:pk>/` | verifier-verified-holder-detail | Verifier | Get holder details |

#### Analytics
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `analytics/summary/` | verification-analytics-summary | Auth | Get summary analytics |
| GET | `analytics/trends/` | verification-analytics-trends | Auth | Get trend analytics |

#### Bulk Verification
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| POST | `bulk/` | bulk-verification | Verifier | Start bulk verification |
| GET | `bulk/<str:job_id>/` | bulk-verification-job | Verifier | Get job status |
| GET | `bulk/<str:job_id>/results/` | bulk-verification-results | Verifier | Get results |

#### API Key Management
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `verifier/api-keys/` | api-key-list-create | Verifier | List API keys |
| POST | `verifier/api-keys/` | api-key-list-create | Verifier | Create API key |
| GET | `verifier/api-keys/<uuid:pk>/` | api-key-detail | Verifier | Get key details |
| GET | `verifier/api-keys/<uuid:pk>/usage/` | api-key-usage | Verifier | Get usage stats |
| POST | `verifier/api-keys/<uuid:pk>/regenerate/` | api-key-regenerate | Verifier | Regenerate key |

#### Credential Verification
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `credentials/` | credential-verification-list | Auth | List credential verifications |
| POST | `credentials/` | credential-verification-create | Auth | Create verification |
| GET | `credentials/<uuid:pk>/` | credential-verification-detail | Auth | Get details |
| POST | `credentials/verify/` | credential-verify | Verifier | Verify credential by token |
| GET | `credentials/verify-by-id/` | credential-verify-by-id | Verifier | Verify by ID |
| GET | `credentials/status/` | credential-verification-status | Verifier | Get verification status |
| GET | `credentials/history/` | credential-verification-history | Verifier | Get history |
| GET | `credentials/statistics/` | credential-verification-statistics | Verifier | Get statistics |

---

### 6. TRUST REGISTRY ROUTES
**File:** [backend2/trust_registry/urls.py](backend2/trust_registry/urls.py)

#### Router-based Endpoints
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `issuer-accreditations/` | issuer-accreditation-list | Auth | List issuer accreditations |
| POST | `issuer-accreditations/` | issuer-accreditation-create | Admin | Create accreditation |
| GET | `issuer-accreditations/<uuid:pk>/` | issuer-accreditation-detail | Auth | Get accreditation |
| GET | `credential-type-authorizations/` | credential-type-authorization-list | Auth | List credential type authorizations |
| POST | `credential-type-authorizations/` | credential-type-authorization-create | Admin | Create authorization |
| GET | `verifier-authorizations/` | verifier-authorization-list | Auth | List verifier authorizations |
| GET | `query/` | trust-registry-query | Auth | Query trust registry |

---

### 7. AUDIT LOG ROUTES
**File:** [backend2/audit/urls.py](backend2/audit/urls.py)

| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `logs/` | audit-log-list | Admin | List all audit logs |
| GET | `logs/users/<uuid:user_id>/` | audit-log-user | Admin | Get user's audit logs |
| GET | `logs/credentials/<uuid:credential_id>/` | audit-log-credential | Admin | Get credential audit logs |
| GET | `logs/<uuid:pk>/` | audit-log-detail | Admin | Get audit log detail |

---

### 8. ADMIN PORTAL ROUTES
**File:** [backend2/admin_portal/urls.py](backend2/admin_portal/urls.py)

#### Dashboard & Statistics
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `dashboard/` | admin-dashboard | Admin | Get dashboard overview |
| GET | `platform-stats/` | admin-platform-stats | Admin | Get platform statistics |

#### Issuer Management
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `issuers/` | admin-issuer-list | Admin | List issuers |
| GET | `issuers/<uuid:pk>/` | admin-issuer-detail | Admin | Get issuer details |
| POST | `issuers/<uuid:pk>/approve/` | admin-issuer-approve | Admin | Approve issuer |
| POST | `issuers/<uuid:pk>/revoke/` | admin-issuer-revoke | Admin | Revoke issuer |

#### Credential Management
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `credentials/` | admin-credential-list | Admin | List all credentials |
| GET | `credentials/stats/` | admin-credential-stats | Admin | Get credential statistics |

#### Verification Logs
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `verifications/` | admin-verification-list | Admin | List verifications |
| GET | `verifications/stats/` | admin-verification-stats | Admin | Get verification stats |

#### User Management
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `users/` | admin-user-list | Admin | List users |
| POST | `users/<uuid:pk>/suspend/` | admin-user-suspend | Admin | Suspend user |
| POST | `users/<uuid:pk>/reactivate/` | admin-user-reactivate | Admin | Reactivate user |
| GET | `users/stats/` | admin-user-stats | Admin | Get user statistics |

#### Admin Settings & Security
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `profile/` | admin-profile | Admin | Get admin profile |
| POST | `password/change/` | admin-password-change | Admin | Change password |
| GET | `notifications/preferences/` | admin-notification-preferences | Admin | Get notification prefs |
| POST | `notifications/preferences/` | admin-notification-preferences | Admin | Update notification prefs |
| GET | `security/settings/` | admin-security-settings | Admin | Get security settings |
| GET | `security/sessions/` | admin-active-sessions | Admin | List active sessions |
| POST | `2fa/enable/` | admin-2fa-enable | Admin | Enable 2FA |
| POST | `2fa/verify/` | admin-2fa-verify | Admin | Verify 2FA |
| POST | `2fa/disable/` | admin-2fa-disable | Admin | Disable 2FA |

#### Reports
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `reports/overview/` | admin-report-overview | Admin | Get overview report |
| GET | `reports/issuers/` | admin-report-issuers | Admin | Get issuer metrics |
| GET | `reports/credentials/` | admin-report-credentials | Admin | Get credential metrics |
| GET | `reports/verifications/` | admin-report-verifications | Admin | Get verification metrics |
| GET | `reports/users/` | admin-report-users | Admin | Get user metrics |
| POST | `reports/<str:report_type>/export/` | admin-report-export | Admin | Export report |

#### Notifications (ViewSet)
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `notifications/` | admin-notification-list | Admin | List notifications |
| POST | `notifications/` | admin-notification-create | Admin | Create notification |
| GET | `notifications/<uuid:pk>/` | admin-notification-detail | Admin | Get notification |
| (Standard REST operations) | | | | |

#### Audit Logs (ViewSet)
| HTTP | Path | Name | Auth | Purpose |
|------|------|------|------|---------|
| GET | `audit-logs/` | admin-audit-log-list | Admin | List audit logs |
| GET | `audit-logs/<uuid:pk>/` | admin-audit-log-detail | Admin | Get audit log |

---

## Authentication & Permissions

### JWT Configuration
**File:** [backend2/digital_wallet/settings/api.py](backend2/digital_wallet/settings/api.py)

```python
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=60),  # Configurable via env
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
    'UPDATE_LAST_LOGIN': True,
    'SIGNING_KEY': SECRET_KEY,
    'AUTH_HEADER_TYPES': ('Bearer',),
    'TOKEN_REFRESH_SERIALIZER': 'identity.serializers.jwt_serializers.SafeTokenRefreshSerializer',
}

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': ('rest_framework_simplejwt.authentication.JWTAuthentication',),
    'DEFAULT_PERMISSION_CLASSES': ('rest_framework.permissions.IsAuthenticated',),
}
```

### Custom Permissions
**Files:**
- [backend2/identity/permissions.py](backend2/identity/permissions.py) — Role-based permissions
- [backend2/admin_portal/permissions.py](backend2/admin_portal/permissions.py) — Admin-specific

```python
# identity/permissions.py
class IsAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        return (request.user and request.user.is_authenticated 
                and request.user.role == 'admin')

class IsHolder(permissions.BasePermission):
    def has_permission(self, request, view):
        return (request.user and request.user.is_authenticated 
                and request.user.role == 'holder' 
                and request.user.national_id_verified)

class IsIssuer(permissions.BasePermission):
    def has_permission(self, request, view):
        return (request.user and request.user.is_authenticated 
                and request.user.role == 'issuer')

class IsVerifier(permissions.BasePermission):
    def has_permission(self, request, view):
        return (request.user and request.user.is_authenticated 
                and request.user.role == 'verifier')

# admin_portal/permissions.py
class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return (request.user and request.user.is_authenticated 
                and request.user.role == 'admin')
```

### Authentication Flow
1. **Login:** POST to `auth/login/` with email + password → receives `access` + `refresh` tokens
2. **Token Refresh:** POST to `api/token/refresh/` with `refresh` token → new `access` token
3. **Authenticated Requests:** Include `Authorization: Bearer <access_token>` header
4. **Logout:** POST to `auth/logout/` → invalidates tokens

### Custom User Model
**File:** [backend2/identity/models.py](backend2/identity/models.py)

```python
class User(AbstractBaseUser, PermissionsMixin):
    ROLE_CHOICES = [
        ('holder', 'Holder'),
        ('issuer', 'Issuer'),
        ('verifier', 'Verifier'),
        ('admin', 'Admin')
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4)
    email = models.EmailField(unique=True, null=True, blank=True)
    national_id = models.CharField(max_length=50, unique=True, null=True, blank=True, db_index=True)
    phone_number = models.CharField(max_length=20, null=True, blank=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='holder')
    national_id_verified = models.BooleanField(default=False)
    # ... other fields
```

---

## Core Flows by Module

### FLOW 1: Holder Registration (National ID + OTP)
**Endpoints:** `auth/holder/request-otp/` → `auth/holder/register/`  
**File References:**
- Views: [backend2/identity/views/holder_views.py](backend2/identity/views/holder_views.py)
- Services: Identity service layer
- Models: `User`, `HolderIdentity`

**Steps:**
1. **Request OTP:** `POST auth/holder/request-otp/`
   - Input: `{ "national_id": "NID-123456" }`
   - Call NID service (external) to send OTP
   - Return: `{ "otp_session_id": "uuid", "phone_masked": "***-***-1234" }`

2. **Register Holder:** `POST auth/holder/register/`
   - Input: `{ "national_id": "NID-123456", "otp": "123456" }`
   - Validate OTP with NID service
   - Create `User` (role='holder', national_id_verified=true)
   - Create `HolderIdentity` from NID data
   - Create default `Wallet` for holder
   - Generate JWT tokens
   - Return: `{ "user_id": "uuid", "access": "token", "refresh": "token" }`

**Authentication:** None (public endpoint)  
**Permission:** IsAuthenticated for get_holder_profile  
**Database Operations:**
- `User.objects.create()` — Create user
- `HolderIdentity.objects.create()` — Store verified identity
- `Wallet.objects.create()` — Create holder wallet
- Transaction: Atomic (all or none)

**Error Scenarios:**
- Invalid NID format → 400 Bad Request
- OTP expired → 400 Bad Request
- OTP mismatch → 401 Unauthorized
- Duplicate national_id → 409 Conflict
- NID service down → 503 Service Unavailable

---

### FLOW 2: Credential Request Lifecycle
**Endpoints:** `issuer/requests/` (create/list) → `issuer/requests/<id>/approve/` → `issuer/credentials/issue/`  
**File References:**
- Views: [backend2/credentials/views/request_views.py](backend2/credentials/views/request_views.py), [backend2/credentials/views/issuance_views.py](backend2/credentials/views/issuance_views.py)
- Services: `RequestService`, `IssuanceService`
- Models: `CredentialRequest`, `Credential`, `CredentialType`

**Status States:** `pending` → `approved` → `issued` (or `rejected`)

#### Step 1: Create Credential Request
**Endpoint:** `POST issuer/requests/`  
**Auth:** IsAuthenticated, IsHolder

**Input Validation:**
```
{
  "organization_id": "uuid",           # or organization_type + name
  "credential_type_id": "uuid",        # or credential_type name
  "credential_option_id": "uuid",      # optional
  "additional_claims": {               # holder-provided fields
    "employer": "XYZ Corp",
    "position": "Engineer"
  },
  "submission_method": "holder"        # holder, system, admin
}
```

**Business Logic:**
```python
RequestService.create_credential_request():
  1. Resolve Organization (from org_id or type+name)
  2. Resolve CredentialType (from type_id or name)
  3. Resolve CredentialOption (if provided)
  4. Fetch verified identity claims from HolderIdentity
  5. Create CredentialRequest record
     - status = "pending"
     - identity_claims = {verified from NID} + {from request}
     - additional_claims = {holder-provided extra}
  6. Return CredentialRequest with template fields
```

**Database Operations:**
```
INSERT INTO credential_requests (
  holder_id, organization_id, credential_type_id, 
  identity_claims, additional_claims, status, submission_method
)
SELECT schema fields for template rendering
```

**Error Scenarios:**
- Organization not found → 404 Not Found
- Credential type mismatch → 400 Bad Request
- Holder not verified → 403 Forbidden
- Duplicate active request → 409 Conflict

#### Step 2: Issuer Reviews & Approves Request
**Endpoint:** `POST issuer/requests/<id>/approve/`  
**Auth:** IsAuthenticated, IsIssuer
**Authorization:** Issuer must be member of org that received request

**Business Logic:**
```python
RequestService.approve_credential_request():
  1. Verify issuer is org member
  2. Update request.status = "approved"
  3. Update request.reviewed_by = current_issuer
  4. Log audit event
  5. Return updated CredentialRequest
```

**Database Operations:**
```
UPDATE credential_requests 
SET status='approved', reviewed_by_id=<issuer_id>, updated_at=now()
WHERE id=<request_id>
```

#### Step 3: Issuer Issues Credential
**Endpoint:** `POST issuer/credentials/issue/`  
**Auth:** IsAuthenticated, IsIssuer

**Input Validation:**
```
{
  "request_id": "uuid",                # Link to request (optional)
  "holder_id": "uuid",
  "organization_id": "uuid",
  "credential_type_id": "uuid",
  "credential_data": {                 # Final credential claims
    "from_request_approved": true,
    ...additional values
  },
  "expires_at": "2027-05-11T00:00:00Z" # optional
}
```

**Business Logic:**
```python
IssuanceService.issue_credential() with @transaction.atomic:
  1. Resolve holder's active wallet
  2. Check organization is active
  3. Verify org type is authorized for this credential type
  4. Fetch verified identity claims
  5. If request_id provided:
     - Validate request is PENDING or APPROVED
     - Use request's identity_claims + additional_claims + new credential_data
     - Mark request as ISSUED
  6. Generate credential JWT:
     - Sign with organization's private key
     - Include all claims (identity + additional + credential_data)
     - Set expiration
  7. Create Credential record:
     - credential_jwt (encrypted storage)
     - holder_did, issuer_did
     - wallet binding
     - status = ACTIVE
  8. Create CredentialClaimValue rows (for search/filtering)
  9. Log audit event
  10. Return credential with rendered SVG
```

**Database Operations:**
```
BEGIN TRANSACTION;
  INSERT INTO credentials (holder_did, issuer_did, wallet_id, status, ...)
  INSERT INTO credential_claim_values (credential_id, claim_key, claim_value, ...)
  UPDATE credential_requests SET status='issued', credential_id=...
  INSERT INTO audit_logs (action_type='credential_issued', ...)
COMMIT;
```

**Atomicity:**
- **@transaction.atomic** decorator ensures all-or-nothing
- If JWT signing fails → no database writes
- If CredentialClaimValue insert fails → full rollback

---

### FLOW 3: Credential Sharing & Public Verification
**Endpoints:** 
- Holder: `holder/sharing/enable/` (setup sharing)
- Public: `share/<token>/` → `share/<token>/verify/`  
**File References:**
- Views: [backend2/credentials/views/sharing_views.py](backend2/credentials/views/sharing_views.py)
- Services: `SharingService`
- Models: `CredentialSharing`, `SharedCredentialToken`

**Steps:**

#### Step 1: Holder Enables Sharing
**Endpoint:** `POST holder/sharing/enable/`  
**Auth:** IsAuthenticated, IsHolder

**Input:**
```
{
  "credential_id": "uuid",
  "expiry_hours": 24,
  "allowed_claims": ["name", "dob", "employer"],  # selective disclosure
  "one_time_use": false
}
```

**Business Logic:**
```python
SharingService.create_sharing_link():
  1. Fetch credential (verify holder owns it)
  2. Generate share token (secure random)
  3. Create SharedCredentialToken record
     - token = share_token
     - credential_id = id
     - expires_at = now + expiry_hours
     - disclosed_claims = allowed_claims
     - used = false
  4. Return share_url = f"https://api.wallet/share/{share_token}/"
```

**Database:**
```
INSERT INTO credential_sharing (
  credential_id, share_token, expires_at, disclosed_claims, one_time_use, used
)
```

#### Step 2: Public Verifier Gets Shared Credential
**Endpoint:** `GET share/<token>/`  
**Auth:** None (public)

**Business Logic:**
```python
get_shared_credential():
  1. Look up token in SharedCredentialToken
  2. Validate not expired & not used
  3. Fetch credential via FK
  4. Filter claims to disclosed_claims only
  5. Return credential JSON (no JWT payload exposed)
  6. If one_time_use: mark token as used
```

**Error Scenarios:**
- Token not found → 404 Not Found
- Token expired → 410 Gone
- Already used → 410 Gone

#### Step 3: Public Verifier Verifies Shared Credential
**Endpoint:** `POST share/<token>/verify/`  
**Auth:** None (public)

**Business Logic:**
```python
verify_shared_credential():
  1. Get shared credential (same as step 2)
  2. Extract credential JWT
  3. Run verification pipeline:
     - Signature check (re-derive HMAC)
     - Revocation check
     - Expiration check
     - Issuer trust check (org is_active)
  4. Return verification result:
     {
       "is_valid": true,
       "verified_claims": {...filtered claims...},
       "issuer": "org_name",
       "issued_at": "2024-05-11T...",
       "expires_at": "2025-05-11T..."
     }
```

---

### FLOW 4: Credential Verification (Verifier-Initiated)
**Endpoints:** `requests/` (create) → `presentations/` (holder presents) → verification trigger  
**File References:**
- Views: [backend2/verification/views/](backend2/verification/views/)
- Services: `VerificationService`, `VerificationEngine`
- Models: `VerificationRequest`, `Presentation`, `VerificationResult`

#### Step 1: Verifier Creates Verification Request
**Endpoint:** `POST verification/requests/`  
**Auth:** IsAuthenticated, IsVerifier

**Input:**
```
{
  "required_credentials": [
    {
      "credential_type_id": "uuid",
      "required_claims": ["name", "dob", "employer"],
      "required_options": []  # optional: require specific credential options
    }
  ],
  "purpose": "Employment verification",
  "expires_in_hours": 24
}
```

**Business Logic:**
```python
RequestService.create_verification_request():
  1. Resolve verifier from current_user
  2. Create VerificationRequest record
     - verifier_org_id
     - required_credentials (JSON)
     - status = "pending"
     - expires_at = now + 24h
  3. Generate QR code encoding request ID + verifier endpoint
  4. Return VerificationRequest with QR code URL
```

**Database:**
```
INSERT INTO verification_requests (
  verifier_org_id, required_credentials, status, expires_at, qr_code_data
)
```

#### Step 2: Holder Scans QR & Creates Presentation
**Endpoint:** `POST presentations/`  
**Auth:** IsAuthenticated, IsHolder

**Input:**
```
{
  "verification_request_id": "uuid",
  "credentials": [
    {
      "credential_id": "uuid",
      "disclosed_claims": ["name", "dob"]  # selective disclosure
    }
  ]
}
```

**Business Logic:**
```python
PresentationService.create_presentation():
  1. Fetch verification request
  2. Validate request not expired
  3. For each credential:
     - Verify holder owns credential
     - Check disclosed_claims match request requirements
  4. Create Presentation record
     - verification_request_id
     - holder_id
     - credentials (JSON array of credential_ids + disclosed_claims)
     - status = "submitted"
  5. Return Presentation
```

**Database:**
```
INSERT INTO presentations (
  verification_request_id, holder_id, credentials_data, status
)
```

#### Step 3: Verifier Verifies Presentation
**Endpoint:** `POST verification/` or `POST verify/<presentation_id>/`  
**Auth:** IsAuthenticated, IsVerifier (or public with API key)

**Business Logic:**
```python
VerificationService.verify_presentation() with @transaction.atomic:
  1. Fetch presentation & all credentials within
  2. For each credential in presentation:
     VerificationEngine.verify(credential):
       a. Signature Rule: Re-derive HMAC, compare to proof
       b. Revocation Rule: Query Revocation table for kill-switch
       c. Expiration Rule: Compare expires_at to timezone.now()
       d. Issuer Trust Rule: Check org.is_active
     Results: list of RuleResult (success, message)
  3. Aggregate results:
     - is_overall_valid = all rules passed
     - verified_claims = union of disclosed_claims from valid creds
     - verification_log = detailed audit
  4. Create VerificationResult:
     - presentation_id (FK)
     - verifier_org_id
     - status = SUCCESS or FAILURE
     - verified_claims (JSON)
     - verification_log (detailed audit trace)
  5. Log audit event
  6. Return VerificationResult
```

**Verification Checks (VerificationEngine):**
```python
class VerificationEngine:
    def verify(credential, context):
        rules = [
            SignatureRule(credential),
            RevocationRule(credential),
            ExpirationRule(credential),
            IssuerTrustRule(credential, context)
        ]
        results = [rule.execute() for rule in rules]
        return results

class SignatureRule:
    def execute(self):
        derived_sig = sign_data(
            payload=credential.payload,
            secret=org_private_key
        )
        is_valid = derived_sig == credential.proof.signature
        return RuleResult(success=is_valid, ...)

class RevocationRule:
    def execute(self):
        # Check canonical revocation table, not credential.status field
        revocation = RevocationRecord.objects.filter(
            credential_id=credential.id
        ).exists()
        return RuleResult(success=not revocation, ...)

class ExpirationRule:
    def execute(self):
        is_valid = credential.expires_at > timezone.now()
        return RuleResult(success=is_valid, ...)

class IssuerTrustRule:
    def execute(self):
        org = credential.organization
        is_valid = org.is_active and org.trust_level != 'revoked'
        return RuleResult(success=is_valid, ...)
```

**Database Operations:**
```
BEGIN TRANSACTION;
  INSERT INTO verification_results (
    presentation_id, verifier_org_id, status, verified_claims, verification_log
  )
  INSERT INTO audit_logs (action='credential_verified', ...)
COMMIT;
```

---

### FLOW 5: Admin Organization Approval
**Endpoints:** Organization registration → Admin review → Approval  
**File References:**
- Views: [backend2/organizations/views/admin_org_views.py](backend2/organizations/views/admin_org_views.py)
- Services: Organization approval service
- Models: `Organization`, `User`, `OrganizationMember`

#### Step 1: Organization Registration (Holder Submits)
**Endpoint:** `POST organizations/register/submit-application/`  
**Auth:** None or IsAuthenticated

#### Step 2: Admin Views Pending Organizations
**Endpoint:** `GET admin/organizations/pending-list/`  
**Auth:** IsAuthenticated, IsAdmin

**Query:**
```python
Organization.objects.filter(status='pending').select_related('organization_type')
```

#### Step 3: Admin Approves Organization
**Endpoint:** `POST admin/organizations/<id>/approve/`  
**Auth:** IsAuthenticated, IsAdmin

**Business Logic:**
```python
AdminOrgService.approve_organization():
  1. Verify organization status is 'pending'
  2. Update organization:
     - status = 'approved'
     - is_active = true
     - trust_level = 'low' (default)
  3. Generate organization DID
  4. Create keypair for organization signing
  5. Activate all org members (if any)
  6. Log audit event
  7. Send email notification to org admins
```

**Database:**
```
BEGIN TRANSACTION;
  UPDATE organizations 
  SET status='approved', is_active=true, organization_did=<new_did>, ...
  UPDATE organization_members SET is_active=true WHERE org_id=...
  INSERT INTO audit_logs (action='org_approved', ...)
COMMIT;
```

---

## Database Models & Relationships

### Core Model Relationships

```
User (PK: UUID)
├── role: holder | issuer | verifier | admin
├── national_id (unique, for holders)
├── national_id_verified (boolean)
└── relationships:
    ├── identity (OneToOne) → HolderIdentity
    ├── wallets (reverse) → Wallet
    ├── credentials (reverse) → Credential (issued_by_user)
    ├── issued_credentials (reverse) → Credential
    └── credential_requests (reverse) → CredentialRequest

HolderIdentity (PK: UUID, OneToOne to User)
├── fayda_sub (unique)
├── full_name
├── dob, gender, address, photo
├── ekyc_timestamp
└── relationships:
    └── user → User

Wallet (PK: UUID)
├── holder → User
├── wallet_address (blockchain address)
├── is_active
└── relationships:
    └── credentials (reverse) → Credential

Organization (PK: UUID)
├── name
├── organization_type → OrganizationType
├── organization_did (unique)
├── status: pending | approved | rejected | ...
├── trust_level: low | medium | high
├── public_key, private_key_encrypted
├── is_active
└── relationships:
    ├── members (reverse) → OrganizationMember
    ├── issued_credentials (reverse) → Credential
    ├── credential_requests (reverse) → CredentialRequest
    ├── verification_requests (reverse) → VerificationRequest
    └── verifier_profiles (reverse) → VerifierProfile

OrganizationMember (PK: UUID)
├── user → User
├── organization → Organization
├── role: admin | issuer | verifier
├── is_active
└── permissions (JSON)

CredentialType (PK: UUID)
├── name (unique)
├── description
├── allowed_organization_type (string, or empty for any)
├── render_metadata (JSON)
├── is_active
└── relationships:
    ├── options (reverse) → CredentialOption
    ├── requests (reverse) → CredentialRequest
    ├── schemas (reverse) → CredentialSchema
    └── credentials (reverse) → Credential

CredentialOption (PK: UUID)
├── credential_type → CredentialType
├── name
├── description
└── relationships:
    ├── requests (reverse) → CredentialRequest
    └── credentials (reverse) → Credential

CredentialRequest (PK: UUID)
├── holder → User
├── organization → Organization
├── credential_type → CredentialType
├── credential_option → CredentialOption (nullable)
├── credential_schema → CredentialSchema (nullable)
├── identity_claims (JSON, from HolderIdentity)
├── additional_claims (JSON, holder-provided)
├── status: pending | approved | rejected | issued
├── submission_method: holder | system | admin | other
├── credential (OneToOne) → Credential (nullable)
├── reviewed_by → User (nullable)
├── created_at, updated_at
└── index: (status, created_at)

Credential (PK: UUID)
├── credential_uuid (unique)
├── holder_did (indexed)
├── issuer_did
├── wallet → Wallet (nullable, explicit binding)
├── organization → Organization
├── issued_by_user → User
├── credential_type → CredentialType
├── credential_option (nullable) → CredentialOption
├── credential_jwt (encrypted in storage)
├── claims (JSON, denormalized for display)
├── status: active | revoked | expired
├── issued_at, expires_at
├── render_metadata (JSON, SVG, QR, etc.)
├── is_revoked (boolean, may be redundant with status)
└── relationships:
    ├── claim_values (reverse) → CredentialClaimValue
    ├── origin_request (reverse) → CredentialRequest
    ├── presentations_creds (reverse) → PresentationCredential
    └── sharing_records (reverse) → CredentialSharing

CredentialClaimValue (PK: UUID)
├── credential → Credential
├── claim_key (indexed)
├── claim_value
├── is_verified (boolean)
└── **Purpose:** Enable search/filter by claim without parsing JWT

CredentialSharing (PK: UUID)
├── credential → Credential
├── share_token (unique, indexed)
├── expires_at
├── disclosed_claims (JSON array of claim names)
├── one_time_use (boolean)
├── used (boolean)
├── created_by → User

VerificationRequest (PK: UUID)
├── verifier_org → Organization
├── required_credentials (JSON array of type + required_claims)
├── purpose (string)
├── status: pending | completed | expired
├── expires_at
├── qr_code_data (JSON, can be serialized to QR)
├── created_at
└── relationships:
    ├── presentations (reverse) → Presentation
    └── results (reverse) → VerificationResult

Presentation (PK: UUID)
├── verification_request → VerificationRequest
├── holder → User
├── credentials_data (JSON)
│   └── [{credential_id, disclosed_claims}, ...]
├── status: submitted | verified | failed
├── created_at
└── relationships:
    ├── credentials (reverse) → PresentationCredential
    └── result (OneToOne) → VerificationResult

PresentationCredential (M2M join table)
├── presentation → Presentation
├── credential → Credential
├── disclosed_claims (JSON array)

VerificationResult (PK: UUID)
├── presentation (OneToOne) → Presentation
├── verification_request → VerificationRequest
├── verifier_org → Organization
├── verifier_user → User (nullable)
├── status: success | failure
├── verified_claims (JSON, filtered by disclosure)
├── verification_log (JSON array of rule results)
├── created_at
└── **Purpose:** Store final verification outcome & audit trail

AuditLog (PK: UUID)
├── actor → User (nullable)
├── action_type: credential_issued | credential_verified | org_approved | ...
├── target_table (string: Credential, Organization, etc.)
├── target_id (UUID)
├── metadata (JSON)
├── ip_address
├── timestamp (indexed)
└── **Purpose:** Immutable audit trail for compliance
```

---

## Service Layer Patterns

### Service Files by Module

#### Identity Services
- `identity/services/` — User, auth, wallet services

#### Credentials Services
- `credentials/services/issuance_service.py` — Signing & credential creation
- `credentials/services/template_service.py` — Template rendering
- `credentials/services/sharing_service.py` — Credential sharing
- `credentials/services/status_list_service.py` — Revocation status lists

#### Verification Services
- `verification/services/verification_service.py` — Verification orchestration
- `verification/services/engine.py` — Verification rules engine
- `verification/services/presentation_service.py` — Presentation handling
- `verification/services/holder_initiated_service.py` — Holder-initiated flows

#### Audit Services
- `audit/services/logger.py` — Audit logging service

#### Trust Registry Services
- `trust_registry/services.py` — Trust queries & accreditation checks

### Service Pattern: Atomic Transactions

**Example: IssuanceService**

```python
class IssuanceService:
    @transaction.atomic
    def issue_credential(
        self,
        issuer,
        holder,
        organization,
        credential_type,
        credential_data,
        credential_option=None,
        expires_at=None,
        request_id=None,
    ) -> Credential:
        # 1. Validation phase (no DB writes yet)
        if not organization.is_active:
            raise ValueError("Organization is inactive.")
        
        wallet = self._resolve_holder_wallet(holder)
        if not wallet:
            raise ValueError("Holder does not have an active wallet.")
        
        # 2. Fetch verified identity claims
        identity_claims = self._fetch_verified_identity_claims(holder)
        
        # 3. Handle request if provided
        if request_id:
            request_obj = CredentialRequest.objects.filter(id=request_id).first()
            if request_obj is None:
                raise ValueError("Referenced credential request not found.")
            
            # Prepare full claims for signing
            full_claims = {
                **request_obj.identity_claims,
                **request_obj.additional_claims,
                **credential_data,
            }
        else:
            full_claims = {**identity_claims, **credential_data}
        
        # 4. Sign credential JWT (crypto operation, can fail)
        credential_jwt = self._sign_credential(full_claims, organization)
        
        # 5. Database write phase (all-or-nothing)
        credential = Credential.objects.create(
            holder_did=wallet.did,
            issuer_did=organization.organization_did,
            wallet=wallet,
            organization=organization,
            issued_by_user=issuer,
            credential_type=credential_type,
            credential_option=credential_option,
            credential_jwt=credential_jwt,  # encrypted storage
            claims=full_claims,
            status=Credential.Status.ACTIVE,
            expires_at=expires_at,
        )
        
        # 6. Create claim indexes for search
        for claim_key, claim_value in full_claims.items():
            CredentialClaimValue.objects.create(
                credential=credential,
                claim_key=claim_key,
                claim_value=str(claim_value),
                is_verified=(claim_key in identity_claims),
            )
        
        # 7. Mark request as issued (if applicable)
        if request_id and request_obj:
            request_obj.status = CredentialRequest.Status.ISSUED
            request_obj.credential = credential
            request_obj.save()
        
        # 8. Audit log
        self._log_audit(issuer, 'credential_issued', credential.id)
        
        return credential
    
    def _sign_credential(self, claims, organization):
        """Sign credential JWT with organization private key."""
        private_key = decrypt_private_key(organization.private_key_encrypted)
        signature = sign_data(json.dumps(claims), secret=private_key)
        return json.dumps({
            'payload': claims,
            'proof': {'signature': signature, 'type': 'HMAC-SHA256'}
        })
```

---

### Service Pattern: Rule Engine (Verification)

**File:** [backend2/verification/services/engine.py](backend2/verification/services/engine.py)

```python
class VerificationEngine:
    """Modular, testable verification rules."""
    
    def verify(self, credential, context=None):
        """Run all verification rules, return results."""
        context = context or {}
        rules = [
            SignatureRule(credential),
            RevocationRule(credential),
            ExpirationRule(credential),
            IssuerTrustRule(credential, context),
        ]
        return [rule.execute() for rule in rules]

class Rule(ABC):
    def __init__(self, credential):
        self.credential = credential
    
    @abstractmethod
    def execute(self) -> RuleResult:
        pass

class SignatureRule(Rule):
    """Verify credential signature hasn't been tampered with."""
    def execute(self) -> RuleResult:
        try:
            proof = self.credential.proof
            payload = self.credential.payload
            
            # Re-derive signature
            derived_sig = sign_data(
                json.dumps(payload),
                secret=self.credential.organization.private_key_decrypted
            )
            
            is_valid = derived_sig == proof['signature']
            return RuleResult(
                rule_name='signature',
                success=is_valid,
                message='Signature verification passed' if is_valid else 'Signature mismatch'
            )
        except Exception as e:
            return RuleResult(rule_name='signature', success=False, message=str(e))

class RevocationRule(Rule):
    """Check canonical revocation table."""
    def execute(self) -> RuleResult:
        # Query fresh from DB, not cached field
        is_revoked = RevocationRecord.objects.filter(
            credential_id=self.credential.id
        ).exists()
        
        return RuleResult(
            rule_name='revocation',
            success=not is_revoked,
            message='Credential not revoked' if not is_revoked else 'Credential is revoked'
        )

class ExpirationRule(Rule):
    """Check expiration date."""
    def execute(self) -> RuleResult:
        is_expired = self.credential.expires_at <= timezone.now()
        return RuleResult(
            rule_name='expiration',
            success=not is_expired,
            message='Credential not expired' if not is_expired else 'Credential is expired'
        )

class IssuerTrustRule(Rule):
    """Check issuing organization is still trusted."""
    def execute(self) -> RuleResult:
        org = self.credential.organization
        is_trusted = org.is_active and org.trust_level != 'revoked'
        return RuleResult(
            rule_name='issuer_trust',
            success=is_trusted,
            message='Issuer is trusted' if is_trusted else f'Issuer status: {org.status}'
        )

@dataclass
class RuleResult:
    rule_name: str
    success: bool
    message: str
    
    def to_dict(self):
        return {
            'rule': self.rule_name,
            'status': 'pass' if self.success else 'fail',
            'message': self.message
        }
```

---

## Transaction Boundaries & Atomicity

### 1. Issuance Transaction
**File:** [backend2/credentials/services/issuance_service.py](backend2/credentials/services/issuance_service.py)

```python
@transaction.atomic
def issue_credential(...):
    """All-or-nothing credential creation."""
    # 1. Validation (errors raised here prevent any writes)
    # 2. Signing (can fail, no writes yet)
    # 3. Database writes (all committed or all rolled back)
    # 4. Audit log (within same transaction)
```

**Isolation Level:** Django default (database-specific)  
**Failure Scenarios:**
- JWT signing fails → full rollback
- CredentialClaimValue insert fails → full rollback
- Audit log insert fails → full rollback

### 2. Verification Transaction
**File:** [backend2/verification/services/verification_service.py](backend2/verification/services/verification_service.py)

```python
@transaction.atomic
def verify_presentation(...):
    """Create verification result record in atomic transaction."""
    # 1. Run all verification rules (read-only, no writes)
    # 2. Aggregate results
    # 3. Create VerificationResult (atomic write)
    # 4. Log audit event (within transaction)
```

### 3. Request Approval Transaction
**Example Pattern:**

```python
@transaction.atomic
def approve_credential_request(...):
    """Update request status atomically."""
    request_obj.status = CredentialRequest.Status.APPROVED
    request_obj.reviewed_by = issuer
    request_obj.save()
    
    # Log within same transaction
    AuditService.log(issuer, 'request_approved', 'CredentialRequest', request_obj.id)
```

### Idempotency & Re-attempts

**Pattern: Credential Issuance Idempotency**
```python
if request_id:
    request_obj = CredentialRequest.objects.filter(id=request_id).first()
    # If already issued, return existing credential (re-attempt safe)
    if request_obj.status == CredentialRequest.Status.ISSUED and request_obj.credential:
        return request_obj.credential
```

---

## Error Handling Patterns

### 1. Validation Error (400 Bad Request)
```python
class CredentialIssueView(APIView):
    def post(self, request):
        serializer = CredentialIssueSerializer(data=request.data)
        try:
            serializer.is_valid(raise_exception=True)
        except Exception as e:
            return Response(
                {"error": str(e), "details": serializer.errors},
                status=status.HTTP_400_BAD_REQUEST
            )
```

### 2. Business Logic Error (400 Bad Request)
```python
try:
    credential = service.issue_credential(...)
except ValueError as exc:
    # Business validation failed
    return Response(
        {"error": str(exc)},
        status=status.HTTP_400_BAD_REQUEST
    )
except Exception as exc:
    # Unexpected error
    import traceback
    traceback.print_exc()
    return Response(
        {"error": f"Unexpected error: {str(exc)}"},
        status=status.HTTP_500_INTERNAL_SERVER_ERROR
    )
```

### 3. Permission Error (403 Forbidden)
```python
permission_classes = [IsAuthenticated, IsIssuer]

# Automatic 403 if permission denied by DRF
```

### 4. Not Found Error (404 Not Found)
```python
try:
    holder = User.objects.get(id=holder_id)
except User.DoesNotExist:
    return Response(
        {"error": "Holder not found"},
        status=status.HTTP_404_NOT_FOUND
    )
```

### 5. Conflict Error (409 Conflict)
```python
# Duplicate national_id
try:
    user = User.objects.create(national_id=national_id, ...)
except IntegrityError:
    return Response(
        {"error": "National ID already registered"},
        status=status.HTTP_409_CONFLICT
    )
```

### 6. Authentication Error (401 Unauthorized)
```python
# Invalid OTP
if otp != fetched_otp:
    return Response(
        {"error": "Invalid OTP"},
        status=status.HTTP_401_UNAUTHORIZED
    )
```

### 7. Service Unavailable (503)
```python
try:
    nid_result = nid_service.verify_otp(otp_session_id, otp)
except ConnectionError:
    return Response(
        {"error": "NID service unavailable"},
        status=status.HTTP_503_SERVICE_UNAVAILABLE
    )
```

---

## Middleware & Decorators

### Configured Middleware
**File:** [backend2/digital_wallet/settings/base.py](backend2/digital_wallet/settings/base.py)

```python
MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'corsheaders.middleware.CorsMiddleware',           # CORS support
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',       # CSRF protection
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',  # X-Frame-Options
]

CORS_ALLOW_ALL_ORIGINS = True  # Adjust for production
CORS_ALLOW_CREDENTIALS = True
```

### Custom Decorators

#### 1. @transaction.atomic
```python
from django.db import transaction

@transaction.atomic
def issue_credential(...):
    """Ensures all database operations succeed or fail together."""
    pass
```

#### 2. @api_view(['POST', 'GET'])
```python
from rest_framework.decorators import api_view

@api_view(['POST'])
@permission_classes([IsAuthenticated, IsIssuer])
def approve_credential_request_view(request, pk):
    pass
```

#### 3. @extend_schema (drf-spectacular)
```python
from drf_spectacular.utils import extend_schema

@extend_schema(
    request=CredentialIssueSerializer,
    responses={201: CredentialSerializer},
)
class CredentialIssueView(APIView):
    pass
```

#### 4. @permission_classes
```python
from rest_framework.permissions import IsAuthenticated
from identity.permissions import IsIssuer

class CredentialIssueView(APIView):
    permission_classes = [IsAuthenticated, IsIssuer]
```

---

## Detailed Endpoint Specifications

### Endpoint Template: Holder Registers

| Aspect | Value |
|--------|-------|
| **HTTP Method** | POST |
| **Endpoint** | `/api/auth/holder/register/` |
| **Name** | holder-register |
| **Authentication** | None (public) |
| **Permission Classes** | None |

#### Request Format
```json
{
  "national_id": "NID-123456",
  "otp": "123456",
  "phone_number": "555-1234"
}
```

#### Request Validation
- `national_id`: required, format: NID-XXXXXX
- `otp`: required, 6 digits
- `phone_number`: optional

#### Business Logic Steps
1. Call NID service to verify OTP
2. If valid, fetch holder identity from NID registry
3. Create User record (role='holder', national_id_verified=true)
4. Create HolderIdentity from NID data
5. Create default Wallet
6. Generate JWT access + refresh tokens
7. Log audit event

#### Response Format (201 Created)
```json
{
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "email": null,
  "national_id": "NID-123456",
  "role": "holder",
  "access": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "holder_profile": {
    "full_name": "John Doe",
    "dob": "1990-05-15",
    "fayda_sub": "NID_123456",
    "photo": "base64:..."
  }
}
```

#### Error Scenarios
| Scenario | Status | Response |
|----------|--------|----------|
| National ID not found | 404 | `{"error": "National ID not found in registry"}` |
| OTP expired | 400 | `{"error": "OTP has expired"}` |
| OTP mismatch | 401 | `{"error": "Invalid OTP"}` |
| Duplicate NID | 409 | `{"error": "National ID already registered"}` |
| NID service down | 503 | `{"error": "NID service unavailable"}` |

#### Database Operations
```sql
BEGIN TRANSACTION;
  INSERT INTO identity_user (id, email, national_id, role, national_id_verified, ...)
    VALUES (uuid(), NULL, 'NID-123456', 'holder', true, ...);
  
  INSERT INTO identity_holderidentity (id, user_id, fayda_sub, full_name, dob, ...)
    VALUES (uuid(), user_id, 'NID_123456', 'John Doe', '1990-05-15', ...);
  
  INSERT INTO identity_wallet (id, holder_id, wallet_address, is_active, ...)
    VALUES (uuid(), user_id, '0x...', true, ...);
  
  INSERT INTO audit_logs (actor_id, action_type, target_table, target_id, ...)
    VALUES (NULL, 'holder_registered', 'User', user_id, ...);
COMMIT;
```

---

### Endpoint Template: Issue Credential

| Aspect | Value |
|--------|-------|
| **HTTP Method** | POST |
| **Endpoint** | `/api/credentials/issuer/credentials/issue/` |
| **Name** | issuer-credential-issue |
| **Authentication** | JWT Bearer token |
| **Permission Classes** | IsAuthenticated, IsIssuer |

#### Request Format
```json
{
  "request_id": "550e8400-e29b-41d4-a716-446655440000",
  "holder_id": "550e8400-e29b-41d4-a716-446655440001",
  "organization_id": "550e8400-e29b-41d4-a716-446655440002",
  "credential_type_id": "550e8400-e29b-41d4-a716-446655440003",
  "credential_data": {
    "employer": "XYZ Corp",
    "position": "Senior Engineer",
    "start_date": "2023-01-15"
  },
  "expires_at": "2025-05-11T23:59:59Z"
}
```

#### Request Validation
- `holder_id` OR inferred from `request_id`
- `organization_id` OR inferred from `request_id`
- `credential_type_id` required
- `credential_data` required (JSON object)
- `expires_at` optional (default: +365 days)
- `request_id` optional (links to CredentialRequest)

#### Business Logic Steps
1. Resolve holder, organization, credential type from IDs
2. Fetch verified identity claims from HolderIdentity
3. If request_id: validate request status and merge claims
4. Validate issuer is org member
5. Validate org type authorization
6. Sign credential JWT with org private key
7. Create Credential record (atomic transaction)
8. Create CredentialClaimValue rows for search
9. If request_id: mark request as ISSUED
10. Log audit event

#### Response Format (201 Created)
```json
{
  "credential_id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "issued",
  "holder": {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "email": "holder@example.com",
    "national_id": "NID-123456",
    "full_name": "John Doe"
  },
  "rendered_svg": "<svg>...</svg>"
}
```

#### Error Scenarios
| Scenario | Status | Response |
|----------|--------|----------|
| Holder not found | 404 | `{"error": "Holder not found"}` |
| Organization not found | 404 | `{"error": "Organization not found"}` |
| Organization inactive | 400 | `{"error": "Organization is inactive"}` |
| Org type not authorized | 400 | `{"error": "Organization type not authorized..."}` |
| Request not found | 404 | `{"error": "Referenced credential request not found"}` |
| Request already issued | 409 | `{"error": "Request already has associated credential"}` |
| Holder not NID verified | 403 | `{"error": "Holder national ID not verified"}` |
| Issuer not org member | 403 | `{"error": "Issuer is not member of organization"}` |
| Invalid credential type | 404 | `{"error": "Credential type not found"}` |
| Expired date in past | 400 | `{"error": "Expiration date cannot be in the past"}` |

#### Database Operations
```sql
BEGIN TRANSACTION;
  INSERT INTO credentials_credential (
    id, holder_did, issuer_did, wallet_id, organization_id, issued_by_user_id,
    credential_type_id, credential_jwt, claims, status, issued_at, expires_at, ...
  ) VALUES (...);
  
  INSERT INTO credentials_credentialclaimvalue (credential_id, claim_key, claim_value, is_verified)
    VALUES 
      (cred_id, 'name', 'John Doe', true),
      (cred_id, 'employer', 'XYZ Corp', false),
      (cred_id, 'position', 'Senior Engineer', false),
      ...;
  
  UPDATE credential_requests 
    SET status='issued', credential_id=cred_id, updated_at=now()
    WHERE id=request_id;
  
  INSERT INTO audit_logs (actor_id, action_type, target_table, target_id, metadata)
    VALUES (issuer_id, 'credential_issued', 'Credential', cred_id, {...});
COMMIT;
```

---

### Endpoint Template: Verify Credential

| Aspect | Value |
|--------|-------|
| **HTTP Method** | POST |
| **Endpoint** | `/api/verification/` |
| **Name** | verification-create |
| **Authentication** | JWT Bearer token (or API key) |
| **Permission Classes** | IsAuthenticated, IsVerifier |

#### Request Format
```json
{
  "presentation_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

#### Request Validation
- `presentation_id`: required, valid UUID

#### Business Logic Steps
1. Fetch presentation and all credentials within
2. For each credential:
   a. Verify signature (HMAC)
   b. Check revocation status (canonical table)
   c. Verify not expired
   d. Verify issuer is active
3. Aggregate results (all passed → SUCCESS, any failed → FAILURE)
4. Create VerificationResult record
5. Log audit event

#### Response Format (201 Created)
```json
{
  "result_id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "success",
  "is_valid": true,
  "verified_claims": {
    "name": "John Doe",
    "employer": "XYZ Corp"
  },
  "verification_log": [
    {
      "credential_id": "550e8400-e29b-41d4-a716-446655440001",
      "credential_type": "Employment Certificate",
      "issuer": "Company HR",
      "checks": [
        {
          "rule": "signature",
          "status": "pass",
          "message": "Signature verification passed"
        },
        {
          "rule": "revocation",
          "status": "pass",
          "message": "Credential not revoked"
        },
        {
          "rule": "expiration",
          "status": "pass",
          "message": "Credential not expired"
        },
        {
          "rule": "issuer_trust",
          "status": "pass",
          "message": "Issuer is trusted"
        }
      ]
    }
  ],
  "created_at": "2024-05-11T10:30:00Z"
}
```

#### Error Scenarios
| Scenario | Status | Response |
|----------|--------|----------|
| Presentation not found | 404 | `{"error": "Presentation does not exist"}` |
| Presentation empty | 400 | `{"error": "Presentation contains no credentials"}` |
| Credential signature invalid | 200 | Result with `is_valid: false` |
| Credential revoked | 200 | Result with `is_valid: false` |
| Credential expired | 200 | Result with `is_valid: false` |
| Issuer inactive | 200 | Result with `is_valid: false` |
| Unauthorized to verify | 403 | `{"error": "Not authorized to verify this presentation"}` |

#### Database Operations
```sql
BEGIN TRANSACTION;
  -- Query existing (read-only)
  SELECT * FROM verification_presentations WHERE id=presentation_id;
  SELECT * FROM verification_presentation_credentials WHERE presentation_id=...;
  SELECT * FROM credentials_credential WHERE id IN (...);
  
  -- Revocation check (fresh query)
  SELECT * FROM credentials_revocation WHERE credential_id IN (...);
  
  -- Write result
  INSERT INTO verification_verificationresult (
    presentation_id, verification_request_id, verifier_org_id, verifier_user_id,
    status, verified_claims, verification_log, created_at
  ) VALUES (...);
  
  INSERT INTO audit_logs (actor_id, action_type, target_table, target_id, metadata)
    VALUES (verifier_id, 'credential_verified', 'VerificationResult', result_id, {...});
COMMIT;
```

---

## Summary: Key Flows & Query Patterns

### Most Common Query Patterns

#### 1. Fetch Credentials by Wallet (Holder's Perspective)
```python
credentials = Credential.objects.filter(
    wallet__holder_id=holder_id,
    status=Credential.Status.ACTIVE
).select_related('credential_type', 'organization')
```

#### 2. Fetch Credentials Issued by Organization
```python
credentials = Credential.objects.filter(
    organization_id=org_id
).select_related('organization', 'issued_by_user', 'wallet__holder')
```

#### 3. Search Credentials by Claim Value
```python
# Enable holders to find "all credentials mentioning 'employer: ABC Corp'"
credentials = Credential.objects.filter(
    claim_values__claim_key='employer',
    claim_values__claim_value='ABC Corp',
    wallet__holder_id=holder_id
).distinct()
```

#### 4. Fetch Credential Requests for Issuer Organization
```python
requests = CredentialRequest.objects.filter(
    organization_id=org_id
).select_related('holder', 'credential_type', 'reviewed_by').order_by('-created_at')
```

#### 5. Fetch Active Verification Requests
```python
requests = VerificationRequest.objects.filter(
    status='pending',
    expires_at__gt=timezone.now()
).select_related('verifier_org')
```

### Performance Considerations

1. **Prefetch:** Use `select_related()` + `prefetch_related()` to reduce queries
2. **Indexing:** Indexes on foreign keys, `status`, `created_at`, `claim_key`
3. **Pagination:** Default 20 results per page via `PageNumberPagination`
4. **Caching:** No explicit caching layer shown; may be added at reverse-proxy level

---

## Conclusion

This backend implements a **multi-role Digital Credential Wallet** with:

✅ **Core Operations:** Holder registration → Credential issuance → Verification  
✅ **Multi-role Support:** Holders, Issuers, Verifiers, Admins  
✅ **Security:** JWT auth, role-based permissions, atomic transactions, audit logs  
✅ **Flexibility:** Public sharing links, verifier registrations, bulk issuance  
✅ **Compliance:** Immutable audit trail, revocation support, transaction boundaries

All flows follow consistent patterns:
- **Validation → Transformation → Atomic DB Write → Audit Log**
- **Rule Engine:** Modular, testable verification rules
- **Error Handling:** Explicit status codes, detailed error messages
- **Authentication:** JWT with refresh tokens, role-based access control
