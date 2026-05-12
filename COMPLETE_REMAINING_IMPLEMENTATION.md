# Complete Remaining Implementation Checklist

## SUMMARY

**Total Endpoints**: 220+
**Implemented**: 155 (70%)
**Remaining**: 31 (14%)
**Optional/Legacy**: 13 (6%)

---

## 🔴 REMAINING 31 ENDPOINTS

### GROUP 1: MEDIUM PRIORITY (14 endpoints) - Next 1 Week

#### 1️⃣ REPORT EXPORT (1 endpoint)
**Status**: Backend ✅ | Frontend ❌

**Endpoint**: 
```
GET /api/admin/reports/{type}/export/?format=pdf|csv|excel|json
```

**Backend Implementation**: 
- ✅ ALREADY DONE in `backend2/admin_portal/views.py`
- View: `ReportExportView` 
- Supports formats: PDF, CSV, Excel, JSON
- Filters: date_from, date_to
- Returns: Blob file for download

**Frontend to Implement**:
- [ ] Add export button to each report card/section
- [ ] Add format selector (dropdown: PDF, CSV, Excel, JSON)
- [ ] Add date range pickers
- [ ] Trigger blob download on click
- [ ] Show loading spinner during export
- [ ] Show success toast when complete
- [ ] Handle errors with error toast

**Files to Modify**:
```
frontend/src/pages/admin/ReportsPage.tsx
  ├─ Add export button UI
  ├─ Add format selector
  ├─ Add date pickers
  └─ Wire exportReport() function

frontend/src/modules/admin/features/reports/reports.api.ts
  └─ Already has exportReport() - just needs UI call
```

**Implementation Code**:
```typescript
// In ReportsPage.tsx
const handleExport = async (reportType: string, format: string) => {
  try {
    setIsExporting(true);
    await reportsApi.exportReport({
      reportType,
      format: format as 'pdf' | 'csv' | 'excel' | 'json',
      dateFrom: filterDateFrom,
      dateTo: filterDateTo,
    });
    toast.success('Report exported successfully');
  } catch (error) {
    toast.error('Failed to export report');
  } finally {
    setIsExporting(false);
  }
};
```

---

#### 2️⃣ AUDIT LOG FILTERING (3 endpoints)
**Status**: Backend ✅ | Frontend ⚠️ (Partial)

**Endpoints**:
```
GET /api/audit-logs/logs/                              List all (✅ exists)
GET /api/audit-logs/logs/users/{user_id}/              By user (✅ exists)
GET /api/audit-logs/logs/credentials/{credential_id}/  By credential (✅ exists)
GET /api/audit-logs/logs/organizations/{org_id}/       By organization (✅ new backend feature)
```

**Backend Implementation**:
- ✅ DONE: All endpoints implemented
- View: `AuditLogViewSet` with filtered endpoints
- Filtering: By action_type, target_table, actor_id, date_range
- Pagination: Supports page and page_size

**Frontend to Implement**:
- [ ] Add "View Audit Logs" button to user detail page
- [ ] Add "View Audit Logs" button to credential detail page
- [ ] Add "View Audit Logs" button to organization detail page
- [ ] Create modal/dialog to display filtered logs
- [ ] Add filters in modal (action type, date range)
- [ ] Show log details: timestamp, action, actor, details

**Files to Modify**:
```
frontend/src/modules/admin/features/audit-logs/audit-logs.api.ts
  ├─ Add getUserAuditLogs() ✅ DONE
  ├─ Add getCredentialAuditLogs() ✅ DONE
  └─ Add getOrganizationAuditLogs() ✅ DONE

frontend/src/pages/admin/UserDetailPage.tsx
  └─ Add "View Audit Logs" button

frontend/src/pages/issuer/CredentialDetailPage.tsx
  └─ Add "View Audit Logs" button

frontend/src/pages/admin/OrganizationDetailPage.tsx
  └─ Add "View Audit Logs" button

frontend/src/modules/admin/components/AuditLogModal.tsx (NEW)
  └─ Modal showing filtered logs with filters
```

---

#### 3️⃣ ORGANIZATION MEMBER MANAGEMENT (2 endpoints)
**Status**: Backend ✅ | Frontend ❌

