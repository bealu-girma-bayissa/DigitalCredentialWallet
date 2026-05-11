# Digital Credential Wallet - Complete API Routes Map

**Generated:** May 11, 2026  
**Backend Version:** Django REST Framework  
**Main URL Configuration:** `/backend2/digital_wallet/urls.py`

---

## Table of Contents
1. [Root & Authentication](#root--authentication)
2. [Identity Module](#identity-module-apiv1)
3. [Organizations Module](#organizations-module-apiorganizations)
4. [DIDs Module](#dids-module-apidids)
5. [Credentials Module](#credentials-module-apiv1)
6. [Verification Module](#verification-module-apiverification)
7. [Trust Registry Module](#trust-registry-module-apitrust-registry)
8. [Audit Module](#audit-module-apiaudit-logs)
9. [Admin Portal Module](#admin-portal-module-apiadmin)
10. [API Documentation](#api-documentation)

---

## Root & Authentication

### Base Endpoints
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET/POST` | `/admin/` | Django Admin Interface |
| `POST` | `/api/token/refresh/` | Refresh JWT Token |

---

## Identity Module (`/api/v1`)

### Authentication & Registration
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `POST` | `/api/auth/login/` | User login |
| `POST` | `/api/auth/logout/` | User logout |
| `POST` | `/api/auth/forgot-password/` | Initiate password reset |
| `POST` | `/api/auth/reset-password/` | Complete password reset |
| `POST` | `/api/auth/change-password/` | Change password for logged-in user |

### Holder Registration (National ID + OTP)
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `POST` | `/api/auth/holder/request-otp/` | Request OTP for holder registration |
| `POST` | `/api/auth/holder/register/` | Register holder with OTP verification |
| `POST` | `/api/auth/holder/web/register/` | Register holder via web interface |
| `GET` | `/api/auth/holder/check-status/` | Check holder registration status |
| `GET` | `/api/auth/holder/profile/` | Get holder profile |

### Legacy Endpoints (Backward Compatibility)
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `POST` | `/api/auth/register-holder/` | Legacy holder registration |
| `POST` | `/api/auth/register-user/` | Register base user |

### User Profile & Management
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET/PATCH` | `/api/users/profile/` | Get/update user profile |
| `GET` | `/api/users/manage/` | List users (admin) |
| `GET/PATCH` | `/api/users/manage/<uuid:pk>/` | Get/update specific user (admin) |

### Mobile & Device Authentication
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `POST` | `/api/sync/` | Sync mobile data |
| `POST` | `/api/auth/device/` | Device authentication |
| `POST` | `/api/auth/mobile/register/` | Register mobile holder |
| `POST` | `/api/auth/mobile/challenge/` | Get DID auth challenge |
| `POST` | `/api/auth/mobile/verify/` | Verify DID auth response |

### Wallets & DIDs
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET` | `/api/wallets/` | List wallets |
| `POST` | `/api/wallets/create/` | Create wallet |
| `GET/PATCH/DELETE` | `/api/wallets/<uuid:pk>/` | Get/update/delete wallet |
| `GET` | `/api/dids/` | List DIDs |

### Registration Steps
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET` | `/api/registration/status/` | Get registration status |
| `POST` | `/api/registration/reset/` | Reset registration |

### Admin Holder Management
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET` | `/api/admin/holders/search/` | Search holder by national ID |
| `POST` | `/api/admin/holders/<uuid:user_id>/activate/` | Activate holder |
| `POST` | `/api/admin/holders/<uuid:user_id>/deactivate/` | Deactivate holder |

### National ID Integration
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `POST` | `/api/nid/initiate/` | Initiate NID verification |
| `POST` | `/api/nid/verify/` | Verify NID with OTP |

### Roles
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET` | `/api/roles/` | List available roles |

---

## Organizations Module (`/api/organizations`)

### Organization Registration Landing Pages
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET` | `/api/organizations/register/issuer/landing/` | Issuer registration landing page |
| `GET` | `/api/organizations/register/verifier/landing/` | Verifier registration landing page |

### Organization Registration Flow
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `POST` | `/api/organizations/register/account-creation/` | Create account during registration |
| `POST` | `/api/organizations/register/organization-details/` | Submit organization details |
| `POST` | `/api/organizations/register/use-case/` | Define use case |
| `POST` | `/api/organizations/register/authorization/` | Confirm authorization |
| `POST` | `/api/organizations/register/upload-document/` | Upload supporting documents |
| `POST` | `/api/organizations/register/submit-application/` | Submit registration application |
| `GET` | `/api/organizations/register/status/<uuid:organization_id>/` | Check registration status |
| `GET` | `/api/organizations/register/types/` | Get available organization types |

### Admin Organization Management
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET` | `/api/organizations/admin/organizations/pending-list/` | List pending organizations |
| `GET` | `/api/organizations/admin/organizations/verifier-list/` | List verifier organizations |
| `GET` | `/api/organizations/admin/organizations/issuer-list/` | List issuer organizations |
| `GET` | `/api/organizations/admin/organizations/<uuid:pk>/detail/` | Get organization details |
| `POST` | `/api/organizations/admin/organizations/<uuid:pk>/approve/` | Approve organization |
| `POST` | `/api/organizations/admin/organizations/<uuid:pk>/reject/` | Reject organization |
| `GET/POST` | `/api/organizations/admin/organizations/<uuid:pk>/members/` | List/add organization members |
| `GET/PATCH/DELETE` | `/api/organizations/admin/organizations/<uuid:pk>/members/<uuid:user_id>/` | Manage specific member |

### Organization Type Management
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET/POST` | `/api/organizations/types/` | List/create organization types |
| `GET/PATCH/DELETE` | `/api/organizations/types/<uuid:pk>/` | Get/update/delete organization type |

### Organization Management
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET/POST` | `/api/organizations/` | List/create organizations |
| `GET/PATCH/DELETE` | `/api/organizations/<uuid:pk>/` | Get/update/delete organization |
| `GET` | `/api/organizations/<uuid:pk>/stats/` | Get organization statistics |

### Issuer Profile Management (Phase 2A)
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET/PATCH` | `/api/organizations/issuer/profile/` | Get/update issuer profile |
| `GET/POST` | `/api/organizations/issuer/signatories/` | List/create signatories |
| `PATCH/DELETE` | `/api/organizations/issuer/signatories/<uuid:pk>/` | Update/delete signatory |
| `POST` | `/api/organizations/issuer/signatories/<uuid:pk>/set-primary/` | Set primary signatory |

---

## DIDs Module (`/api/dids`)

### DID Management
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET/POST` | `/api/dids/` | List/create DIDs |
| `GET/PATCH/DELETE` | `/api/dids/<uuid:pk>/` | Get/update/delete DID |

*Note: Uses DefaultRouter, so these are automatically generated for standard CRUD operations*

---

## Credentials Module (`/api/credentials`)

### Public Endpoints (No Authentication Required)
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET` | `/api/credentials/types/` | Get credential types (public) |
| `GET` | `/api/credentials/share/<str:share_token>/` | Get shared credential |
| `POST` | `/api/credentials/share/<str:share_token>/verify/` | Verify shared credential |
| `GET` | `/api/credentials/share/<str:share_token>/qr/` | Get credential QR code |
| `POST` | `/api/credentials/share/scan/` | Scan credential QR code |

### Template Management (Issuer)
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET/POST` | `/api/credentials/issuer/templates/` | List/create credential templates |
| `GET/PATCH/DELETE` | `/api/credentials/issuer/templates/<uuid:pk>/` | Get/update/delete template |
| `POST` | `/api/credentials/issuer/templates/<uuid:pk>/preview/` | Preview template rendering |
| `GET/POST` | `/api/credentials/issuer/templates/<uuid:template_id>/fields/` | List/create template fields |
| `PATCH/DELETE` | `/api/credentials/issuer/templates/<uuid:template_id>/fields/<uuid:pk>/` | Update/delete template field |

### Legacy Template Endpoints
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET/POST` | `/api/credentials/issuer/templates-legacy/` | List/create templates (legacy) |
| `GET` | `/api/credentials/issuer/templates-legacy/<uuid:pk>/` | Get template (legacy) |
| `POST` | `/api/credentials/issuer/templates-legacy/<uuid:pk>/preview/` | Preview template (legacy) |
| `POST` | `/api/credentials/issuer/bulk/validate/` | Validate bulk upload |
| `POST` | `/api/credentials/issuer/bulk/upload/` | Perform bulk upload |

### Issuer Credential Type Management
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET/POST` | `/api/credentials/issuer/credential-types/` | List/create credential types |
| `GET/PATCH/DELETE` | `/api/credentials/issuer/credential-types/<uuid:pk>/` | Get/update/delete credential type |
| `GET/POST` | `/api/credentials/issuer/credential-types/<uuid:type_id>/options/` | List/create type options |

### Issuer Credential Options
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET/POST` | `/api/credentials/issuer/credential-options/` | List/create credential options |
| `GET/PATCH/DELETE` | `/api/credentials/issuer/credential-options/<uuid:option_id>/` | Get/update/delete option |

### Issuer Credential Issuance & Management
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `POST` | `/api/credentials/issuer/credentials/issue/` | Issue credential |
| `GET` | `/api/credentials/issuer/credentials/stats/` | Get credential statistics |
| `GET` | `/api/credentials/issuer/credentials/` | List credentials |
| `GET` | `/api/credentials/issuer/credentials/<uuid:pk>/` | Get credential details |
| `POST` | `/api/credentials/issuer/credentials/<uuid:pk>/revoke/` | Revoke credential |

### Issuer Credential Request Management
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET/POST` | `/api/credentials/issuer/requests/` | List/create credential requests |
| `GET` | `/api/credentials/issuer/requests/<uuid:pk>/` | Get request details |
| `PATCH` | `/api/credentials/issuer/requests/<uuid:pk>/status/` | Update request status |
| `POST` | `/api/credentials/issuer/requests/<uuid:pk>/approve/` | Approve request |
| `POST` | `/api/credentials/issuer/requests/<uuid:pk>/reject/` | Reject request |

### Holder Request Catalog
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET` | `/api/credentials/holder/request-catalog/` | Get available credential requests |

### Holder Credential Management
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET` | `/api/credentials/holder/credentials/` | List holder credentials |
| `GET` | `/api/credentials/holder/credentials/<uuid:pk>/` | Get credential details |
| `GET` | `/api/credentials/holder/credentials/<uuid:pk>/render/` | Render credential for display |
| `POST` | `/api/credentials/holder/requests/` | Create credential request |
| `GET` | `/api/credentials/holder/requests/history/` | Get request history |

### Holder Credential Sharing Management
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `POST` | `/api/credentials/holder/sharing/enable/` | Enable credential sharing |
| `POST` | `/api/credentials/holder/sharing/disable/` | Disable credential sharing |
| `GET` | `/api/credentials/holder/sharing/link/` | Get share link |
| `GET` | `/api/credentials/holder/sharing/stats/` | Get sharing statistics |

### Template-Based Issuance
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `POST` | `/api/credentials/issuer/templates/<uuid:template_id>/issue/` | Issue credential from template |
| `POST` | `/api/credentials/issuer/templates/<uuid:template_id>/bulk-validate/` | Validate bulk issuance data |
| `POST` | `/api/credentials/issuer/templates/<uuid:template_id>/bulk-issue/` | Issue credentials in bulk |

### Issuance Management
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET` | `/api/credentials/issuer/issuance/credentials/` | List issued credentials |
| `GET` | `/api/credentials/issuer/issuance/credentials/<uuid:credential_id>/` | Get issued credential details |
| `POST` | `/api/credentials/issuer/issuance/credentials/<uuid:credential_id>/revoke/` | Revoke issued credential |
| `POST` | `/api/credentials/issuer/issuance/credentials/<uuid:credential_id>/expire/` | Mark credential as expired |
| `POST` | `/api/credentials/issuer/issuance/credentials/<uuid:credential_id>/set-expiry/` | Set custom expiry date |

### Issuance Statistics
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET` | `/api/credentials/issuer/stats/organization/` | Get organization issuance stats |
| `GET` | `/api/credentials/issuer/stats/templates/<uuid:template_id>/` | Get template-specific stats |
| `GET` | `/api/credentials/issuer/stats/bulk-jobs/` | Get bulk job statistics |
| `GET` | `/api/credentials/issuer/stats/holders/` | Get holder statistics |
| `GET` | `/api/credentials/issuer/stats/revocations/` | Get revocation statistics |
| `GET` | `/api/credentials/issuer/stats/performance/` | Get performance metrics |

### Holder Credential Management (Mobile & Web)
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET` | `/api/credentials/holder/my-credentials/` | List holder's credentials |
| `GET` | `/api/credentials/holder/my-credentials/<uuid:pk>/` | Get credential details |
| `GET` | `/api/credentials/holder/my-credentials/<uuid:pk>/download/` | Download credential |
| `GET` | `/api/credentials/holder/my-credentials/<uuid:pk>/verification-activity/` | Get verification activity |
| `GET` | `/api/credentials/holder/my-credentials/stats/` | Get holder credential stats |
| `GET` | `/api/credentials/holder/my-credentials/verification-summary/` | Get verification summary |

---

## Verification Module (`/api/verification`)

### Verifier Registration & Profile (Role 4A - Registered Verifier)
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `POST` | `/api/verification/verifier/register/` | Register as verifier |
| `GET` | `/api/verification/verifier/profile/` | Get verifier profile |
| `PATCH` | `/api/verification/verifier/profile/update/` | Update verifier profile |
| `GET` | `/api/verification/verifier/dashboard/` | Get verifier dashboard |

### Verification History (Role 4A - Registered Verifier)
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET` | `/api/verification/verifier/history/list/` | List verification history |
| `GET` | `/api/verification/verifier/history/detail/` | Get verification detail |
| `GET` | `/api/verification/verifier/history/search/` | Search verification history |
| `GET` | `/api/verification/verifier/history/statistics/` | Get verification statistics |

### Public Verification (Role 4B - Guest Verifier)
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `POST` | `/api/verification/public/verify/` | Verify credential (public/no auth) |
| `GET` | `/api/verification/public/verify-by-token/` | Verify by token (public) |

### Holder-Initiated Verification
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `POST` | `/api/verification/holder/generate/` | Generate presentation for verification |
| `POST` | `/api/verification/verifier/scan/` | Scan presentation QR |
| `GET` | `/api/verification/holder/history/` | Get holder verification history |
| `GET` | `/api/verification/verifier/verified-holders/` | List verified holders |
| `GET` | `/api/verification/verifier/verified-holders/<uuid:pk>/` | Get verified holder details |

### Verification Requests
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET/POST` | `/api/verification/requests/` | List/create verification requests |
| `GET` | `/api/verification/requests/<uuid:pk>/` | Get request details |

### Presentations
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET/POST` | `/api/verification/presentations/` | List/create presentations |
| `GET` | `/api/verification/presentations/<uuid:pk>/` | Get presentation details |

### Verification Results
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `POST` | `/api/verification/` | Create verification (trigger verification) |
| `GET` | `/api/verification/results/` | List verification results |
| `GET` | `/api/verification/results/<uuid:pk>/` | Get verification result details |
| `GET` | `/api/verification/results/<uuid:pk>/summary/` | Get verification summary |
| `POST` | `/api/verification/verify/<uuid:presentation_id>/` | Verify specific presentation |

### Verification Analytics
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET` | `/api/verification/analytics/summary/` | Get analytics summary |
| `GET` | `/api/verification/analytics/trends/` | Get verification trends |

### Bulk Verification
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `POST` | `/api/verification/bulk/` | Create bulk verification job |
| `GET` | `/api/verification/bulk/<str:job_id>/` | Get bulk job details |
| `GET` | `/api/verification/bulk/<str:job_id>/results/` | Get bulk job results |

### QR Code Generation
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET` | `/api/verification/requests/<uuid:pk>/qr/` | Generate QR code for request |
| `GET` | `/api/verification/requests/<uuid:pk>/qr/download/` | Download QR code |

### API Key Management
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET/POST` | `/api/verification/verifier/api-keys/` | List/create API keys |
| `GET/PATCH/DELETE` | `/api/verification/verifier/api-keys/<uuid:pk>/` | Get/update/delete API key |
| `GET` | `/api/verification/verifier/api-keys/<uuid:pk>/usage/` | Get API key usage stats |
| `POST` | `/api/verification/verifier/api-keys/<uuid:pk>/regenerate/` | Regenerate API key |

### Credential Verification ViewSet (Auto-generated routes)
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET` | `/api/verification/credentials/` | List credential verifications |
| `POST` | `/api/verification/credentials/` | Create credential verification |
| `GET` | `/api/verification/credentials/<uuid:pk>/` | Get credential verification |
| `PATCH` | `/api/verification/credentials/<uuid:pk>/` | Update credential verification |
| `DELETE` | `/api/verification/credentials/<uuid:pk>/` | Delete credential verification |

### Verifier Profile ViewSet (Auto-generated routes)
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET` | `/api/verification/verifier/profile/` | List verifier profiles |
| `POST` | `/api/verification/verifier/profile/` | Create verifier profile |
| `GET` | `/api/verification/verifier/profile/<uuid:pk>/` | Get verifier profile |
| `PATCH` | `/api/verification/verifier/profile/<uuid:pk>/` | Update verifier profile |
| `DELETE` | `/api/verification/verifier/profile/<uuid:pk>/` | Delete verifier profile |

### Verification History ViewSet (Auto-generated routes)
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET` | `/api/verification/verifier/history/` | List verification histories |
| `POST` | `/api/verification/verifier/history/` | Create verification history |
| `GET` | `/api/verification/verifier/history/<uuid:pk>/` | Get verification history |
| `PATCH` | `/api/verification/verifier/history/<uuid:pk>/` | Update verification history |
| `DELETE` | `/api/verification/verifier/history/<uuid:pk>/` | Delete verification history |

### Public Verification ViewSet (Auto-generated routes)
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET` | `/api/verification/public/` | List public verifications |
| `POST` | `/api/verification/public/` | Create public verification |
| `GET` | `/api/verification/public/<uuid:pk>/` | Get public verification |
| `PATCH` | `/api/verification/public/<uuid:pk>/` | Update public verification |
| `DELETE` | `/api/verification/public/<uuid:pk>/` | Delete public verification |

---

## Trust Registry Module (`/api/trust-registry`)

### Issuer Accreditations
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET/POST` | `/api/trust-registry/issuer-accreditations/` | List/create issuer accreditations |
| `GET/PATCH/DELETE` | `/api/trust-registry/issuer-accreditations/<uuid:pk>/` | Get/update/delete accreditation |

### Credential Type Authorizations
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET/POST` | `/api/trust-registry/credential-type-authorizations/` | List/create credential type authorizations |
| `GET/PATCH/DELETE` | `/api/trust-registry/credential-type-authorizations/<uuid:pk>/` | Get/update/delete authorization |

### Verifier Authorizations
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET/POST` | `/api/trust-registry/verifier-authorizations/` | List/create verifier authorizations |
| `GET/PATCH/DELETE` | `/api/trust-registry/verifier-authorizations/<uuid:pk>/` | Get/update/delete verifier auth |

### Trust Registry Queries
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET/POST` | `/api/trust-registry/query/` | List/create trust registry queries |
| `GET/PATCH/DELETE` | `/api/trust-registry/query/<uuid:pk>/` | Get/update/delete query |

*Note: All endpoints use DefaultRouter for standard CRUD operations*

---

## Audit Module (`/api/audit-logs`)

### Audit Logs
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET` | `/api/audit-logs/logs/` | List all audit logs |
| `GET` | `/api/audit-logs/logs/users/<uuid:user_id>/` | Get audit logs for specific user |
| `GET` | `/api/audit-logs/logs/credentials/<uuid:credential_id>/` | Get audit logs for specific credential |
| `GET` | `/api/audit-logs/logs/<uuid:pk>/` | Get specific audit log entry |

---

## Admin Portal Module (`/api/admin`)

### Dashboard
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET` | `/api/admin/dashboard/` | Get admin dashboard |

### Issuer Management
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET` | `/api/admin/issuers/` | List issuers |
| `GET/PATCH` | `/api/admin/issuers/<uuid:pk>/` | Get/update issuer |
| `POST` | `/api/admin/issuers/<uuid:pk>/approve/` | Approve issuer |
| `POST` | `/api/admin/issuers/<uuid:pk>/revoke/` | Revoke issuer |

### Credential Management
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET` | `/api/admin/credentials/` | List all credentials |
| `GET` | `/api/admin/credentials/stats/` | Get credential statistics |

### Verification Logs
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET` | `/api/admin/verifications/` | List verification logs |
| `GET` | `/api/admin/verifications/stats/` | Get verification statistics |

### User Management
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET` | `/api/admin/users/` | List users |
| `POST` | `/api/admin/users/<uuid:pk>/suspend/` | Suspend user |
| `POST` | `/api/admin/users/<uuid:pk>/reactivate/` | Reactivate user |
| `GET` | `/api/admin/users/stats/` | Get user statistics |

### Platform Statistics
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET` | `/api/admin/platform-stats/` | Get platform statistics |

### Admin Profile & Settings
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET/PATCH` | `/api/admin/profile/` | Get/update admin profile |
| `POST` | `/api/admin/password/change/` | Change admin password |

### Admin Notification Preferences
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET/PATCH` | `/api/admin/notifications/preferences/` | Get/update notification preferences |

### Security Settings
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET/PATCH` | `/api/admin/security/settings/` | Get/update security settings |
| `GET` | `/api/admin/security/sessions/` | Get active sessions |
| `POST` | `/api/admin/2fa/enable/` | Enable 2FA |
| `POST` | `/api/admin/2fa/verify/` | Verify 2FA |
| `POST` | `/api/admin/2fa/disable/` | Disable 2FA |

### Reports
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET` | `/api/admin/reports/overview/` | Get overview report |
| `GET` | `/api/admin/reports/issuers/` | Get issuer metrics |
| `GET` | `/api/admin/reports/credentials/` | Get credential metrics |
| `GET` | `/api/admin/reports/verifications/` | Get verification metrics |
| `GET` | `/api/admin/reports/users/` | Get user metrics |
| `POST` | `/api/admin/reports/<str:report_type>/export/` | Export report |

### Admin Notifications (ViewSet)
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET/POST` | `/api/admin/notifications/` | List/create notifications |
| `GET/PATCH/DELETE` | `/api/admin/notifications/<uuid:pk>/` | Get/update/delete notification |

### Admin Audit Logs (ViewSet)
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET/POST` | `/api/admin/audit-logs/` | List/create audit logs |
| `GET/PATCH/DELETE` | `/api/admin/audit-logs/<uuid:pk>/` | Get/update/delete audit log |

### User Notifications (ViewSet)
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET/POST` | `/api/admin/user-notifications/` | List/create user notifications |
| `GET/PATCH/DELETE` | `/api/admin/user-notifications/<uuid:pk>/` | Get/update/delete user notification |

### Notification Recipients (ViewSet)
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET/POST` | `/api/admin/notification-recipients/` | List/create recipients |
| `GET/PATCH/DELETE` | `/api/admin/notification-recipients/<uuid:pk>/` | Get/update/delete recipient |

---

## API Documentation

### Schema & Documentation
| HTTP Method | Endpoint | Purpose |
|-------------|----------|---------|
| `GET` | `/api/schema/` | OpenAPI schema (Spectacular) |
| `GET` | `/api/docs/` | Swagger UI documentation |
| `GET` | `/api/redoc/` | ReDoc documentation |

---

## Summary Statistics

| Module | Total Endpoints | Categories |
|--------|-----------------|-----------|
| Identity | ~33 | Auth, Registration, Wallets, Roles |
| Organizations | ~30 | Registration Flow, Admin Mgmt, Issuer Profile |
| DIDs | ~5 | DID CRUD (ViewSet) |
| Credentials | ~80+ | Templates, Types, Issuance, Holder Mgmt, Sharing |
| Verification | ~50+ | Verifier Mgmt, Public Verification, Results, Analytics, API Keys |
| Trust Registry | ~20 | Accreditations, Authorizations, Queries |
| Audit | 4 | Audit Log Queries |
| Admin Portal | ~40+ | Dashboard, Management, Reports, Settings |
| **Total** | **~260+** | - |

---

## Authentication & Authorization

### JWT Token Management
- **Token Refresh:** `POST /api/token/refresh/`
- **Location:** Token typically passed in `Authorization: Bearer <token>` header

### Access Control
- **Public Endpoints:** Credential sharing endpoints, public verification
- **Authenticated:** Most API endpoints require valid JWT token
- **Admin-Only:** Admin portal endpoints (`/api/admin/`)
- **Role-Based:** Organization-specific, Verifier-specific, Holder-specific endpoints

---

## ViewSet Auto-Generated Routes

The following modules use Django REST Framework's DefaultRouter which automatically generates:
- `GET` - List/retrieve all resources
- `POST` - Create new resource
- `PATCH` - Partial update
- `DELETE` - Delete resource

**Affected Modules:**
- DIDs (`/api/dids/`)
- Trust Registry (`/api/trust-registry/`)
- Admin Portal (Notifications, Audit Logs)
- Verification (Credentials, Verifier Profile, History, Public)

---

## Notes

1. **UUID Parameters:** All resource IDs use UUID format (e.g., `<uuid:pk>`)
2. **Media Upload:** Media files stored in `/media/uploads/` directory
3. **Pagination:** List endpoints likely support pagination (check DRF settings)
4. **Filtering & Search:** Many list endpoints support query parameters for filtering
5. **Bulk Operations:** Credentials module supports bulk validation and issuance
6. **QR Codes:** Verification requests and credentials support QR code generation
7. **Sharing Tokens:** Credential sharing uses custom share tokens for public access
8. **Legacy Support:** Some endpoints maintained for backward compatibility
9. **Documentation:** Full API documentation available at `/api/docs/` (Swagger UI)

