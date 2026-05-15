# Task Progress - Fix Bad Request Errors ✅ COMPLETED

## Issues Fixed:

### Backend Fixes:

1. **`issuer_template_views.py`** - Fixed `Organization.DoesNotExist` crash on ALL issuer template/credential/stat views
   - Removed non-existent `issuer_accreditation__accredited_by` field lookup
   - Replaced with `OrganizationMember`-based `get_issuer_organization()` helper
   - Applied to: `IssuerTemplateListCreateView`, `IssuerTemplateDetailView`, `IssuerTemplatePreviewView`, `IssuerCredentialListView`, `IssuerCredentialStatsView`, `IssuerBulkUploadView`, `IssuerBulkValidateView`

2. **`admin_org_views.py`** - Fixed member management and pending list
   - Fixed `AdminOrgPendingView` - was returning ALL organizations, now filters by `['pending', 'submitted', 'under_review', 'verified']`
   - Fixed `AdminOrgMemberView.delete()` - URL sends `OrganizationMember.id` (AutoField integer), backend now looks up member record by id then uses `member.user_id`
   - Fixed `AdminOrgMemberView.patch()` - same fix for role change

3. **`admin_org_serializers.py`** - Fixed data exposure and serializer fields
   - Removed `__all__` from `OrganizationAdminSerializer` - explicit field list avoids leaking `private_key_encrypted`
   - Removed `__all__` from `OrganizationDetailAdminSerializer`
   - Added explicit `organization_type_name` and `created_by_email` fields to `OrganizationDetailAdminSerializer`

4. **`issuer_org_serializers.py`** - Fixed `OrganizationDocumentSerializer.__all__`

5. **`admin_org_service.py`** - Optimized `get_organization_details()` with select_related + prefetch_related

6. **`organizations/urls.py`** - Changed member URL pattern from `<uuid:user_id>` to `re_path` to accept both UUID and integer member IDs

### Frontend Fixes:

7. **`organizations.api.ts`** - Updated member management operations to use `memberId` (OrganizationMember.id)
8. **`OrganizationsManagementPage.tsx`** - Removed invalid `suspension_reason` field from update call