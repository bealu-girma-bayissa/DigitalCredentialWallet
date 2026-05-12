# Remaining Integration Roadmap

## Status Summary
- **Total Backend Endpoints**: 220+
- **Completed**: 9 endpoints (HIGH PRIORITY - 100%)
- **Remaining**: 31 endpoints to integrate
- **Current Integration**: 70% of backend working

---

## 🟡 MEDIUM PRIORITY - 14 Endpoints (2-3 weeks)

### 1. Trust Registry Management (8 endpoints) ⏱️ 5-7 days

**Purpose**: Admin panel to manage organization accreditations and authorizations

**Backend Status**: ✅ READY
```
POST   /api/trust-registry/accreditations/               Create accreditation
GET    /api/trust-registry/accreditations/               List accreditations
PATCH  /api/trust-registry/accreditations/{id}/          Update accreditation
DELETE /api/trust-registry/accreditations/{id}/          Delete accreditation

POST   /api/trust-registry/authorizations/               Create authorization
GET    /api/trust-registry/authorizations/               List authorizations
PATCH  /api/trust-registry/authorizations/{id}/          Update authorization
DELETE /api/trust-registry/authorizations/{id}/          Delete authorization
```

**Implementation Steps**:
1. Create API functions in `frontend/src/modules/admin/features/trust-registry/trust-registry.api.ts` (NEW)
2. Create types in `frontend/src/modules/admin/features/trust-registry/trust-registry.types.ts` (NEW)
3. Create React hooks in `frontend/src/modules/admin/features/trust-registry/trust-registry.hook.ts` (NEW)
4. Create admin page: `frontend/src/pages/admin/TrustRegistryPage.tsx` (NEW)
   - Tab 1: Accreditations CRUD table with approval workflow
   - Tab 2: Authorizations CRUD table with role assignment
5. Add route to app router
6. Add menu item to admin sidebar

**Key Features**:
- Table with accreditation/authorization list
- Modal for create/edit forms
- Approval workflow buttons
- Search and filter by organization
- Bulk actions (approve/reject multiple)

---

### 2. Report Export Functionality (1 endpoint) ⏱️ 1 day

**Purpose**: Export reports to PDF/CSV

**Backend Status**: ✅ READY
```
GET /api/admin/reports/{type}/export/    Export report as PDF/CSV
```

**Implementation Steps**:
1. Add to `frontend/src/modules/admin/features/reports/reports.api.ts`:
```typescript
export const exportReport = async (
  reportType: string,
  format: 'pdf' | 'csv',
  dateFrom?: string,
  dateTo?: string
) => {
  const response = await baseClient.get(
    `/admin/reports/${reportType}/export/`,
    {
      params: { format, date_from: dateFrom, date_to: dateTo },
      responseType: 'blob'
    }
  );
  
  // Trigger download
  const url = URL.createObjectURL(response.data);
  const link = document.createElement('a');
  link.href = url;
  link.download = `report-${reportType}-${Date.now()}.${format === 'pdf' ? 'pdf' : 'csv'}`;
  link.click();
  
  return response.data;
};
```

2. Enhance `frontend/src/pages/admin/ReportsPage.tsx`:
   - Add format selector (PDF/CSV)
   - Add export button near each report type
   - Show export progress

**Files to Modify**:
- `frontend/src/modules/admin/features/reports/reports.api.ts`
- `frontend/src/pages/admin/ReportsPage.tsx`

---

### 3. Organization Member Management (2 endpoints) ⏱️ 2-3 days

**Purpose**: Add/remove members from organizations, manage roles

**Backend Status**: ✅ READY
```
GET    /api/organizations/admin/organizations/{pk}/members/     List members
POST   /api/organizations/admin/organizations/{pk}/members/     Add member
DELETE /api/organizations/admin/organizations/{pk}/members/{member_id}/  Remove member
```

