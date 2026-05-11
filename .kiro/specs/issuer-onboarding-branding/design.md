# Issuer Onboarding & Branding System — Design Document

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Issuer Portal                             │
├─────────────────────────────────────────────────────────────┤
│  Profile  │  Signatories  │  Templates  │  Issuance  │ Bulk │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                    API Layer                                 │
├─────────────────────────────────────────────────────────────┤
│  /issuer/profile/  │  /issuer/signatories/  │  /issuer/...  │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                    Service Layer                             │
├─────────────────────────────────────────────────────────────┤
│  IssuerProfileService  │  SignatoryService  │  TemplateService
│  IssuanceService       │  BulkIssuanceService
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                    Data Layer                                │
├─────────────────────────────────────────────────────────────┤
│  Organization  │  Signatory  │  CredentialTemplate  │  ...  │
└─────────────────────────────────────────────────────────────┘
```

## Database Schema

### Organization (Extended)
```
Organization
├── id (UUID, PK)
├── name (CharField)
├── description (TextField)
├── organization_type (CharField)
├── email (EmailField)
├── phone (CharField)
├── website (URLField)
├── is_active (BooleanField)
├── status (CharField: pending/approved/revoked) ← NEW
├── issuer_id (UUID, unique, nullable) ← NEW
├── logo_url (URLField, nullable) ← NEW
├── seal_url (URLField, nullable) ← NEW
├── brand_color (CharField, hex) ← NEW
├── approval_date (DateTimeField, nullable) ← NEW
├── approved_by (FK to User, nullable) ← NEW
├── created_at (DateTimeField)
└── updated_at (DateTimeField)
```

### Signatory (New)
```
Signatory
├── id (UUID, PK)
├── organization (FK to Organization)
├── name (CharField)
├── title (CharField)
├── signature_url (URLField)
├── is_primary (BooleanField, default=False)
├── created_at (DateTimeField)
└── updated_at (DateTimeField)
```

### CredentialTemplate (New)
```
CredentialTemplate
├── id (UUID, PK)
├── organization (FK to Organization)
├── name (CharField)
├── description (TextField, nullable)
├── template_type (CharField: certificate/academic/award/membership/attendance/custom)
├── orientation (CharField: portrait/landscape/card)
├── background_image_url (URLField, nullable)
├── background_preset (CharField, nullable)
├── font_style (CharField: default/serif/sans-serif/monospace)
├── border_style (CharField: none/solid/dashed/decorative)
├── accent_color (CharField, hex)
├── title (CharField)
├── body_text (TextField, supports {{variables}})
├── logo_position (JSONField: {x, y, width, height})
├── seal_position (JSONField: {x, y, width, height})
├── qr_code_position (JSONField: {x, y, width, height})
├── signature_position (JSONField: {x, y, width, height})
├── is_active (BooleanField, default=True)
├── created_at (DateTimeField)
└── updated_at (DateTimeField)
```

### TemplateField (New)
```
TemplateField
├── id (UUID, PK)
├── template (FK to CredentialTemplate)
├── field_name (CharField)
├── label (CharField)
├── field_type (CharField: text/number/date/dropdown)
├── is_required (BooleanField)
├── default_value (CharField, nullable)
├── dropdown_options (JSONField, nullable)
├── position (JSONField: {x, y, width, height})
└── order (PositiveIntegerField)
```

### BulkIssuanceJob (New)
```
BulkIssuanceJob
├── id (UUID, PK)
├── organization (FK to Organization)
├── template (FK to CredentialTemplate)
├── csv_file_url (URLField)
├── status (CharField: pending/processing/completed/failed)
├── total_rows (PositiveIntegerField)
├── success_count (PositiveIntegerField)
├── failed_count (PositiveIntegerField)
├── error_report (JSONField)
├── created_at (DateTimeField)
├── completed_at (DateTimeField, nullable)
└── created_by (FK to User)
```

## API Endpoints

### Issuer Profile
```
GET    /issuer/profile/
PATCH  /issuer/profile/
```

### Signatories
```
POST   /issuer/signatories/
GET    /issuer/signatories/
PATCH  /issuer/signatories/{id}/
DELETE /issuer/signatories/{id}/
POST   /issuer/signatories/{id}/set-primary/
```

### Templates
```
POST   /issuer/templates/
GET    /issuer/templates/
GET    /issuer/templates/{id}/
PATCH  /issuer/templates/{id}/
DELETE /issuer/templates/{id}/
POST   /issuer/templates/{id}/preview/
GET    /issuer/templates/types/
GET    /issuer/templates/fonts/
GET    /issuer/templates/presets/
```

### Credential Issuance
```
POST   /issuer/credentials/issue/
POST   /issuer/credentials/issue/preview/
GET    /issuer/credentials/
GET    /issuer/credentials/{id}/
POST   /issuer/credentials/{id}/revoke/
POST   /issuer/credentials/{id}/expire/
GET    /issuer/credentials/{id}/pdf/
```

### Bulk Issuance
```
POST   /issuer/credentials/bulk/upload/
POST   /issuer/credentials/bulk/validate/
GET    /issuer/credentials/bulk/{job_id}/
GET    /issuer/credentials/bulk/{job_id}/errors/
```

## Frontend Structure

```
frontend/src/modules/issuer/
├── features/
│   ├── profile/
│   │   ├── profile.api.ts
│   │   ├── profile.hook.ts
│   │   ├── profile.types.ts
│   │   ├── components/
│   │   │   ├── ProfileForm.tsx
│   │   │   ├── SignatoryForm.tsx
│   │   │   └── SignatoryList.tsx
│   │   └── index.ts
│   ├── templates/
│   │   ├── templates.api.ts
│   │   ├── templates.hook.ts
│   │   ├── templates.types.ts
│   │   ├── components/
│   │   │   ├── TemplateBuilder.tsx
│   │   │   ├── TemplatePreview.tsx
│   │   │   ├── TemplateList.tsx
│   │   │   └── TemplateForm.tsx
│   │   └── index.ts
│   ├── issuance/
│   │   ├── issuance.api.ts
│   │   ├── issuance.hook.ts
│   │   ├── issuance.types.ts
│   │   ├── components/
│   │   │   ├── CredentialForm.tsx
│   │   │   ├── CredentialPreview.tsx
│   │   │   ├── BulkUploadForm.tsx
│   │   │   ├── BulkProgress.tsx
│   │   │   └── CredentialList.tsx
│   │   └── index.ts
│   └── ...
├── pages/
│   ├── ProfilePage.tsx
│   ├── TemplatesPage.tsx
│   ├── TemplateBuilderPage.tsx
│   ├── IssuancePage.tsx
│   ├── BulkIssuancePage.tsx
│   └── CredentialsPage.tsx
└── layout/
    └── IssuerLayout.tsx
