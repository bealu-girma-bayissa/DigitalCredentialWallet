# Issuer Onboarding & Branding System — Implementation Tasks

## Phase 2A: Issuer Onboarding & Branding

### Task 2A.1: Extend Organization Model
**Status**: pending
**Priority**: P0
**Effort**: 2 hours

**Description**: Add issuer-specific fields to Organization model

**Changes**:
- Add `issuer_id` (UUID, unique, nullable)
- Add `logo_url` (URLField, nullable)
- Add `seal_url` (URLField, nullable)
- Add `brand_color` (CharField, default='#000000')
- Add `status` (CharField, choices=['pending', 'approved', 'revoked'], default='pending')
- Add `approval_date` (DateTimeField, nullable)
- Add `approved_by` (ForeignKey to User, nullable)

**Files**:
- `backend2/organizations/models.py` — Update Organization model
- `backend2/organizations/migrations/XXXX_add_issuer_fields.py` — Create migration

**Acceptance Criteria**:
- ✅ Organization model has all new fields
- ✅ Migration created and tested
- ✅ Existing organizations still work

---

### Task 2A.2: Create Signatory Model
**Status**: pending
**Priority**: P0
**Effort**: 2 hours

**Description**: Create Signatory model for issuer signatories

**Changes**:
- Create `Signatory` model with fields: id, organization, name, title, signature_url, is_primary, created_at, updated_at
- Add indexes on organization and is_primary

**Files**:
- `backend2/organizations/models.py` — Add Signatory model
- `backend2/organizations/migrations/XXXX_create_signatory.py` — Create migration

**Acceptance Criteria**:
- ✅ Signatory model created
- ✅ Migration created and tested
- ✅ Can create/read/update/delete signatories

---

### Task 2A.3: Create SignatoryService
**Status**: pending
**Priority**: P0
**Effort**: 2 hours

**Description**: Implement service for signatory management

**Changes**:
- Create `SignatoryService` class with methods:
  - `add_signatory(organization, data)` — Add new signatory
  - `get_signatories(organization)` — Get all signatories
  - `update_signatory(signatory_id, data)` — Update signatory
  - `delete_signatory(signatory_id)` — Delete signatory
  - `set_primary_signatory(signatory_id)` — Set as primary

**Files**:
- `backend2/organizations/services/signatory_service.py` — Create service

**Acceptance Criteria**:
- ✅ All methods implemented
- ✅ Proper error handling
- ✅ Unit tests pass

---

### Task 2A.4: Create Issuer Profile API Endpoints
**Status**: pending
**Priority**: P0
**Effort**: 3 hours

**Description**: Implement API endpoints for issuer profile management

**Endpoints**:
- `GET /issuer/profile/` — Get current issuer profile
- `PATCH /issuer/profile/` — Update issuer profile
- `POST /issuer/signatories/` — Add signatory
- `GET /issuer/signatories/` — List signatories
- `PATCH /issuer/signatories/{id}/` — Update signatory
- `DELETE /issuer/signatories/{id}/` — Delete signatory
- `POST /issuer/signatories/{id}/set-primary/` — Set as primary

**Files**:
- `backend2/credentials/views/issuer_views.py` — Create views
- `backend2/credentials/serializers/issuer_serializer.py` — Create serializers
- `backend2/credentials/urls.py` — Add routes

**Acceptance Criteria**:
- ✅ All endpoints working
- ✅ Proper authentication/authorization
- ✅ Serializers validate input
- ✅ API tests pass

---

### Task 2A.5: Create Frontend Issuer Profile Page
**Status**: pending
**Priority**: P0
**Effort**: 4 hours

**Description**: Create frontend page for issuer profile management

**Components**:
- `ProfileForm` — Edit profile (name, logo, seal, colors)
- `SignatoryForm` — Add/edit signatory
- `SignatoryList` — List signatories with edit/delete

**Files**:
- `frontend/src/modules/issuer/features/profile/profile.api.ts` — API client
- `frontend/src/modules/issuer/features/profile/profile.hook.ts` — React hooks
- `frontend/src/modules/issuer/features/profile/profile.types.ts` — TypeScript types
- `frontend/src/modules/issuer/features/profile/components/ProfileForm.tsx` — Profile form
- `frontend/src/modules/issuer/features/profile/components/SignatoryForm.tsx` — Signatory form
- `frontend/src/modules/issuer/features/profile/components/SignatoryList.tsx` — Signatory list
- `frontend/src/pages/issuer/ProfilePage.tsx` — Main page