**Implementation Steps**:
1. Add to `frontend/src/modules/admin/features/organizations/organizations.api.ts`:
```typescript
getOrganizationMembers: async (orgId: string) => {
  const response = await baseClient.get(
    `/organizations/admin/organizations/${orgId}/members/`
  );
  return response.data;
};

addOrganizationMember: async (orgId: string, userId: string, role: string) => {
  const response = await baseClient.post(
    `/organizations/admin/organizations/${orgId}/members/`,
    { user_id: userId, role }
  );
  return response.data;
};

removeOrganizationMember: async (orgId: string, memberId: string) => {
  await baseClient.delete(
    `/organizations/admin/organizations/${orgId}/members/${memberId}/`
  );
};
```

2. Enhance organization detail page with members tab
3. Add member modal with user search

**Files to Modify**:
- `frontend/src/modules/admin/features/organizations/organizations.api.ts`
- `frontend/src/pages/admin/OrganizationsPage.tsx` (or detail page)

---

### 4. Audit Log Filtering (3 endpoints) ⏱️ 1-2 days

**Purpose**: Enhanced audit log viewing with advanced filters

**Backend Status**: ✅ READY (Already implemented - just expose in UI)
```
GET /api/audit-logs/logs/users/{id}/          User's audit logs
GET /api/audit-logs/logs/credentials/{id}/    Credential audit logs
GET /api/audit-logs/logs/                     General audit logs with filters
```

**Implementation Steps**:
1. Update `frontend/src/modules/admin/features/audit-logs/audit-logs.api.ts`:
```typescript
getCredentialAuditLogs: async (credentialId: string) => {
  const response = await baseClient.get(
    `/audit-logs/logs/credentials/${credentialId}/`
  );
  return response.data;
};

getUserAuditLogs: async (userId: string) => {
  const response = await baseClient.get(
    `/audit-logs/logs/users/${userId}/`
  );
  return response.data;
};
```

2. Add credential audit logs button to credential detail pages
3. Add user audit logs button to user detail pages
4. Already has filters - just ensure they're being passed

**Files to Modify**:
- `frontend/src/modules/admin/features/audit-logs/audit-logs.api.ts`
- Credential detail pages (issuer/holder)
- User detail page (admin)

---

## 🟢 LOW PRIORITY - 12 Endpoints (2-3 weeks)

### 5. DID Management UI (5 endpoints) ⏱️ 3-4 days

**Purpose**: View/manage DIDs (auto-created, mostly read-only)

**Backend Status**: ✅ READY
```
GET    /api/dids/                    List DIDs
GET    /api/dids/{id}/               Get DID detail
POST   /api/dids/                    Create DID
PATCH  /api/dids/{id}/               Update DID
DELETE /api/dids/{id}/               Delete DID
```

**Implementation Steps**:
1. Create DID management page: `frontend/src/pages/admin/DIDsPage.tsx` (NEW)
2. Create API in `frontend/src/modules/admin/features/dids/dids.api.ts` (NEW)
3. Table showing: DID, type, holder, created_at, status
4. Export DID as JSON
5. Read-only operations (no delete/create in normal flow)

**Files to Create**:
- `frontend/src/pages/admin/DIDsPage.tsx`
- `frontend/src/modules/admin/features/dids/dids.api.ts`
- `frontend/src/modules/admin/features/dids/dids.types.ts`
- `frontend/src/modules/admin/features/dids/dids.hook.ts`

---

### 6. Device Tracking (1 endpoint) ⏱️ 1-2 days

**Purpose**: Track user login devices for security

**Backend Status**: ✅ READY
```
GET    /api/auth/device/              List user devices
POST   /api/auth/device/              Register device
DELETE /api/auth/device/{id}/         Remove device
```

**Implementation Steps**:
1. Add to account settings page
2. Show logged-in devices: IP, browser, OS, last active
3. Allow "logout from device" button
4. Add "logout from all devices" button