**Endpoints**:
```
GET    /api/organizations/admin/organizations/{pk}/members/
POST   /api/organizations/admin/organizations/{pk}/members/
DELETE /api/organizations/admin/organizations/{pk}/members/{member_id}/
PATCH  /api/organizations/admin/organizations/{pk}/members/{member_id}/
```

**Backend Implementation**:
- ✅ DONE: All CRUD operations implemented
- View: `OrganizationMemberViewSet`
- Actions: List, Create, Update, Delete, Bulk add
- Permissions: Organization admin only

**Frontend to Implement**:
- [ ] Add "Members" tab to organization detail page
- [ ] Display members table (name, email, role, joined_at)
- [ ] Add "Add Member" button
- [ ] Create dialog to search and add users
- [ ] Add role selector when adding member
- [ ] Add "Remove" button for each member
- [ ] Add confirmation before removing
- [ ] Show loading states
- [ ] Show success/error messages

**Files to Modify**:
```
frontend/src/pages/admin/OrganizationDetailPage.tsx
  ├─ Add Members tab
  └─ Display member list with actions

frontend/src/modules/admin/features/organizations/organization-members.api.ts
  ├─ Add listMembers() ✅ DONE
  ├─ Add addMember() ✅ DONE
  ├─ Add updateMember() ✅ DONE
  ├─ Add removeMember() ✅ DONE
  └─ Add bulkAddMembers() ✅ DONE

frontend/src/modules/admin/components/OrganizationMembersTable.tsx (NEW)
  ├─ Display members
  └─ Add/Remove actions

frontend/src/modules/admin/components/AddMemberDialog.tsx (NEW)
  ├─ Search for users
  ├─ Select role
  └─ Add to organization
```

---

#### 4️⃣ TRUST REGISTRY MANAGEMENT (8 endpoints)
**Status**: Backend ✅ | Frontend ❌

**Endpoints - Accreditations (4)**:
```
GET    /api/trust-registry/accreditations/
POST   /api/trust-registry/accreditations/
PATCH  /api/trust-registry/accreditations/{id}/
DELETE /api/trust-registry/accreditations/{id}/
```

**Endpoints - Authorizations (4)**:
```
GET    /api/trust-registry/authorizations/
POST   /api/trust-registry/authorizations/
PATCH  /api/trust-registry/authorizations/{id}/
DELETE /api/trust-registry/authorizations/{id}/
```

**Backend Implementation**:
- ✅ DONE: All CRUD operations implemented
- Views: `AccreditationViewSet`, `AuthorizationViewSet`
- Models: 
  - Accreditation (for credentialing level/authority)
  - Authorization (for credential type permissions)
- Permissions: Admin only

**Frontend to Implement**:
- [ ] Create new admin page: TrustRegistryPage.tsx
- [ ] Tab 1: Accreditations Management
  - [ ] Display accreditations table
  - [ ] Fields: name, organization, credential_type, status, valid_from, valid_to
  - [ ] Create new accreditation dialog
  - [ ] Edit accreditation dialog
  - [ ] Delete with confirmation
  - [ ] Approve/Reject workflow
- [ ] Tab 2: Authorizations Management
  - [ ] Display authorizations table
  - [ ] Fields: credential_type, issuer, verifier, status, created_at
  - [ ] Create new authorization
  - [ ] Edit authorization
  - [ ] Delete authorization
  - [ ] Enable/Disable toggle
- [ ] Search and filters for both tabs
- [ ] Bulk operations (approve, reject, enable, disable)
- [ ] Audit trail showing who approved/created

**Files to Create**:
```
frontend/src/modules/admin/features/trust-registry/
  ├─ trust-registry.api.ts
  │  ├─ listAccreditations()
  │  ├─ createAccreditation()
  │  ├─ updateAccreditation()
  │  ├─ deleteAccreditation()
  │  ├─ approveAccreditation()
  │  ├─ rejectAccreditation()
  │  ├─ listAuthorizations()
  │  ├─ createAuthorization()
  │  ├─ updateAuthorization()
  │  ├─ deleteAuthorization()
  │  └─ bulkOperations()
  ├─ trust-registry.types.ts
  ├─ trust-registry.hook.ts
  └─ (optional) trust-registry.form.tsx

frontend/src/pages/admin/TrustRegistryPage.tsx
  ├─ Two tabs (Accreditations, Authorizations)
  ├─ Search and filter UI
  ├─ Tables for each
  ├─ Create/Edit/Delete dialogs
  ├─ Approval workflow buttons
  └─ Bulk action buttons
```