**Acceptance Criteria**:
- ✅ Can view issuer profile
- ✅ Can update profile (logo, seal, colors)
- ✅ Can add/edit/delete signatories
- ✅ Can set primary signatory
- ✅ Form validation works
- ✅ Error messages display

---

## Phase 2B: Template Management

### Task 2B.1: Create CredentialTemplate Model
**Status**: pending
**Priority**: P0
**Effort**: 2 hours

**Description**: Create CredentialTemplate model for credential templates

**Changes**:
- Create `CredentialTemplate` model with all fields
- Create `TemplateField` model for custom fields
- Add indexes on organization and is_active

**Files**:
- `backend2/credentials/models/templates.py` — Create models
- `backend2/credentials/migrations/XXXX_create_templates.py` — Create migration

**Acceptance Criteria**:
- ✅ Models created
- ✅ Migration created and tested
- ✅ Can create/read/update/delete templates

---

### Task 2B.2: Create TemplateService
**Status**: pending
**Priority**: P0
**Effort**: 3 hours

**Description**: Implement service for template management

**Changes**:
- Create `TemplateService` class with methods:
  - `create_template(organization, data)` — Create template
  - `get_templates(organization)` — Get all templates
  - `get_template(template_id)` — Get template details
  - `update_template(template_id, data)` — Update template
  - `deactivate_template(template_id)` — Deactivate template
  - `preview_template(template_id, sample_data)` — Preview with data

**Files**:
- `backend2/credentials/services/template_service.py` — Create service

**Acceptance Criteria**:
- ✅ All methods implemented
- ✅ Proper error handling
- ✅ Unit tests pass

---

### Task 2B.3: Create Template API Endpoints
**Status**: pending
**Priority**: P0
**Effort**: 3 hours

**Description**: Implement API endpoints for template management

**Endpoints**:
- `POST /issuer/templates/` — Create template
- `GET /issuer/templates/` — List templates
- `GET /issuer/templates/{id}/` — Get template details
- `PATCH /issuer/templates/{id}/` — Update template
- `DELETE /issuer/templates/{id}/` — Deactivate template
- `POST /issuer/templates/{id}/preview/` — Preview template
- `GET /issuer/templates/types/` — Get template types
- `GET /issuer/templates/fonts/` — Get fonts
- `GET /issuer/templates/presets/` — Get presets

**Files**:
- `backend2/credentials/views/template_views.py` — Create views
- `backend2/credentials/serializers/template_serializer.py` — Create serializers
- `backend2/credentials/urls.py` — Add routes

**Acceptance Criteria**:
- ✅ All endpoints working
- ✅ Proper authentication/authorization
- ✅ Serializers validate input
- ✅ API tests pass

---

### Task 2B.4: Create Frontend Template Builder
**Status**: pending
**Priority**: P0
**Effort**: 6 hours

**Description**: Create frontend template builder with visual editor

**Components**:
- `TemplateBuilder` — Visual template editor with drag-and-drop
- `TemplatePreview` — Preview template with sample data
- `TemplateList` — List templates with edit/delete
- `TemplateForm` — Create/edit template

**Files**:
- `frontend/src/modules/issuer/features/templates/templates.api.ts` — API client
- `frontend/src/modules/issuer/features/templates/templates.hook.ts` — React hooks
- `frontend/src/modules/issuer/features/templates/templates.types.ts` — TypeScript types
- `frontend/src/modules/issuer/features/templates/components/TemplateBuilder.tsx` — Builder
- `frontend/src/modules/issuer/features/templates/components/TemplatePreview.tsx` — Preview
- `frontend/src/modules/issuer/features/templates/components/TemplateList.tsx` — List
- `frontend/src/modules/issuer/features/templates/components/TemplateForm.tsx` — Form
- `frontend/src/pages/issuer/TemplatesPage.tsx` — Main page
- `frontend/src/pages/issuer/TemplateBuilderPage.tsx` — Builder page

