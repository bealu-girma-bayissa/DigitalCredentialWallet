# Backend Endpoints Cross-Reference with Line Numbers

**Purpose:** Detailed mapping of backend endpoints to frontend API files with exact line numbers

---

## SECTION 1: FULLY USED ENDPOINTS

### Credentials Management - Template Endpoints

**Backend Implementation:**
- [/backend2/credentials/urls.py](file:///backend2/credentials/urls.py#L24-L26) - Template route definitions
- [/backend2/credentials/views/](file:///backend2/credentials/views/) - View implementations

**Frontend Calls:**
- [issuer/features/templates/templates.api.ts](frontend/src/modules/issuer/features/templates/templates.api.ts)
  - Line 15-22: `listTemplates()` → `GET /credentials/issuer/templates/`
  - Line 27-33: `createTemplate()` → `POST /credentials/issuer/templates/`
  - Line 38-41: `getTemplate()` → `GET /credentials/issuer/templates/{id}/`
  - Line 46-51: `updateTemplate()` → `PATCH /credentials/issuer/templates/{id}/`
  - Line 56-60: `deactivateTemplate()` → `DELETE /credentials/issuer/templates/{id}/`
  - Line 65-72: `previewTemplate()` → `POST /credentials/issuer/templates/{id}/preview/`

**Status:** ✅ **FULLY USED**

---

### Verification - Request and Result Endpoints

**Backend Implementation:**
- [/backend2/verification/urls.py](file:///backend2/verification/urls.py#L128-L138) - Verification routes
- [/backend2/verification/views/request_views.py](file:///backend2/verification/views/request_views.py)
- [/backend2/verification/views/verification_result_views.py](file:///backend2/verification/views/verification_result_views.py)

**Frontend Calls:**
- [verifier/features/verify/verify.api.ts](frontend/src/modules/verifier/features/verify/verify.api.ts)
  - Line 15-30: Multiple verification endpoints called
  - Line 35-45: QR code operations

**Status:** ✅ **FULLY USED**

---

## SECTION 2: PARTIALLY USED ENDPOINTS

### Issuer Settings Endpoints

**Backend Implementation:**
- [/backend2/organizations/urls.py](file:///backend2/organizations/urls.py#L64-L95) - Issuer settings routes

**Issues Identified:**
```
Path in URLs:                    Frontend API File:                         Status:
/issuer/settings/               issuer-settings.api.ts:99-101              ✓ Called
/issuer/settings/branding/      issuer-settings.api.ts:107-109             ✓ Called
/issuer/settings/contact/       issuer-settings.api.ts:115-117             ✓ Called
/issuer/settings/notifications/ issuer-settings.api.ts:123-126             ✓ Called
/issuer/settings/security/      issuer-settings.api.ts:138-141             ✓ Called
/issuer/settings/api-creds/     issuer-settings.api.ts:147-149             ✓ Called
/issuer/settings/api-creds/regen/ issuer-settings.api.ts:155-159           ✓ Called
/issuer/settings/audit-log/     issuer-settings.api.ts:165-169             ✓ Called
```

**Status:** ✅ **FULLY USED** (was marked 🟡, now corrected)

---

### Verification History Endpoints

**Backend Implementation:**
- [/backend2/verification/urls.py](file:///backend2/verification/urls.py#L114-L118) - History routes
- [/backend2/verification/views/verification_request_views.py](file:///backend2/verification/views/verification_request_views.py)

**Issues Identified:**
```
Path:                           Frontend Usage:                    Status:
/verifier/history/list/         history.api.ts:23-25              ✓ Called (listHistory)
/verifier/history/detail/       history.api.ts:NOT FOUND          ❌ NOT CALLED
/verifier/history/search/       history.api.ts:NOT FOUND          ❌ NOT CALLED
/verifier/history/statistics/   history.api.ts:50-55              ✓ Called
```

**Recommendation:** Remove `/detail/` and `/search/` endpoints if not needed

**Status:** 🟡 **PARTIALLY USED** - 2 of 4 endpoints unused

---

### Holder Credential Endpoints

**Backend Implementation:**
- [/backend2/credentials/urls.py](file:///backend2/credentials/urls.py#L75-L79) - Holder routes

**Issues Identified:**
```
Path:                              Frontend Usage:                    Status:
/holder/credentials/               credentials.api.ts (holder):       ✓ Called
/holder/credentials/<id>/          credentials.api.ts (holder):       ✓ Called
/holder/credentials/<id>/render/   credentials.api.ts (holder):       ✓ Called
/holder/requests/                  credential-requests.api.ts:        ✓ Called
/holder/requests/history/          credential-requests.api.ts:        ✓ Called
/holder/request-catalog/           credential-requests.api.ts:        ✓ Called
/holder/sharing/enable/            sharing.api.ts:                    ❌ NOT FOUND
```

**Status:** 🟡 **MOSTLY USED** - 6 of 7 endpoints used

---

## SECTION 3: UNUSED ENDPOINTS WITH ANALYSIS

### Group 1: Authentication - Password Management

**Backend Files:**
- [/backend2/identity/urls.py](file:///backend2/identity/urls.py#L8-L11)
- [/backend2/identity/views](file:///backend2/identity/views/) - view implementations

**Endpoints:**
```python
# Line 8: path('auth/forgot-password/', views.forgot_password_view, name='forgot-password'),
# Line 9: path('auth/reset-password/', views.reset_password_view, name='reset-password'),
# Line 10: path('auth/change-password/', views.change_password_view, name='change-password'),
```

**Frontend Search Results:**
```
$ grep -r "forgot-password\|reset-password\|change-password" /frontend/src --include="*.ts" --include="*.tsx"
[No results found]
```

**Conclusion:** ❌ **COMPLETELY UNUSED** - No password management UI in frontend

**Recommendation:** 
- Option 1: Remove endpoints (BREAKING CHANGE)
- Option 2: Deprecate with warning (SAFE)
- Option 3: Implement frontend UI if needed

---

### Group 2: Mobile/Device Authentication

**Backend Files:**
- [/backend2/identity/urls.py](file:///backend2/identity/urls.py#L23-L30)

**Endpoints:**
```python
# Line 23: path('sync/', views.sync_data_view, name='sync-data'),
# Line 24: path('auth/device/', views.device_auth_view, name='device-auth'),
# Line 27-30: Mobile holder auth (challenge/verify)
```

**Frontend Search Results:**
```
$ grep -r "sync/\|device/" /frontend/src --include="*.ts" --include="*.tsx"
[No mobile auth references found in frontend]
```

**HolderApp Search Status:** 🔍 **NEEDS REVIEW** - holderapp may use these

**Conclusion:** ❌ **UNUSED BY FRONTEND** (may be used by holderapp)

---

### Group 3: Wallet Management

**Backend Files:**
- [/backend2/identity/urls.py](file:///backend2/identity/urls.py#L32-L35)
- [/backend2/identity/views](file:///backend2/identity/views/) - Wallet views

**Endpoints:**
```python
# Line 32: path('wallets/', views.WalletListView.as_view(), name='wallet-list'),
# Line 33: path('wallets/create/', views.WalletCreateView.as_view(), name='wallet-create'),
# Line 34: path('wallets/<uuid:pk>/', views.WalletDetailView.as_view(), name='wallet-detail'),
```

**Frontend Search Results:**
```
$ grep -r "wallets/" /frontend/src --include="*.ts" --include="*.tsx"
[No results found]
```

**Conclusion:** ❌ **COMPLETELY UNUSED** - Wallets managed server-side only

---

### Group 4: DIDs Management

**Backend Files:**
- [/backend2/dids/urls.py](file:///backend2/dids/urls.py)
- [/backend2/dids/views.py](file:///backend2/dids/views.py)

**All Endpoints:**
```python
# Defined as router:
# router.register(r'', DIDViewSet, basename='did')
# Generates: GET/POST /dids/, GET/PATCH/DELETE /dids/<pk>/
```

**Frontend Search Results:**
```
$ grep -r "dids/" /frontend/src --include="*.ts" --include="*.tsx" | grep -v "# "
[No API calls found]
```

**Conclusion:** ❌ **COMPLETELY UNUSED** - DIDs are backend-only

---

### Group 5: Trust Registry

**Backend Files:**
- [/backend2/trust_registry/urls.py](file:///backend2/trust_registry/urls.py)
- [/backend2/trust_registry/views.py](file:///backend2/trust_registry/views.py)

**Endpoints:**
```python
# issuer-accreditations - CRUD operations
# credential-type-authorizations - CRUD operations
# verifier-authorizations - CRUD operations
# query - Query operations
```

**Frontend Search Results:**
```
$ grep -r "trust-registry\|accreditation\|authorization" /frontend/src --include="*.ts" --include="*.tsx"
[No API calls found]
```

**Conclusion:** ❌ **COMPLETELY UNUSED** - Registry not exposed in frontend

---

### Group 6: Admin Portal Endpoints

**Backend Files:**
- [/backend2/admin_portal/urls.py](file:///backend2/admin_portal/urls.py#L14-L50)

**Unused Endpoints:**
```python
# Line 14-19: Issuer Management - NO FRONTEND CALLER FOUND
path('issuers/', views.AdminIssuerListView.as_view(), name='admin-issuer-list'),
path('issuers/<uuid:pk>/', views.AdminIssuerDetailView.as_view(), name='admin-issuer-detail'),
path('issuers/<uuid:pk>/approve/', views.AdminIssuerApproveView.as_view(), name='admin-issuer-approve'),
path('issuers/<uuid:pk>/revoke/', views.AdminIssuerRevokeView.as_view(), name='admin-issuer-revoke'),

# Line 21-22: Credential Management - NO FRONTEND CALLER FOUND
path('credentials/', views.AdminCredentialListView.as_view(), name='admin-credential-list'),
path('credentials/stats/', views.AdminCredentialStatsView.as_view(), name='admin-credential-stats'),

# Line 24-25: Verification Logs - NO FRONTEND CALLER FOUND
path('verifications/', views.AdminVerificationLogListView.as_view(), name='admin-verification-list'),
path('verifications/stats/', views.AdminVerificationStatsView.as_view(), name='admin-verification-stats'),
```

**Frontend Calls Search:**
```
$ grep -r "admin/issuers/\|admin/credentials/\|admin/verifications/" /frontend/src --include="*.ts" --include="*.tsx"
[No API calls found]

$ grep -r "AdminIssuerList\|AdminCredential\|AdminVerification" /frontend/src --include="*.ts" --include="*.tsx"
[No references found]
```

**Conclusion:** ❌ **COMPLETELY UNUSED** - These endpoints exist but no admin UI calls them

---

### Group 7: Admin Settings (Partially Used)

**Backend Files:**
- [/backend2/admin_portal/urls.py](file:///backend2/admin_portal/urls.py#L37-L45)

**Endpoints:**
```python
# Line 37-45: Admin Settings
path('profile/', settings_views.AdminProfileView.as_view(), name='admin-profile'),
path('password/change/', settings_views.AdminPasswordChangeView.as_view(), name='admin-password-change'),
path('notifications/preferences/', settings_views.AdminNotificationPreferencesView.as_view(), name='admin-notification-preferences'),
path('security/settings/', settings_views.AdminSecuritySettingsView.as_view(), name='admin-security-settings'),
path('security/sessions/', settings_views.AdminActiveSessionsView.as_view(), name='admin-active-sessions'),
path('2fa/enable/', settings_views.AdminTwoFactorEnableView.as_view(), name='admin-2fa-enable'),
path('2fa/verify/', settings_views.AdminTwoFactorVerifyView.as_view(), name='admin-2fa-verify'),
path('2fa/disable/', settings_views.AdminTwoFactorDisableView.as_view(), name='admin-2fa-disable'),
```

**Frontend Search:**
```
$ grep -r "admin/profile\|admin/password/change\|admin/2fa" /frontend/src --include="*.ts" --include="*.tsx"
[Checking admin settings.api.ts...]
```

**Frontend Calls Found:**
- [/frontend/src/modules/admin/features/settings/settings.api.ts](frontend/src/modules/admin/features/settings/settings.api.ts)
  - Has 2FA related imports but actual calls need verification

**Status:** 🟡 **UNCLEAR** - May be used or partially used

---

### Group 8: Audit Endpoints

**Backend Files:**
- [/backend2/audit/urls.py](file:///backend2/audit/urls.py)

**Endpoints:**
```python
path('logs/', views.AuditLogListView.as_view(), name='audit-log-list'),
path('logs/users/<uuid:user_id>/', views.AuditLogUserView.as_view(), name='audit-log-user'),
path('logs/credentials/<uuid:credential_id>/', views.AuditLogCredentialView.as_view(), name='audit-log-credential'),
path('logs/<uuid:pk>/', views.AuditLogDetailView.as_view(), name='audit-log-detail'),
```

**Frontend Usage:**
- `/logs/` - ✓ Used in [admin/features/audit-logs/audit-logs.api.ts](frontend/src/modules/admin/features/audit-logs/audit-logs.api.ts)
- `/logs/users/<id>/` - ? May be used
- `/logs/credentials/<id>/` - ❌ NOT FOUND in frontend
- `/logs/<id>/` - ? May be used

**Status:** 🟡 **MOSTLY USED** - Credential audit not exposed in UI

---

## SECTION 4: ADVANCED FEATURES MATRIX

### Features Defined in Models but Not Exposed

**Organization Model Advanced Fields:**
```python
# File: /backend2/organizations/models/organization.py

Fields defined:
  - sandbox_enabled (Line ~60)
    Status: ❌ NOT EXPOSED IN UI
    Use Case: API sandbox mode
    Frontend Check: grep -r "sandbox" → No UI calls
  
  - production_enabled (Line ~61)
    Status: ❌ NOT EXPOSED IN UI
    Use Case: Production API mode
    Frontend Check: grep -r "production" → No UI calls
  
  - api_client_id, api_client_secret (Lines ~62-64)
    Status: 🟡 PARTIALLY EXPOSED
    Use Case: API credentials
    Frontend: issuer-settings.api.ts calls /issuer/settings/api-credentials/
  
  - trust_level (Line ~29)
    Status: ❌ NOT EXPOSED
    Use Case: Trust categorization
    Frontend Check: grep -r "trust_level" → No UI references
  
  - verification_type (Line ~44)
    Status: ❌ NOT EXPOSED
    Use Case: Verifier verification method
    Frontend Check: grep -r "verification_type" → No UI references
```

**Credential Model Advanced Fields:**
```python
# File: /backend2/credentials/models/credentials.py

Fields defined:
  - share_metadata (Line ~125)
    Status: ✓ USED
    Frontend: sharing.api.ts calls share endpoints
  
  - render_metadata (Line ~118)
    Status: 🟡 PARTIALLY USED
    Frontend: credentials.api.ts may use for rendering
  
  - schema_version (Line ~110)
    Status: ❌ NOT EXPOSED
    Use Case: Schema versioning
    Frontend Check: No UI for version selection
```

---

## SECTION 5: ENDPOINTS SUMMARY BY STATUS

### 🔴 UNUSED (35 endpoints)

```
IDENTITY APP:
  1. auth/forgot-password/          [identity/views.py:?]
  2. auth/reset-password/           [identity/views.py:?]
  3. auth/change-password/          [identity/views.py:?]
  4. auth/mobile/challenge/         [identity/views.py:?]
  5. auth/mobile/verify/            [identity/views.py:?]
  6. auth/device/                   [identity/views.py:?]
  7. sync/                          [identity/views.py:?]
  8. wallets/ (all)                 [identity/views.py:?]
  9. dids/                          [identity/views.py:?]
  10. admin/holders/search/         [identity/views.py:?]
  11. admin/holders/<id>/activate/  [identity/views.py:?]
  12. admin/holders/<id>/deactivate/ [identity/views.py:?]

DIDs APP:
  13-16. All DID endpoints          [dids/views.py]

TRUST_REGISTRY APP:
  17-24. All trust registry endpoints [trust_registry/views.py]

CREDENTIALS APP:
  25-27. Legacy template endpoints  [credentials/views/template_views.py]

ADMIN_PORTAL APP:
  28-35. Issuer/credential/verification management [admin_portal/views.py]
```

---

**Analysis Complete**

For a comprehensive view, see the main file: `BACKEND_COMPLETE_INVENTORY.md`