---

### GROUP 2: LOW PRIORITY (12 endpoints) - Weeks 2-3

#### 5️⃣ DEVICE TRACKING (1 endpoint)
**Status**: Backend ✅ | Frontend ❌

**Endpoints**:
```
GET    /api/auth/device/
POST   /api/auth/device/
DELETE /api/auth/device/{id}/
```

**Backend Implementation**:
- ✅ DONE: Device tracking implemented
- Model: UserDevice (tracks IP, browser, OS, last_active)
- Auto-tracks on every login
- Returns: device list with last_active

**Frontend to Implement**:
- [ ] Add to account security settings page
- [ ] Display devices table: IP, browser, OS, last_active, "Logout from this device"
- [ ] Add "Logout from all other devices" button
- [ ] Add current device indicator (green badge)
- [ ] Implement logout device endpoint

**Files to Modify**:
```
frontend/src/pages/settings/AccountSecurityPage.tsx
  ├─ Add devices section
  ├─ Display devices table
  └─ Add logout button for each device

frontend/src/modules/auth/features/device/device.api.ts (NEW)
  ├─ listDevices()
  ├─ logoutDevice()
  └─ logoutAllDevices()
```

---

#### 6️⃣ 2FA SETUP - TOTP (3 endpoints)
**Status**: Backend ✅ | Frontend ❌

**Endpoints**:
```
POST /api/admin/2fa/enable/              Enable 2FA, get QR code
POST /api/admin/2fa/verify/              Verify OTP code
POST /api/admin/2fa/disable/             Disable 2FA
```

**Backend Implementation**:
- ✅ DONE: TOTP-based 2FA
- Returns: QR code image, secret key, backup codes
- Verification: 6-digit TOTP codes
- Backup codes: 10 codes for account recovery

**Frontend to Implement**:
- [ ] Add 2FA section to account settings
- [ ] Show "Enable 2FA" button
- [ ] When clicked, show:
  - [ ] QR code image for authenticator app
  - [ ] Manual entry key
  - [ ] Backup codes (download)
  - [ ] OTP input to verify (6 digits)
  - [ ] "Enable" and "Cancel" buttons
- [ ] Show 2FA status (enabled/disabled)
- [ ] Add "Disable 2FA" button with password confirmation
- [ ] Add "Regenerate Backup Codes" button

**Files to Create**:
```
frontend/src/modules/auth/features/2fa/
  ├─ 2fa.api.ts
  │  ├─ enable2FA()
  │  ├─ verify2FA()
  │  ├─ disable2FA()
  │  ├─ regenerateBackupCodes()
  │  └─ get2FAStatus()
  ├─ 2fa.types.ts
  └─ 2fa.hook.ts

frontend/src/modules/auth/components/Enable2FADialog.tsx
  ├─ Show QR code
  ├─ Show secret key
  ├─ OTP input
  └─ Backup codes display

frontend/src/pages/settings/SecurityPage.tsx
  ├─ Add 2FA section
  ├─ Show enable/disable button
  └─ Display backup codes
```

---

#### 7️⃣ DID MANAGEMENT (5 endpoints)
**Status**: Backend ✅ | Frontend ❌

**Endpoints**:
```
GET    /api/dids/
GET    /api/dids/{id}/
POST   /api/dids/
PATCH  /api/dids/{id}/
DELETE /api/dids/{id}/
```

**Backend Implementation**:
- ✅ DONE: Full CRUD for DIDs
- Model: DID (self-generated, stores did:key format)
- Permissions: Admin view all, users view own
- Auto-creation: Generated during wallet setup

**Frontend to Implement**:
- [ ] Create admin DIDs page (view all)
- [ ] Create holder DIDs page (view own)
- [ ] Display DIDs table: DID string, type, holder, created_at, status
- [ ] Show DID details modal (expanded JSON)
- [ ] Export DID as JSON button
- [ ] Copy DID to clipboard button
- [ ] Revoke/Deactivate DID button (optional)
- [ ] Search by DID string or holder