**Acceptance Criteria**:
- ✅ Can create new template
- ✅ Can select template type
- ✅ Can configure layout (orientation, background, font)
- ✅ Can set positions (logo, seal, QR, signature)
- ✅ Can define title and body text
- ✅ Can add custom fields
- ✅ Can preview with sample data
- ✅ Can save and edit templates
- ✅ Can deactivate templates

---

## Phase 2C: Issuing Credentials

### Task 2C.1: Create BulkIssuanceJob Model
**Status**: pending
**Priority**: P0
**Effort**: 1 hour

**Description**: Create BulkIssuanceJob model for tracking bulk issuance jobs

**Changes**:
- Create `BulkIssuanceJob` model with fields

**Files**:
- `backend2/credentials/models/bulk.py` — Create model
- `backend2/credentials/migrations/XXXX_create_bulk_job.py` — Create migration

**Acceptance Criteria**:
- ✅ Model created
- ✅ Migration created and tested

---

### Task 2C.2: Create IssuanceService
**Status**: pending
**Priority**: P0
**Effort**: 4 hours

**Description**: Implement service for credential issuance

**Changes**:
- Create/extend `IssuanceService` class with methods:
  - `issue_credential(organization, template_id, holder_email, field_values, expires_at)` — Issue credential
  - `preview_credential(template_id, holder_email, field_values)` — Preview credential
  - `generate_credential_pdf(credential)` — Generate PDF
  - `generate_qr_code(credential_id)` — Generate QR code
  - `send_credential_email(credential, holder_email)` — Send email

**Files**:
- `backend2/credentials/services/issuance_service.py` — Extend service

**Acceptance Criteria**:
- ✅ All methods implemented
- ✅ PDF generation works
- ✅ QR code generation works
- ✅ Email sending works
- ✅ Unit tests pass

---

### Task 2C.3: Create BulkIssuanceService
**Status**: pending
**Priority**: P0
**Effort**: 4 hours

**Description**: Implement service for bulk credential issuance

**Changes**:
- Create `BulkIssuanceService` class with methods:
  - `validate_csv(template_id, csv_file)` — Validate CSV
  - `process_bulk_csv(organization, template_id, csv_file)` — Process bulk issuance
  - `get_bulk_job_status(job_id)` — Get job status
  - `get_bulk_job_errors(job_id)` — Get error report

**Files**:
- `backend2/credentials/services/bulk_service.py` — Create service

**Acceptance Criteria**:
- ✅ All methods implemented
- ✅ CSV validation works
- ✅ Bulk processing works
- ✅ Error reporting works
- ✅ Unit tests pass

---

### Task 2C.4: Create Issuance API Endpoints
**Status**: pending
**Priority**: P0
**Effort**: 3 hours

**Description**: Implement API endpoints for credential issuance

**Endpoints**:
- `POST /issuer/credentials/issue/` — Issue credential
- `POST /issuer/credentials/issue/preview/` — Preview credential
- `POST /issuer/credentials/bulk/upload/` — Upload CSV
- `POST /issuer/credentials/bulk/validate/` — Validate CSV
- `GET /issuer/credentials/bulk/{job_id}/` — Get job status
- `GET /issuer/credentials/` — List credentials
- `GET /issuer/credentials/{id}/` — Get credential details
- `POST /issuer/credentials/{id}/revoke/` — Revoke credential
- `POST /issuer/credentials/{id}/expire/` — Expire credential
- `GET /issuer/credentials/{id}/pdf/` — Download PDF

**Files**:
- `backend2/credentials/views/issuance_views.py` — Create/extend views
- `backend2/credentials/serializers/issuance_serializer.py` — Create serializers
- `backend2/credentials/urls.py` — Add routes

**Acceptance Criteria**:
- ✅ All endpoints working
- ✅ Proper authentication/authorization
- ✅ Serializers validate input
- ✅ API tests pass

---

### Task 2C.5: Create Frontend Issuance Page
**Status**: pending
**Priority**: P0
**Effort**: 5 hours

**Description**: Create frontend page for credential issuance

**Components**:
- `CredentialForm` — Issue single credential
- `CredentialPreview` — Preview credential
- `BulkUploadForm` — Upload CSV
- `BulkProgress` — Monitor bulk progress
- `CredentialList` — List issued credentials