**Files to Modify**:
- `frontend/src/pages/settings/AccountSecurityPage.tsx` (or similar)

---

### 7. Verification Analytics (2 endpoints) ⏱️ 2-3 days

**Purpose**: Trend analysis and analytics dashboard

**Backend Status**: ✅ READY
```
GET /api/verification/analytics/summary/    Aggregated stats
GET /api/verification/analytics/trends/     Trend analysis over time
```

**Implementation Steps**:
1. Add analytics dashboard widget
2. Show verification trends (line chart)
3. Show success/failure rates (pie chart)
4. Show top credential types (bar chart)

**Files to Create/Modify**:
- `frontend/src/modules/verifier/features/analytics/` (NEW)
- `frontend/src/pages/verifier/AnalyticsPage.tsx` (NEW)

---

### 8. 2FA Setup (3 endpoints) ⏱️ 2-3 days

**Purpose**: Two-factor authentication for admins

**Backend Status**: ✅ READY
```
POST /api/admin/2fa/enable/              Enable 2FA
POST /api/admin/2fa/verify/              Verify 2FA code
POST /api/admin/2fa/disable/             Disable 2FA
```

**Implementation Steps**:
1. Add 2FA section to admin account settings
2. Show QR code for authenticator app
3. Backup codes list
4. Disable 2FA with password confirmation

**Files to Modify**:
- `frontend/src/pages/admin/AccountSettingsPage.tsx` (NEW)

---

### 9. Mobile Alternative Auth (2 endpoints) ⏱️ 2-3 days

**Purpose**: DID-based authentication alternative to OTP

**Backend Status**: ✅ READY
```
POST /api/auth/mobile/register/         DID-based registration
POST /api/auth/mobile/challenge/        Challenge-response auth
POST /api/auth/mobile/verify/           Verify signature
```

**Implementation Steps**:
1. Mobile app already supports this (not needed in web)
2. Optional: Web fallback for credential-based login
3. Document for future use

---

## ⚪ CLEANUP - Technical Debt (1 week)

### 1. Remove Legacy Endpoints (2 endpoints) ⏱️ 1 day

**Legacy endpoints to remove**:
```
POST /api/auth/register-holder/         ← Use new OTP-based flow
POST /api/auth/register-user/           ← Use new role-based flow
```

**Files to Modify**:
- `backend2/identity/urls.py` - Remove these routes
- `backend2/identity/views/auth.py` - Remove these views

---

### 2. Deprecate Old APIs (3 endpoints) ⏱️ 1 day

**Old endpoints to mark as deprecated**:
```
GET  /api/credentials/issuer/templates-legacy/
POST /api/credentials/issuer/templates-legacy/{pk}/
GET  /api/credentials/issuer/templates-legacy/{pk}/preview/
```

**Action**:
- Return 410 Gone or add deprecation header
- Update documentation
- Migrate any remaining usage

---

### 3. Clean Unused Model Fields (Multiple) ⏱️ 2-3 days

**Fields to consider removing or archiving**:

**Credential Model**:
- `credential_metadata` - Never displayed
- `credential_format` - Not used
- `revocation_reason` - Not shown in UI
- `revocation_timestamp` - Not shown in UI

**Verification Model**:
- `verification_metadata` - Not displayed
- `verification_confidence` - Never shown
- `failed_checks` - Not detailed

**Organization Model**:
- `organization_metadata` - Custom data never used
- `legal_framework` - Not shown
- `accreditation_level` - Not in UI
- `feature_flags` - Hardcoded instead

**Action**:
- Create migration to mark as deprecated
- Move to archive table if needed
- Update documentation

---

## Implementation Strategy

### Phase 1: Medium Priority Quick Wins (Week 1)
1. **Day 1**: Report Export (1 endpoint) - easiest
2. **Days 2-3**: Audit Log Filtering (3 endpoints)
3. **Days 4-5**: Organization Members (2 endpoints)
4. **Days 6-7**: Trust Registry Admin (8 endpoints) - hardest