**Files to Create**:
```
frontend/src/modules/admin/features/dids/
  ├─ dids.api.ts
  │  ├─ listDIDs()
  │  ├─ getDID()
  │  ├─ createDID()
  │  ├─ updateDID()
  │  └─ deleteDID()
  ├─ dids.types.ts
  └─ dids.hook.ts

frontend/src/pages/admin/DIDsPage.tsx
  ├─ DID list table
  ├─ Search and filter
  └─ Detail modal

frontend/src/pages/holder/MyDIDsPage.tsx
  ├─ My DID display
  ├─ Export option
  └─ Copy to clipboard
```

---

#### 8️⃣ VERIFICATION ANALYTICS (2 endpoints)
**Status**: Backend ✅ | Frontend ❌

**Endpoints**:
```
GET /api/verification/analytics/summary/    Overall stats
GET /api/verification/analytics/trends/     Time-series trends
```

**Backend Implementation**:
- ✅ DONE: Analytics aggregation
- Returns: Verification counts, success rates, trends by day/week/month
- Filters: date_from, date_to, credential_type, verifier_id

**Frontend to Implement**:
- [ ] Create analytics dashboard page
- [ ] Display summary cards: total verifications, success rate, avg time
- [ ] Display charts:
  - [ ] Trend line chart (verifications over time)
  - [ ] Success rate pie chart
  - [ ] Top credential types bar chart
  - [ ] Verifiers performance bar chart
- [ ] Add date range picker
- [ ] Add credential type filter
- [ ] Export analytics as PDF/CSV

**Files to Create**:
```
frontend/src/modules/verifier/features/analytics/
  ├─ analytics.api.ts
  │  ├─ getSummary()
  │  ├─ getTrends()
  │  └─ exportAnalytics()
  ├─ analytics.types.ts
  └─ analytics.hook.ts

frontend/src/pages/verifier/AnalyticsPage.tsx
  ├─ Summary cards
  ├─ Line chart (trends)
  ├─ Pie chart (success rate)
  ├─ Bar charts (top types, verifiers)
  ├─ Filters (date, type)
  └─ Export button
```

---

#### 9️⃣ MOBILE ALTERNATIVE AUTH (2 endpoints)
**Status**: Backend ✅ | Frontend ⚠️ (Mobile only)

**Endpoints**:
```
POST /api/auth/mobile/register/         DID-based registration
POST /api/auth/mobile/challenge/        Challenge-response auth
POST /api/auth/mobile/verify/           Verify DID signature
```

**Backend Implementation**:
- ✅ DONE: DID-based authentication
- Uses Ed25519 signatures
- Nonce-based challenge-response
- Alternative to OTP for mobile

**Frontend Implementation**:
- ⚠️ OPTIONAL: Mobile app already supports this
- Web implementation: Fallback auth method (not critical)
- Would need: QR code scanner, DID selector, signature verification

