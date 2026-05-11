# Issuer Onboarding & Branding System — Implementation Guide

## Quick Start

This guide provides step-by-step instructions for implementing the Issuer Onboarding & Branding system (Phase 2A-2C).

## Prerequisites

- Django 4.2+
- Django REST Framework
- React 18+
- PostgreSQL
- Celery (for async tasks)
- Pillow (for image processing)
- ReportLab (for PDF generation)

## Installation

### Backend Dependencies

```bash
pip install django-rest-framework
pip install pillow
pip install reportlab
pip install celery
pip install redis
```

### Frontend Dependencies

```bash
npm install react-query
npm install axios
npm install react-hook-form
npm install zod
npm install lucide-react
npm install sonner
```

## Implementation Order

### 1. Backend Models (Phase 2A.1-2A.2, 2B.1, 2C.1)

Start with database models:

```bash
# Create models
# - Extend Organization with issuer fields
# - Create Signatory model
# - Create CredentialTemplate model
# - Create TemplateField model
# - Create BulkIssuanceJob model

# Create migrations
python manage.py makemigrations
python manage.py migrate
```

### 2. Backend Services (Phase 2A.3, 2B.2, 2C.2-2C.3)

Implement service layer:

```bash
# Create services
# - SignatoryService
# - TemplateService
# - IssuanceService
# - BulkIssuanceService

# Run tests
python manage.py test credentials.tests.test_issuer_profile
python manage.py test credentials.tests.test_templates
python manage.py test credentials.tests.test_issuance
```

### 3. Backend API (Phase 2A.4, 2B.3, 2C.4)

Implement API endpoints:

```bash
# Create views and serializers
# - IssuerProfileViewSet
# - SignatoryViewSet
# - TemplateViewSet
# - IssuanceViewSet
# - BulkIssuanceViewSet

# Add routes to urls.py
# Test endpoints with Postman or curl
```

### 4. Frontend API Client (Phase 2A.5, 2B.4, 2C.5-2C.6)

Create API client:

```typescript
// Create API clients
// - issuerApi.ts
// - templatesApi.ts
// - issuanceApi.ts

// Create React hooks
// - useIssuerProfile()
// - useTemplates()
// - useCredentialIssuance()
// - useBulkIssuance()
```

### 5. Frontend Components (Phase 2A.5, 2B.4, 2C.5-2C.6)

Create UI components:

```typescript
// Create components
// - ProfileForm
// - SignatoryForm
// - TemplateBuilder
// - CredentialForm
// - BulkUploadForm

// Create pages
// - ProfilePage
// - TemplatesPage
// - IssuancePage
// - CredentialsPage
```

### 6. Testing (Phase 2D.1-2D.2)

Write tests:

```bash
# Unit tests
python manage.py test credentials.tests

# Integration tests
python manage.py test credentials.tests.integration

# E2E tests
npm run test:e2e
```

## Key Implementation Details

### 1. Issuer Profile Management

**Backend**:
```python
# Organization model extensions
issuer_id = models.UUIDField(unique=True, null=True)
logo_url = models.URLField(null=True)
seal_url = models.URLField(null=True)
brand_color = models.CharField(max_length=7, default='#000000')
status = models.CharField(choices=[...], default='pending')
```

**Frontend**:
```typescript
// useIssuerProfile hook
const { profile, updateProfile, uploadLogo } = useIssuerProfile();

// ProfileForm component
<ProfileForm onSubmit={updateProfile} />
```

### 2. Template Management

**Backend**:
```python
# CredentialTemplate model
class CredentialTemplate(models.Model):
    organization = models.ForeignKey(Organization, ...)
    name = models.CharField(max_length=255)
    template_type = models.CharField(choices=[...])
    body_text = models.TextField()  # Supports {{variables}}
    # ... other fields
```

**Frontend**:
```typescript
// TemplateBuilder component with drag-and-drop
<TemplateBuilder
  template={template}
  onSave={saveTemplate}
  onPreview={previewTemplate}
/>
```

### 3. Credential Issuance

**Backend**:
```python
# IssuanceService
def issue_credential(organization, template_id, holder_email, field_values):
    # 1. Get or create holder
    # 2. Render template with field values
    # 3. Generate PDF
    # 4. Generate QR code
    # 5. Create Credential record
    # 6. Send email
    # 7. Return credential
```

**Frontend**:
```typescript
// CredentialForm component
<CredentialForm
  template={template}
  onPreview={previewCredential}
  onIssue={issueCredential}
/>
```

### 4. Bulk Issuance

**Backend**:
```python
# BulkIssuanceService
def process_bulk_csv(organization, template_id, csv_file):
    # 1. Validate CSV format
    # 2. Create BulkIssuanceJob
    # 3. Process each row asynchronously
    # 4. Track progress
    # 5. Return job status
```

**Frontend**:
```typescript
// BulkUploadForm component
<BulkUploadForm
  template={template}
  onValidate={validateCSV}
  onUpload={uploadCSV}
/>

// BulkProgress component
<BulkProgress jobId={jobId} />
```

