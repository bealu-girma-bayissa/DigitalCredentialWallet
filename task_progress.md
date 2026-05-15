# Task Progress - Fix Bad Request Errors

## Issues Found:

### Issue 1: `issuer_accreditation__accredited_by` field does not exist on Organization model
- **Files affected:** `backend2/credentials/views/issuer_template_views.py` (lines 36, 47, 143, 177, 201)
- The Organization model has no `issuer_accreditation` relation, causing FieldError/500 errors in all issuer template views

### Issue 2: AdminOrgMemberView URL pattern uses `<uuid:user_id>` but functions use it as user ID
- **Files affected:** `backend2/organizations/views/admin_org_views.py`, `backend2/organizations/urls.py`
- The URL path expects UUID, but the frontend sends OrganizationMember.id (integer AutoField)
- The backend `remove_member` filters by `user_id` (actual user UUID), not member ID

### Issue 3: OrganizationAdminSerializer uses `fields = '__all__'` potentially leaking sensitive data
- **Files affected:** `backend2/organizations/serializers/admin_org_serializers.py`
- Also OrganizationDocumentSerializer uses `__all__`

### Issue 4: AdminOrgPendingView returns ALL organizations instead of pending only
- **Files affected:** `backend2/organizations/views/admin_org_views.py`

### Issue 5: AdminOrgDetailView doesn't prefetch related data  
- **Files affected:** `backend2/organizations/services/admin_org_service.py`