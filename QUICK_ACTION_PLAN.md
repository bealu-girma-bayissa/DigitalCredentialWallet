# Quick Action Plan - Next 7 Days

## Day 1: Report Export (1-2 hours)

**What**: Allow admin to export reports as PDF/CSV

**Files to Modify**:
- `frontend/src/modules/admin/features/reports/reports.api.ts`
- `frontend/src/pages/admin/ReportsPage.tsx`

**Steps**:
1. Add function to reports.api.ts:
```typescript
export const exportReport = async (
  reportType: string,
  format: 'pdf' | 'csv'
) => {
  const response = await baseClient.get(
    `/admin/reports/${reportType}/export/`,
    { params: { format }, responseType: 'blob' }
  );
  
  const url = URL.createObjectURL(response.data);
  const link = document.createElement('a');
  link.href = url;
  link.download = `report.${format}`;
  link.click();
};
```

2. Add export buttons to ReportsPage.tsx for each report type

3. Test: Click export buttons, verify files download

**Done**: ✅ Backend ready, just wire UI

---

## Day 2: Audit Log Filtering (1-2 hours)

**What**: Add user-specific and credential-specific audit logs

**Files to Modify**:
- `frontend/src/modules/admin/features/audit-logs/audit-logs.api.ts`
- User detail page (admin)
- Credential detail page (issuer/holder)

**Steps**:
1. Add to audit-logs.api.ts:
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

2. Add "View Audit Logs" button to user/credential detail pages
3. Show logs in modal when clicked

**Done**: ✅ Backend ready

---

## Day 3: Organization Member Management (2-3 hours)

**What**: Add/remove organization members

**Files to Create**:
- `frontend/src/modules/admin/features/organizations/organizations.api.ts` (enhance)

**Files to Modify**:
- Organization detail/management page

**Steps**:
1. Add to organizations.api.ts:
```typescript
getMembers: async (orgId: string) => {
  const response = await baseClient.get(
    `/organizations/admin/organizations/${orgId}/members/`
  );
  return response.data;
};

addMember: async (orgId: string, data: any) => {
  const response = await baseClient.post(
    `/organizations/admin/organizations/${orgId}/members/`,
    data
  );
  return response.data;
};

removeMember: async (orgId: string, memberId: string) => {
  await baseClient.delete(
    `/organizations/admin/organizations/${orgId}/members/${memberId}/`
  );
};
```

2. Add members tab to org detail page
3. Show table of members with add/remove buttons
4. Add modal to search and add new members

**Done**: ✅ Backend ready

---

## Days 4-5: Trust Registry Management (4-5 hours)

**What**: Admin panel for managing organization accreditations and authorizations

**Files to Create**:
- `frontend/src/modules/admin/features/trust-registry/trust-registry.api.ts` (NEW)
- `frontend/src/modules/admin/features/trust-registry/trust-registry.types.ts` (NEW)
- `frontend/src/modules/admin/features/trust-registry/trust-registry.hook.ts` (NEW)
- `frontend/src/pages/admin/TrustRegistryPage.tsx` (NEW)

**Steps**:
1. Create API following Template 1
2. Create types following Template 2
3. Create hooks following Template 3
4. Create page with two tabs:
   - Tab 1: Accreditations CRUD
   - Tab 2: Authorizations CRUD
5. Add route to app router
6. Add menu item to admin sidebar

**Done**: ✅ Backend ready, biggest feature

---

## Days 6-7: Low Priority Quick Wins (3-4 hours)

Choose one or more:

**Option A: Device Tracking (1-2 hours)**
- Show logged-in devices on account settings
- Add "logout from device" button

**Option B: 2FA Setup (1-2 hours)**
- Add 2FA section to account settings
- Show QR code for authenticator app

**Option C: DID Management (2-3 hours)**
- Create simple list page
- Show DIDs with export button

---

## Week 2: Low Priority Features

### Days 1-3: DID Management (3-4 hours)
Use CRUD template to create full CRUD page

### Days 4-5: Device Tracking (2-3 hours)
Simple list of devices with logout option

### Days 6-7: 2FA Setup (2-3 hours)
Settings page with QR code and backup codes

---

## Week 3: Cleanup

### Days 1-2: Remove Legacy Endpoints (1 day)
```
DELETE from urls.py:
- /api/auth/register-holder/
- /api/auth/register-user/

DELETE from templates:
- /api/credentials/issuer/templates-legacy/
```

### Days 3-5: Deprecate Old APIs (1 day)
Mark endpoints as 410 Gone

### Days 6-7: Clean Model Fields (1-2 days)
Create migrations to remove unused fields

---

## Command to Start Implementation

1. Copy Template 1-4 from IMPLEMENTATION_CODE_TEMPLATES.md
2. Create new feature folder:
```bash
mkdir -p frontend/src/modules/admin/features/[feature-name]
touch frontend/src/modules/admin/features/[feature-name]/{api,types,hook}.ts
```

3. Replace [feature-name] with actual name
4. Replace endpoint URLs with actual backend URLs
5. Replace field names with actual model fields
6. Test in browser