## Common Patterns

### 1. File Upload

```python
# Backend
def upload_logo(request):
    file = request.FILES['file']
    # Validate file type and size
    # Save to storage
    # Return URL

# Frontend
const handleUpload = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await issuerApi.uploadLogo(formData);
  return response.url;
};
```

### 2. Template Variables

```python
# Backend
TEMPLATE_VARIABLES = {
    'holder_name': 'string',
    'course_name': 'string',
    'grade': 'string',
    'issue_date': 'date',
    'expiry_date': 'date',
    'credential_id': 'string',
}

# Frontend
const VARIABLE_SUGGESTIONS = [
    '{{holder_name}}',
    '{{course_name}}',
    '{{grade}}',
    '{{issue_date}}',
    '{{expiry_date}}',
    '{{credential_id}}',
];
```

### 3. PDF Generation

```python
# Backend
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter

def generate_credential_pdf(credential, template):
    # 1. Create PDF canvas
    # 2. Add background image
    # 3. Add issuer logo
    # 4. Add seal
    # 5. Add title and body text
    # 6. Add QR code
    # 7. Add signature
    # 8. Save and return
```

### 4. CSV Processing

```python
# Backend
import csv
from io import StringIO

def validate_csv(template, csv_file):
    csv_content = csv_file.read().decode('utf-8')
    csv_reader = csv.DictReader(StringIO(csv_content))
    
    # Check headers
    # Check required fields
    # Validate data types
    # Return validation result

# Frontend
const handleCSVUpload = async (file) => {
  const validation = await issuanceApi.validateCSV(templateId, file);
  if (validation.valid) {
    const job = await issuanceApi.uploadCSV(templateId, file);
    return job;
  } else {
    showErrors(validation.errors);
  }
};
```

## Error Handling

### Backend

```python
# Use custom exceptions
class IssuerNotApprovedException(Exception):
    pass

class TemplateNotFound(Exception):
    pass

class InvalidCSVFormat(Exception):
    pass

# Handle in views
try:
    credential = issue_credential(...)
except IssuerNotApprovedException:
    return Response({'error': 'Issuer not approved'}, status=403)
except TemplateNotFound:
    return Response({'error': 'Template not found'}, status=404)
```

### Frontend

```typescript
// Use error boundaries
<ErrorBoundary>
  <CredentialForm />
</ErrorBoundary>

// Handle API errors
try {
  const credential = await issueCredential(...);
} catch (error) {
  if (error.response?.status === 403) {
    toast.error('Issuer not approved');
  } else if (error.response?.status === 404) {
    toast.error('Template not found');
  } else {
    toast.error('An error occurred');
  }
}
```

## Performance Optimization

### 1. Caching

```python
# Cache template definitions
from django.views.decorators.cache import cache_page

@cache_page(60 * 5)  # 5 minutes
def get_templates(request):
    ...
```

### 2. Async Processing

```python
# Use Celery for async tasks
from celery import shared_task

@shared_task
def process_bulk_csv_task(job_id):
    job = BulkIssuanceJob.objects.get(id=job_id)
    # Process CSV
    # Update job status
```

### 3. Database Optimization

```python
# Use select_related and prefetch_related
credentials = Credential.objects.filter(
    organization=org
).select_related(
    'credential_type',
    'wallet'
).prefetch_related(
    'revocation'
)
```

## Deployment Checklist

- [ ] All models created and migrated
- [ ] All services implemented and tested
- [ ] All API endpoints working
- [ ] All frontend components created
- [ ] All tests passing (unit, integration, E2E)
- [ ] Error handling implemented
- [ ] Logging configured
- [ ] Performance optimized
- [ ] Security reviewed
- [ ] Documentation complete
- [ ] Staging deployment successful
- [ ] Production deployment successful

## Troubleshooting

### Issue: PDF generation fails

**Solution**: Ensure ReportLab is installed and fonts are available

```bash
pip install reportlab
# Download fonts if needed
```

### Issue: CSV processing is slow

**Solution**: Use Celery for async processing

```python
@shared_task
def process_bulk_csv_task(job_id):
    # Process in background
```

### Issue: File uploads fail

**Solution**: Check file permissions and storage configuration

```python
# settings.py
MEDIA_ROOT = os.path.join(BASE_DIR, 'media')
MEDIA_URL = '/media/'
```

## Next Steps

1. Start with backend models (Phase 2A.1-2A.2)
2. Implement services (Phase 2A.3, 2B.2, 2C.2-2C.3)
3. Create API endpoints (Phase 2A.4, 2B.3, 2C.4)
4. Build frontend (Phase 2A.5, 2B.4, 2C.5-2C.6)
5. Write tests (Phase 2D.1-2D.2)
6. Deploy to staging
7. Deploy to production

## Resources

- [Django REST Framework Documentation](https://www.django-rest-framework.org/)
- [React Query Documentation](https://tanstack.com/query/latest)
- [ReportLab Documentation](https://www.reportlab.com/docs/reportlab-userguide.pdf)
- [Celery Documentation](https://docs.celeryproject.org/)