**Files**:
- `frontend/src/modules/issuer/features/issuance/issuance.api.ts` — API client
- `frontend/src/modules/issuer/features/issuance/issuance.hook.ts` — React hooks
- `frontend/src/modules/issuer/features/issuance/issuance.types.ts` — TypeScript types
- `frontend/src/modules/issuer/features/issuance/components/CredentialForm.tsx` — Form
- `frontend/src/modules/issuer/features/issuance/components/CredentialPreview.tsx` — Preview
- `frontend/src/modules/issuer/features/issuance/components/BulkUploadForm.tsx` — Upload
- `frontend/src/modules/issuer/features/issuance/components/BulkProgress.tsx` — Progress
- `frontend/src/modules/issuer/features/issuance/components/CredentialList.tsx` — List
- `frontend/src/pages/issuer/IssuancePage.tsx` — Main page
- `frontend/src/pages/issuer/BulkIssuancePage.tsx` — Bulk page

**Acceptance Criteria**:
- ✅ Can issue single credential
- ✅ Can preview credential
- ✅ Can upload CSV
- ✅ Can validate CSV
- ✅ Can monitor bulk progress
- ✅ Can view issued credentials
- ✅ Can revoke credentials
- ✅ Can expire credentials
- ✅ Can download PDF

---

### Task 2C.6: Create Frontend Credentials Page
**Status**: pending
**Priority**: P0
**Effort**: 3 hours

**Description**: Create frontend page for viewing issued credentials

**Components**:
- `CredentialList` — List credentials with filters
- `CredentialDetail` — View credential details
- `CredentialActions` — Revoke, expire, download

**Files**:
- `frontend/src/pages/issuer/CredentialsPage.tsx` — Main page
- `frontend/src/pages/issuer/CredentialDetailPage.tsx` — Detail page

**Acceptance Criteria**:
- ✅ Can view all issued credentials
- ✅ Can filter by status, template, date
- ✅ Can view credential details
- ✅ Can revoke credentials
- ✅ Can expire credentials
- ✅ Can download PDF

---

## Integration & Testing

### Task 2D.1: Integration Tests
**Status**: pending
**Priority**: P1
**Effort**: 4 hours

**Description**: Create integration tests for all services

**Tests**:
- Issuer registration and approval
- Template creation and preview
- Single credential issuance
- Bulk credential issuance
- Credential revocation and expiry

**Files**:
- `backend2/tests/test_issuer_profile.py` — Profile tests
- `backend2/tests/test_templates.py` — Template tests
- `backend2/tests/test_issuance.py` — Issuance tests
- `backend2/tests/test_bulk_issuance.py` — Bulk tests

**Acceptance Criteria**:
- ✅ All tests pass
- ✅ Coverage > 80%

---

### Task 2D.2: E2E Tests
**Status**: pending
**Priority**: P1
**Effort**: 4 hours

**Description**: Create E2E tests for complete workflows

**Tests**:
- Complete issuer onboarding
- Template creation and issuance
- Bulk issuance with CSV
- Credential verification

**Files**:
- `frontend/src/__tests__/e2e/issuer-onboarding.e2e.ts` — Onboarding E2E
- `frontend/src/__tests__/e2e/template-issuance.e2e.ts` — Issuance E2E
- `frontend/src/__tests__/e2e/bulk-issuance.e2e.ts` — Bulk E2E

**Acceptance Criteria**:
- ✅ All E2E tests pass
- ✅ Complete workflows work end-to-end

---

## Summary

**Total Tasks**: 16
**Total Effort**: ~50 hours
**Priority**: P0 (14 tasks), P1 (2 tasks)

**Phases**:
- Phase 2A (Onboarding & Branding): 5 tasks, ~13 hours
- Phase 2B (Template Management): 4 tasks, ~14 hours
- Phase 2C (Credential Issuance): 6 tasks, ~19 hours
- Integration & Testing: 2 tasks, ~8 hours

**Recommended Order**:
1. Backend models and migrations (2A.1, 2A.2, 2B.1, 2C.1)
2. Backend services (2A.3, 2B.2, 2C.2, 2C.3)
3. Backend API endpoints (2A.4, 2B.3, 2C.4)
4. Frontend pages and components (2A.5, 2B.4, 2C.5, 2C.6)
5. Integration and E2E tests (2D.1, 2D.2)