**Effort**: ~25-30 developer hours

### Phase 2: Low Priority Features (Week 2)
1. **Days 1-2**: Device Tracking (1 endpoint)
2. **Days 3-4**: 2FA Setup (3 endpoints)
3. **Days 5-7**: DID Management (5 endpoints)
4. **Optional**: Verification Analytics (2 endpoints)

**Effort**: ~15-20 developer hours

### Phase 3: Cleanup (Week 3)
1. **Days 1-2**: Remove legacy endpoints
2. **Days 3-4**: Deprecate old APIs
3. **Days 5-7**: Clean unused model fields

**Effort**: ~10-15 developer hours

---

## Code Patterns to Reuse

### Pattern 1: CRUD API Functions
```typescript
// Create API object with CRUD operations
export const entityApi = {
  list: async (filters?) => {
    const response = await baseClient.get('/endpoint/', { params: filters });
    return response.data;
  },
  
  get: async (id) => {
    const response = await baseClient.get(`/endpoint/${id}/`);
    return response.data;
  },
  
  create: async (data) => {
    const response = await baseClient.post('/endpoint/', data);
    return response.data;
  },
  
  update: async (id, data) => {
    const response = await baseClient.patch(`/endpoint/${id}/`, data);
    return response.data;
  },
  
  delete: async (id) => {
    await baseClient.delete(`/endpoint/${id}/`);
  },
};
```

### Pattern 2: React Hooks
```typescript
export const useEntity = (initialFilters?) => {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const load = async (filters = initialFilters) => {
    setIsLoading(true);
    try {
      const result = await entityApi.list(filters);
      setData(result);
    } finally {
      setIsLoading(false);
    }
  };
  
  useEffect(() => {
    load();
  }, []);
  
  return { data, isLoading, reload: load };
};
```

### Pattern 3: CRUD Table Component
```typescript
// Use same pattern as UsersPage, HistoryPage:
// 1. Search input
// 2. Filter dropdowns
// 3. Action buttons (Create, Edit, Delete)
// 4. Confirmation dialogs
// 5. Success/error toast notifications
// 6. Pagination if needed
```

### Pattern 4: Modal Forms
```typescript
// Use same pattern as ForgotPasswordDialog, ResetPasswordDialog:
// 1. Dialog wrapper
// 2. Form with react-hook-form
// 3. Loading state
// 4. Error display
// 5. Success confirmation
```

---

## Quick Implementation Checklist

For each feature:
- [ ] Create API functions
- [ ] Create TypeScript types
- [ ] Create React hooks
- [ ] Create UI components
- [ ] Add form validation
- [ ] Add error handling
- [ ] Add success messages
- [ ] Add loading states
- [ ] Test in browser
- [ ] Handle edge cases
- [ ] Add keyboard shortcuts if needed
- [ ] Update documentation

---

## Files Already Existing (Partially Done)

These already have partial implementation:
- ✅ Audit Logs page (just add user/credential filters)
- ✅ Reports page (just add export button)
- ✅ Organization management (just add member section)
- ✅ User management (just add audit log links)
- ✅ Verification history (search filters added)

These can be enhanced without creating new files.

---

## Total Effort Estimate

| Priority | Features | Endpoints | Effort | Duration |
|----------|----------|-----------|--------|----------|
| HIGH | 3 features | 9 | ✅ Done | Done |
| MEDIUM | 4 features | 14 | 25-30h | 3-4 days |
| LOW | 4 features | 12 | 15-20h | 2-3 days |
| CLEANUP | 3 tasks | 5+ | 10-15h | 1-2 days |
| **TOTAL** | **14 features** | **31+** | **50-65h** | **1-2 weeks** |

**Total project time**: ~80 developer hours from scratch (now 50-65h remaining)