**Status**: Skip for now (mobile has it, web doesn't need it)

---

### GROUP 3: CLEANUP & DEPRECATION (5+ tasks) - Week 4

#### 🔟 REMOVE LEGACY ENDPOINTS (2 endpoints)

**Backend to Remove**:
```python
# Delete from backend2/identity/urls.py
POST /api/auth/register-holder/    ← Replaced by new OTP flow
POST /api/auth/register-user/      ← Replaced by new role-based flow

# Delete from backend2/credentials/urls.py  
GET  /api/credentials/issuer/templates-legacy/
POST /api/credentials/issuer/templates-legacy/{pk}/
DELETE /api/credentials/issuer/templates-legacy/{pk}/
```

**Backend Implementation**:
- [ ] Remove URL routes
- [ ] Delete old view functions
- [ ] Delete migration that created old model if applicable
- [ ] Update tests

**Frontend Impact**:
- ✅ No changes needed (frontend doesn't use these)

**Files to Modify**:
```
backend2/identity/urls.py
  └─ Remove old registration endpoints

backend2/identity/views/auth.py
  └─ Delete OldRegisterHolderView, OldRegisterUserView

backend2/credentials/urls.py
  └─ Remove legacy template endpoints

backend2/credentials/views/templates.py
  └─ Delete legacy template views
```

---

#### 1️⃣1️⃣ DEPRECATE OLD APIS (3 endpoints)

**Backend to Deprecate**:
```
GET  /api/credentials/issuer/templates-archived/
POST /api/credentials/issuer/templates-archived/{pk}/
GET  /api/credentials/issuer/templates-archived/{pk}/preview/
```

**Backend Implementation**:
- [ ] Add deprecation header to responses
- [ ] Log deprecation warnings
- [ ] Update documentation
- [ ] Plan removal date

**Response Header**:
```python
response['Deprecation'] = 'true'
response['Sunset'] = 'Sun, 01 Jan 2027 00:00:00 GMT'  # One year from now
response['Warning'] = '299 - "Use POST /api/credentials/issuer/templates/ instead"'
```

**Files to Modify**:
```
backend2/credentials/views/templates.py
  └─ Add deprecation headers to old endpoints

backend2/credentials/serializers.py
  └─ Add deprecation warnings in serializer documentation

docs/API.md
  └─ Update deprecation notices
```

---

#### 1️⃣2️⃣ CLEAN UNUSED MODEL FIELDS (10+ fields)

**Backend to Clean**:

**Credential Model**:
```python
credential_metadata        # Never displayed, unused
credential_format          # Always 'JWT', not needed
revocation_reason          # Not shown to users
revocation_timestamp       # Calculated, redundant
legacy_status              # Old field, replaced by status
```

**Verification Model**:
```python
verification_metadata      # Custom data, never used
verification_confidence    # Always 100%, not displayed
failed_checks              # Detail array, not shown
verification_format        # Always JSON, not needed
```

**Organization Model**:
```python
organization_metadata      # Custom fields, never used
legal_framework            # Not displayed anywhere
accreditation_level        # Moved to trust_registry
feature_flags              # Hardcoded instead
organization_logo_url      # Never used
```

**Backend Implementation**:
- [ ] Create Django migration to remove fields
- [ ] Update models
- [ ] Update serializers (remove from to_representation)
- [ ] Update tests
- [ ] Update documentation

**Files to Modify**:
```
backend2/credentials/models.py
  └─ Remove unused fields

backend2/credentials/serializers.py
  └─ Remove from serializers

backend2/organizations/models.py
  └─ Remove unused fields

backend2/organizations/serializers.py
  └─ Remove from serializers

backend2/verification/models.py
  └─ Remove unused fields

backend2/verification/serializers.py
  └─ Remove from serializers

# Create migration
python manage.py makemigrations
python manage.py migrate
```

---

## SUMMARY TABLE

| Feature | Backend | Frontend | Effort | Days |
|---------|---------|----------|--------|------|
| 1. Report Export | ✅ | ❌ | 2h | 0.25 |
| 2. Audit Logs | ✅ | ⚠️ | 3h | 0.5 |
| 3. Org Members | ✅ | ❌ | 4h | 0.5 |
| 4. Trust Registry | ✅ | ❌ | 8h | 1 |
| **MEDIUM TOTAL** | ✅ | ❌ | **17h** | **2-3** |
| 5. Device Tracking | ✅ | ❌ | 3h | 0.5 |
| 6. 2FA Setup | ✅ | ❌ | 4h | 0.5 |
| 7. DIDs Management | ✅ | ❌ | 5h | 0.75 |
| 8. Verification Analytics | ✅ | ❌ | 5h | 0.75 |
| 9. Mobile Auth | ✅ | ⚠️ | 0h | 0 |
| **LOW TOTAL** | ✅ | ❌ | **17h** | **2-3** |
| 10. Remove Legacy | ⏳ | ✅ | 2h | 0.5 |
| 11. Deprecate APIs | ⏳ | ✅ | 2h | 0.25 |
| 12. Clean Fields | ⏳ | ✅ | 3h | 0.5 |
| **CLEANUP TOTAL** | ⏳ | ✅ | **7h** | **1** |
| **GRAND TOTAL** | | | **41h** | **5-6 days** |

---

## PRIORITY MATRIX

```
CRITICAL (Do First):
├─ Report Export (quick win, useful)
├─ Audit Log Filters (quick win, improves debugging)
└─ Org Members (needed for multi-team feature)

IMPORTANT (Do Second):
├─ Trust Registry (highest complexity, highest value)
├─ Verification Analytics (valuable for insights)
└─ Device Tracking (security feature)

NICE-TO-HAVE (Do Last):
├─ 2FA Setup (optional admin security)
├─ DIDs Management (admin view, rarely needed)
└─ Mobile Auth (mobile app handles it)

MAINTENANCE (Final):
├─ Remove Legacy Endpoints (code cleanup)
├─ Deprecate APIs (prepare for removal)
└─ Clean Model Fields (database optimization)
```

---

## IMPLEMENTATION ORDER

### WEEK 1 - Medium Priority
**Monday**: Report Export + Audit Logs (2 endpoints done)
**Tuesday**: Org Members (1 endpoint done) 
**Wednesday-Thursday**: Trust Registry (2+ days, complex)
**Friday**: Testing, bug fixes

### WEEK 2 - Low Priority  
**Monday-Tuesday**: Device Tracking + 2FA (2 endpoints)
**Wednesday-Thursday**: DIDs Management + Analytics (2+ endpoints)
**Friday**: Testing, polish

### WEEK 3 - Cleanup
**Monday-Tuesday**: Remove legacy, deprecate APIs
**Wednesday-Friday**: Clean model fields, optimize database

---

## BACKEND STATUS

### ✅ FULLY IMPLEMENTED (All endpoints ready to use)

```
Authentication & Identity
├─ OTP registration (holder, issuer, verifier)
├─ Login & token refresh
├─ Password change & reset (forgot + reset)
├─ User profile management
└─ Device tracking

Credentials
├─ Create & issue credentials
├─ Store credentials (holder side)
├─ Retrieve credentials
├─ Revoke credentials
├─ Share credentials
├─ Batch operations
└─ Template management

Verification
├─ Generate presentations
├─ Verify credentials
├─ Check revocation status
├─ Check issuer status
├─ Verification results
└─ Verification analytics

Organizations
├─ CRUD operations
├─ Member management
├─ Role assignment
└─ Organization metadata

Admin
├─ User management (CRUD + suspend/reactivate)
├─ Organization approval
├─ Credential approval
├─ Reporting
├─ Audit logging
└─ 2FA setup

Trust Registry
├─ Accreditation management
└─ Authorization management

DIDs
├─ DID creation & storage
├─ DID retrieval
└─ DID operations

Audit
└─ Complete audit trail with filtering
```

### ⏳ NEED BACKEND WORK (Before frontend can use)

```
CLEANUP TASKS:
├─ Remove 2 legacy endpoints
├─ Add deprecation headers to 3 endpoints
├─ Remove 10+ unused model fields
└─ Create cleanup migrations

OPTIONAL ENHANCEMENTS:
├─ Add filtering for DIDs
├─ Add bulk DID operations
├─ Add analytics export formats
└─ Add audit log export
```

---

## BACKEND CODE EXAMPLES FOR CLEANUP

### Remove Legacy Endpoint
```python
# backend2/identity/urls.py - REMOVE THIS:
path('auth/register-holder/', views.RegisterHolderView.as_view(), name='register-holder'),
path('auth/register-user/', views.RegisterUserView.as_view(), name='register-user'),
```

### Add Deprecation Header
```python
# backend2/credentials/views/templates.py
from django.utils.deprecation import MiddlewareMixin
from datetime import datetime

class DeprecatedTemplatesView(APIView):
    def get(self, request):
        # Add deprecation headers
        response = Response(data)
        response['Deprecation'] = 'true'
        response['Sunset'] = 'Sun, 01 Jan 2027 00:00:00 GMT'
        response['Warning'] = '299 - "This endpoint is deprecated. Use /credentials/templates/ instead"'
        return response
```

### Clean Model Fields
```python
# backend2/credentials/models.py
class Credential(models.Model):
    # REMOVE these fields:
    # credential_metadata = models.JSONField(default=dict, blank=True)  # ← DELETE
    # credential_format = models.CharField(default='JWT')  # ← DELETE
    # revocation_reason = models.CharField(blank=True)  # ← DELETE
    # revocation_timestamp = models.DateTimeField(null=True)  # ← DELETE
    
    # Create migration:
    # python manage.py makemigrations credentials
    # python manage.py migrate
```

---

## NEXT STEPS

### TODAY (Get Ready)
1. Review this document
2. Understand what's left
3. Plan sprint

### TOMORROW (Start Medium Priority)
1. Implement Report Export UI (1-2 hours)
2. Test export functionality
3. Implement Audit Log detail views (1-2 hours)

### THIS WEEK (Continue Medium)
1. Org Members management
2. Start Trust Registry

### NEXT WEEK (Low Priority)
1. Device Tracking
2. 2FA Setup
3. DIDs Management
4. Analytics

### WEEK 3 (Cleanup)
1. Remove legacy endpoints
2. Add deprecation headers
3. Clean model fields
4. Optimize database

---

## FILES TO CREATE (COMPLETE LIST)

### Frontend API Files (10 new)
```
frontend/src/modules/admin/features/trust-registry/trust-registry.api.ts
frontend/src/modules/admin/features/trust-registry/trust-registry.types.ts
frontend/src/modules/admin/features/trust-registry/trust-registry.hook.ts
frontend/src/modules/auth/features/2fa/2fa.api.ts
frontend/src/modules/auth/features/2fa/2fa.types.ts
frontend/src/modules/auth/features/2fa/2fa.hook.ts
frontend/src/modules/admin/features/dids/dids.api.ts
frontend/src/modules/admin/features/dids/dids.types.ts
frontend/src/modules/admin/features/dids/dids.hook.ts
frontend/src/modules/verifier/features/analytics/analytics.api.ts
frontend/src/modules/verifier/features/analytics/analytics.types.ts
frontend/src/modules/verifier/features/analytics/analytics.hook.ts
frontend/src/modules/auth/features/device/device.api.ts
frontend/src/modules/auth/features/device/device.types.ts
frontend/src/modules/auth/features/device/device.hook.ts
```

### Frontend Component Files (8 new)
```
frontend/src/pages/admin/TrustRegistryPage.tsx
frontend/src/pages/admin/DIDsPage.tsx
frontend/src/pages/holder/MyDIDsPage.tsx
frontend/src/pages/verifier/AnalyticsPage.tsx
frontend/src/pages/settings/SecurityPage.tsx
frontend/src/modules/admin/components/AuditLogModal.tsx
frontend/src/modules/admin/components/OrganizationMembersTab.tsx
frontend/src/modules/auth/components/Enable2FADialog.tsx
```

### Backend Migration Files (1 new)
```
backend2/credentials/migrations/XXXX_remove_unused_fields.py
```

---

## VALIDATION CHECKLIST

### Before Starting Frontend Work
- [ ] All backend endpoints tested and working
- [ ] Response formats documented
- [ ] Required query parameters documented
- [ ] Error responses documented
- [ ] Pagination working correctly

### After Implementing Each Feature
- [ ] API calls work (Network tab shows 200)
- [ ] Data displays correctly
- [ ] Filters work
- [ ] Search works
- [ ] Create/Edit/Delete work
- [ ] Error handling works
- [ ] Loading states show
- [ ] No TypeScript errors
- [ ] No console warnings
- [ ] Mobile responsive
- [ ] Accessibility check (keyboard navigation)

### Final Integration Test
- [ ] All 31 endpoints wired
- [ ] 100% backend integration achieved
- [ ] Zero compilation errors
- [ ] Zero runtime errors
- [ ] Full end-to-end flow works
- [ ] Documentation updated

---

## TOOLS & DEPENDENCIES

### Already Available
```
React Query - For server state management ✅
react-hook-form - For form handling ✅
zod - For validation ✅
Sonner - For toasts ✅
Radix UI - For components ✅
Chart.js - For analytics (if needed)
TailwindCSS - For styling ✅
```

### May Need to Install
```
react-chartjs-2 - For analytics charts
chart.js - Charting library
html2pdf - For PDF export (optional, backend handles)
qrcode.react - For 2FA QR codes
```

---

## FINAL STATUS

```
OVERALL COMPLETION: 70% → 100% (30% remaining)

✅ DONE (155+ endpoints):
- Authentication & Authorization
- Credential Management
- Verification Engine
- Basic Admin Features
- Audit Logging

⏳ IN PROGRESS (9 endpoints):
- High Priority Complete (3 feature groups)

📋 TO DO (31 endpoints):
- Medium Priority (4 feature groups, 14 endpoints)
- Low Priority (4 features, 12 endpoints)
- Cleanup (5 tasks, 5+ endpoints)

🚀 READY TO SHIP: Yes (70% is production-ready)
```

**Estimated completion: 5-6 developer days for 100% integration**