```

## Backend Structure

```
backend2/
├── credentials/
│   ├── models/
│   │   ├── credentials.py (extend with template fields)
│   │   ├── templates.py (NEW)
│   │   └── ...
│   ├── services/
│   │   ├── issuer_service.py (extend)
│   │   ├── template_service.py (NEW)
│   │   ├── issuance_service.py (extend)
│   │   ├── bulk_service.py (NEW)
│   │   └── ...
│   ├── views/
│   │   ├── issuer_views.py (NEW)
│   │   ├── template_views.py (NEW)
│   │   ├── issuance_views.py (extend)
│   │   └── ...
│   ├── serializers/
│   │   ├── issuer_serializer.py (NEW)
│   │   ├── template_serializer.py (NEW)
│   │   └── ...
│   └── urls.py (extend)
├── organizations/
│   ├── models.py (extend Organization)
│   ├── services/
│   │   └── signatory_service.py (NEW)
│   └── ...
└── ...
```

## Service Layer Design

### IssuerProfileService
```python
class IssuerProfileService:
    @staticmethod
    def get_issuer_profile(organization: Organization) -> dict
    
    @staticmethod
    def update_issuer_profile(organization: Organization, data: dict) -> Organization
    
    @staticmethod
    def approve_issuer(organization: Organization, approved_by: User) -> Organization
    
    @staticmethod
    def revoke_issuer(organization: Organization, reason: str) -> Organization
```

### SignatoryService
```python
class SignatoryService:
    @staticmethod
    def add_signatory(organization: Organization, data: dict) -> Signatory
    
    @staticmethod
    def get_signatories(organization: Organization) -> QuerySet
    
    @staticmethod
    def update_signatory(signatory_id: UUID, data: dict) -> Signatory
    
    @staticmethod
    def delete_signatory(signatory_id: UUID) -> None
    
    @staticmethod
    def set_primary_signatory(signatory_id: UUID) -> Signatory
```

### TemplateService
```python
class TemplateService:
    @staticmethod
    def create_template(organization: Organization, data: dict) -> CredentialTemplate
    
    @staticmethod
    def get_templates(organization: Organization) -> QuerySet
    
    @staticmethod
    def get_template(template_id: UUID) -> CredentialTemplate
    
    @staticmethod
    def update_template(template_id: UUID, data: dict) -> CredentialTemplate
    
    @staticmethod
    def deactivate_template(template_id: UUID) -> None
    
    @staticmethod
    def preview_template(template_id: UUID, sample_data: dict) -> dict