---

## Backend Endpoints Reference

### Already Ready to Use:

**Report Export**:
```
GET /api/admin/reports/{type}/export/?format=pdf|csv
```

**Audit Logs**:
```
GET /api/audit-logs/logs/
GET /api/audit-logs/logs/users/{user_id}/
GET /api/audit-logs/logs/credentials/{credential_id}/
```

**Organization Members**:
```
GET    /api/organizations/admin/organizations/{pk}/members/
POST   /api/organizations/admin/organizations/{pk}/members/
DELETE /api/organizations/admin/organizations/{pk}/members/{member_id}/
```

**Trust Registry**:
```
GET    /api/trust-registry/accreditations/
POST   /api/trust-registry/accreditations/
PATCH  /api/trust-registry/accreditations/{id}/
DELETE /api/trust-registry/accreditations/{id}/

GET    /api/trust-registry/authorizations/
POST   /api/trust-registry/authorizations/
PATCH  /api/trust-registry/authorizations/{id}/
DELETE /api/trust-registry/authorizations/{id}/
```

**DID Management**:
```
GET    /api/dids/
GET    /api/dids/{id}/
POST   /api/dids/
PATCH  /api/dids/{id}/
DELETE /api/dids/{id}/
```

**Device Tracking**:
```
GET    /api/auth/device/
POST   /api/auth/device/
DELETE /api/auth/device/{id}/
```

**2FA**:
```
POST /api/admin/2fa/enable/
POST /api/admin/2fa/verify/
POST /api/admin/2fa/disable/
```

**Verification Analytics**:
```
GET /api/verification/analytics/summary/
GET /api/verification/analytics/trends/
```

---

## Verification Checklist

After implementing each feature:

- [ ] API is called (check Network tab)
- [ ] Data displays in table/list
- [ ] Search works
- [ ] Filters work
- [ ] Create button works
- [ ] Edit button works
- [ ] Delete button works
- [ ] No TypeScript errors: `npm run type-check`
- [ ] No ESLint errors: `npm run lint`
- [ ] Works on mobile (responsive)
- [ ] Loading states visible
- [ ] Error messages clear
- [ ] Success messages show
- [ ] No console errors

---

## Quick Copy-Paste: API Function Template

```typescript
// For quick implementation - copy and adapt

export const newFeatureApi = {
  list: async (page = 1, pageSize = 25, filters?: any) => {
    const params = { page, page_size: pageSize, ...filters };
    const response = await baseClient.get('/api/endpoint/', { params });
    return response.data;
  },
  
  get: async (id: string) => {
    const response = await baseClient.get(`/api/endpoint/${id}/`);
    return response.data;
  },
  
  create: async (data: any) => {
    const response = await baseClient.post('/api/endpoint/', data);
    return response.data;
  },
  
  update: async (id: string, data: any) => {
    const response = await baseClient.patch(`/api/endpoint/${id}/`, data);
    return response.data;
  },
  
  delete: async (id: string) => {
    await baseClient.delete(`/api/endpoint/${id}/`);
  },
};
```

Replace `/api/endpoint/` with actual backend endpoint path.

---

## Questions to Ask Before Implementation

1. **Endpoint correct?** - Check backend URLs match exactly
2. **Response structure?** - Check what fields backend returns
3. **Required fields?** - Check which fields are required for create/update
4. **Filters supported?** - Check what query parameters backend accepts
5. **Pagination?** - Check if endpoint supports page/page_size
6. **Permissions?** - Check if current user can access

---

## Support Resources

- **Code Templates**: See IMPLEMENTATION_CODE_TEMPLATES.md
- **Roadmap**: See REMAINING_INTEGRATION_ROADMAP.md
- **Previous Examples**:
  - Password Reset: ForgotPasswordDialog.tsx, ResetPasswordDialog.tsx
  - User Management: AdminUsersPage.tsx
  - Verification Search: HistoryPage.tsx filters
  - Audit Logs: AuditLogsPage.tsx (already done)

---

## Total Time Breakdown

| Task | Time | Status |
|------|------|--------|
| Report Export | 1-2h | ⏳ Ready |
| Audit Log Filters | 1-2h | ⏳ Ready |
| Org Members | 2-3h | ⏳ Ready |
| Trust Registry | 4-5h | ⏳ Ready |
| **Subtotal Week 1** | **8-12h** | **⏳** |
| Device Tracking | 1-2h | ⏳ Ready |
| 2FA Setup | 1-2h | ⏳ Ready |
| DID Management | 2-3h | ⏳ Ready |
| **Subtotal Week 2** | **4-7h** | **⏳** |
| Cleanup | 3-4h | ⏳ Ready |
| **Total Remaining** | **15-23h** | **⏳** |

**Can be completed in 2-3 weeks by one developer.**

---

## Next Command

When ready to start:

```bash
# Check all backend endpoints are working
curl http://localhost:8000/api/admin/reports/overview/export/

# Start with Report Export implementation
# Follow Day 1 above
```