```

### IssuanceService
```python
class IssuanceService:
    @staticmethod
    def issue_credential(
        organization: Organization,
        template_id: UUID,
        holder_email: str,
        field_values: dict,
        expires_at: datetime = None
    ) -> Credential
    
    @staticmethod
    def preview_credential(
        template_id: UUID,
        holder_email: str,
        field_values: dict
    ) -> dict
    
    @staticmethod
    def generate_credential_pdf(credential: Credential) -> bytes
    
    @staticmethod
    def generate_qr_code(credential_id: UUID) -> str
    
    @staticmethod
    def send_credential_email(credential: Credential, holder_email: str) -> None
```

### BulkIssuanceService
```python
class BulkIssuanceService:
    @staticmethod
    def validate_csv(template_id: UUID, csv_file: UploadedFile) -> dict
    
    @staticmethod
    def process_bulk_csv(
        organization: Organization,
        template_id: UUID,
        csv_file: UploadedFile
    ) -> BulkIssuanceJob
    
    @staticmethod
    def get_bulk_job_status(job_id: UUID) -> dict
    
    @staticmethod
    def get_bulk_job_errors(job_id: UUID) -> list
```

## Frontend Hooks Design

### useIssuerProfile
```typescript
const {
  profile,
  isLoading,
  error,
  updateProfile,
  uploadLogo,
  uploadSeal
} = useIssuerProfile();
```

### useSignatories
```typescript
const {
  signatories,
  isLoading,
  error,
  addSignatory,
  updateSignatory,
  deleteSignatory,
  setPrimarySignatory
} = useSignatories();
```

### useTemplates
```typescript
const {
  templates,
  isLoading,
  error,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  previewTemplate
} = useTemplates();
```

### useCredentialIssuance
```typescript
const {
  isLoading,
  error,
  previewCredential,
  issueCredential
} = useCredentialIssuance();
```

### useBulkIssuance
```typescript
const {
  isLoading,
  error,
  validateCSV,
  uploadCSV,
  jobStatus,
  errors
} = useBulkIssuance();
```

## Data Flow Diagrams

### Issuer Registration & Approval
```
Issuer Registration
    ↓
Fill Profile (name, logo, seal, colors)
    ↓
Upload Signatory (name, title, signature)
    ↓
Submit Application
    ↓
Organization created with status=pending
    ↓
Admin Reviews
    ↓
Admin Approves
    ↓
System generates issuer_id
    ↓
Status = approved
    ↓
Issuer can create templates & issue credentials
```

### Template Creation
```
Select Template Type
    ↓
Configure Layout (orientation, background, font)
    ↓
Set Positions (logo, seal, QR, signature)
    ↓
Define Title & Body Text
    ↓
Add Custom Fields
    ↓
Preview with Sample Data
    ↓
Save Template
```

### Credential Issuance
```
Select Template
    ↓
Enter Holder Email & Field Values
    ↓
Preview Credential
    ↓
Click Issue
    ↓
System generates:
  - Credential ID
  - Verification URL
  - QR Code
  - PDF
    ↓
Send Email to Holder
    ↓
Credential appears in issued list
```

### Bulk Issuance
```
Select Template
    ↓
Upload CSV
    ↓
Validate CSV Format
    ↓
Process Each Row:
  - Create holder if needed
  - Issue credential
  - Generate PDF
  - Send email
    ↓
Monitor Progress
    ↓
View Error Report
```

## Security Considerations

1. **Authentication**: All endpoints require issuer role
2. **Authorization**: Issuer can only access their own data
3. **File Uploads**: Validate file types and sizes
4. **CSV Processing**: Validate email addresses and required fields
5. **Credential Immutability**: Signed credentials cannot be modified
6. **Rate Limiting**: Limit bulk issuance to prevent abuse
7. **Audit Logging**: Log all issuer actions

## Performance Considerations

1. **Template Caching**: Cache template definitions
2. **PDF Generation**: Use async task queue for PDF generation
3. **Bulk Processing**: Use Celery for async CSV processing
4. **Database Indexes**: Index on organization, status, created_at
5. **Pagination**: Paginate credential lists
6. **Lazy Loading**: Load signatories and templates on demand

## Error Handling

1. **Invalid Email**: Show error message
2. **Missing Required Fields**: Highlight missing fields
3. **CSV Validation Errors**: Show row-by-row errors
4. **PDF Generation Failures**: Retry with exponential backoff
5. **Email Delivery Failures**: Log and retry later

## Testing Strategy

### Unit Tests
- IssuerProfileService
- SignatoryService
- TemplateService
- IssuanceService
- BulkIssuanceService

### Integration Tests
- Issuer registration and approval
- Template creation and preview
- Single credential issuance
- Bulk credential issuance
- Credential revocation

### E2E Tests
- Complete issuer onboarding
- Template creation and issuance
- Bulk issuance with CSV
- Credential verification
