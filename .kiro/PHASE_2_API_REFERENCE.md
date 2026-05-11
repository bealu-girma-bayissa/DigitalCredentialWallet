# Phase 2: Issuer Onboarding & Branding - API Reference

## Base URLs
- Backend API: `http://localhost:8000/api`
- Frontend: `http://localhost:5173`

---

## Phase 2A: Issuer Profile & Branding APIs

### Issuer Profile Management

#### Get Issuer Profile
```
GET /organizations/issuer/profile/
```
**Response**:
```json
{
  "id": "uuid",
  "organization_id": "uuid",
  "issuer_id": "uuid",
  "logo_url": "https://...",
  "seal_url": "https://...",
  "brand_color": "#000000",
  "issuer_status": "approved",
  "issuer_approval_date": "2026-05-11T00:00:00Z",
  "issuer_approved_by": "user_id"
}
```

#### Update Issuer Profile
```
PATCH /organizations/issuer/profile/
```
**Request Body**:
```json
{
  "logo_url": "https://...",
  "seal_url": "https://...",
  "brand_color": "#FF0000"
}
```

### Signatory Management

#### Create Signatory
```
POST /organizations/issuer/signatories/
```
**Request Body**:
```json
{
  "name": "John Doe",
  "title": "Director",
  "signature_url": "https://...",
  "is_primary": true,
  "is_active": true
}
```

#### List Signatories
```
GET /organizations/issuer/signatories/
```
**Response**:
```json
[
  {
    "id": "uuid",
    "name": "John Doe",
    "title": "Director",
    "signature_url": "https://...",
    "is_primary": true,
    "is_active": true
  }
]
```

#### Update Signatory
```
PATCH /organizations/issuer/signatories/{id}/
```

#### Delete Signatory
```
DELETE /organizations/issuer/signatories/{id}/
```

#### Set Primary Signatory
```
POST /organizations/issuer/signatories/{id}/set-primary/
```

---

## Phase 2B: Template Management APIs

### Template CRUD

#### List Templates
```
GET /credentials/issuer/templates/
```
**Query Parameters**:
- `page`: Page number (default: 1)

**Response**:
```json
{
  "count": 10,
  "next": "...",
  "previous": null,
  "results": [
    {
      "id": "uuid",
      "name": "Certificate of Achievement",
      "description": "...",
      "template_type": "certificate",
      "orientation": "landscape",
      "font_style": "serif",
      "border_style": "decorative",
      "accent_color": "#0066CC",
      "title": "Certificate",
      "body_text": "This certifies that {{name}} has completed...",
      "background_image_url": "https://...",
      "logo_position": {"x": 10, "y": 10},
      "seal_position": {"x": 90, "y": 10},
      "qr_code_position": {"x": 90, "y": 90},
      "signature_position": {"x": 50, "y": 80},
      "is_active": true,
      "fields": [
        {
          "id": "uuid",
          "field_name": "name",
          "label": "Recipient Name",
          "field_type": "text",
          "is_required": true,
          "order": 1
        }
      ],
      "created_at": "2026-05-11T00:00:00Z",
      "updated_at": "2026-05-11T00:00:00Z"
    }
  ]
}
```

#### Create Template
```
POST /credentials/issuer/templates/
```
**Request Body**:
```json
{
  "name": "Certificate of Achievement",
  "description": "Template for achievement certificates",
  "template_type": "certificate",
  "orientation": "landscape",
  "font_style": "serif",
  "border_style": "decorative",
  "accent_color": "#0066CC",
  "title": "Certificate",
  "body_text": "This certifies that {{name}} has completed...",
  "background_image_url": "https://...",
  "logo_position": {"x": 10, "y": 10},
  "seal_position": {"x": 90, "y": 10},
  "qr_code_position": {"x": 90, "y": 90},
  "signature_position": {"x": 50, "y": 80}
}
```

#### Get Template Detail
```
GET /credentials/issuer/templates/{id}/
```

#### Update Template
```
PATCH /credentials/issuer/templates/{id}/
```

#### Delete Template
```
DELETE /credentials/issuer/templates/{id}/
```

### Template Preview

#### Preview Template
```
POST /credentials/issuer/templates/{id}/preview/
```
**Request Body**:
```json
{
  "sample_data": {
    "name": "John Doe",
    "date": "2026-05-11",
    "achievement": "Completed Advanced Course"
  }
}
```
**Response**:
```json
{
  "template_id": "uuid",
  "template_name": "Certificate of Achievement",
  "rendered_content": "<html>...</html>",
  "field_values": {...},
  "qr_code": "data:image/png;base64,...",
  "issuer_info": {
    "name": "Organization Name",
    "logo_url": "https://...",
    "seal_url": "https://...",
    "brand_color": "#0066CC",
    "issuer_id": "uuid"
  }
}
```

### Template Fields

#### Add Field
```
POST /credentials/issuer/templates/{template_id}/fields/
```
**Request Body**:
```json
{
  "field_name": "name",
  "label": "Recipient Name",
  "field_type": "text",
  "is_required": true,
  "default_value": "",
  "order": 1
}
```

#### List Fields
```
GET /credentials/issuer/templates/{template_id}/fields/
```

#### Update Field
```
PATCH /credentials/issuer/templates/{template_id}/fields/{id}/
```

#### Delete Field
```
DELETE /credentials/issuer/templates/{template_id}/fields/{id}/
```

---

## Phase 2C: Credential Issuance APIs

### Single Credential Issuance

#### Issue Single Credential
```
POST /credentials/issuer/templates/{template_id}/issue/
```
**Request Body**:
```json
{
  "holder_email": "holder@example.com",
  "field_values": {
    "name": "John Doe",
    "date": "2026-05-11",
    "achievement": "Completed Advanced Course"
  },
  "expiry_days": 365,
  "reason": "Course completion"
}
```
**Response**:
```json
{
  "id": "uuid",
  "credential_uuid": "uuid",
  "holder_did": "did:example:...",
  "issuer_did": "did:example:...",
  "status": "active",
  "issued_at": "2026-05-11T00:00:00Z",
  "expires_at": "2027-05-11T00:00:00Z",
  "render_metadata": {
    "template_id": "uuid",
    "template_name": "Certificate of Achievement",
    "field_values": {...},
    "issuer_logo_url": "https://...",
    "issuer_seal_url": "https://...",
    "issuer_brand_color": "#0066CC",
    "issuer_id": "uuid"
  }
}
```

### Bulk Credential Issuance

#### Validate CSV
```
POST /credentials/issuer/templates/{template_id}/bulk-validate/
```
**Request**: Form data with `csv_file` field

**CSV Format**:
```
holder_email,name,date,achievement
holder1@example.com,John Doe,2026-05-11,Completed Advanced Course
holder2@example.com,Jane Smith,2026-05-11,Completed Advanced Course
```

**Response**:
```json
{
  "valid": true,
  "row_count": 2,
  "template_fields": ["name", "date", "achievement"],
  "csv_fields": ["holder_email", "name", "date", "achievement"],
  "missing_fields": []
}
```

#### Issue Bulk Credentials
```
POST /credentials/issuer/templates/{template_id}/bulk-issue/
```
**Request**: Form data with `csv_file` and optional `expiry_days`

**Response**:
```json
{
  "total": 2,
  "success": 2,
  "failed": 0,
  "results": [
    {
      "row": 1,
      "holder_email": "holder1@example.com",
      "status": "success",
      "credential_id": "uuid"
    },
    {
      "row": 2,
      "holder_email": "holder2@example.com",
      "status": "success",
      "credential_id": "uuid"
    }
  ]
}
```

### Credential Management

#### List Issued Credentials
```
GET /credentials/issuer/issuance/credentials/
```
**Query Parameters**:
- `template_id`: Filter by template
- `status`: Filter by status (active, revoked, expired)
- `start_date`: Filter by start date
- `end_date`: Filter by end date

#### Get Credential Detail
```
GET /credentials/issuer/issuance/credentials/{credential_id}/
```

#### Revoke Credential
```
POST /credentials/issuer/issuance/credentials/{credential_id}/revoke/
```
**Request Body**:
```json
{
  "reason": "Revocation reason"
}
```

#### Expire Credential
```
POST /credentials/issuer/issuance/credentials/{credential_id}/expire/
```
**Request Body**:
```json
{
  "reason": "Expiration reason"
}
```

#### Set Credential Expiry
```
POST /credentials/issuer/issuance/credentials/{credential_id}/set-expiry/
```
**Request Body**:
```json
{
  "expiry_days": 365
}
```

### Statistics APIs

#### Organization Statistics
```
GET /credentials/issuer/stats/organization/
```
**Response**:
```json
{
  "total_issued": 100,
  "active": 95,
  "revoked": 3,
  "expired": 2,
  "by_template": {
    "template_id": {
      "template_name": "Certificate",
      "total": 50,
      "active": 48,
      "revoked": 1,
      "expired": 1
    }
  },
  "by_date": [
    {
      "date": "2026-05-11",
      "total": 10,
      "active": 10,
      "revoked": 0,
      "expired": 0
    }
  ]
}
```

#### Template Statistics
```
GET /credentials/issuer/stats/templates/{template_id}/
```

#### Holder Statistics
```
GET /credentials/issuer/stats/holders/
```
**Response**:
```json
{
  "unique_holders": 50,
  "multi_credential_holders": 10,
  "top_holders": [
    {
      "holder_did": "did:example:...",
      "count": 5
    }
  ]
}
```

#### Revocation Statistics
```
GET /credentials/issuer/stats/revocations/
```
**Response**:
```json
{
  "total_revoked": 3,
  "total_expired": 2,
  "revocation_reasons": [
    {
      "reason": "Duplicate",
      "count": 2
    }
  ],
  "revocation_timeline": [
    {
      "date": "2026-05-11",
      "count": 1
    }
  ]
}
```

#### Performance Metrics
```
GET /credentials/issuer/stats/performance/
```
**Response**:
```json
{
  "total_issued": 100,
  "avg_per_day": 3.33,
  "peak_day": "2026-05-10",
  "peak_count": 15,
  "revocation_rate": 3.0,
  "active_rate": 95.0
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "error": "Validation Error",
  "details": {
    "field_name": ["This field is required"]
  }
}
```

### 401 Unauthorized
```json
{
  "error": "Authentication required",
  "detail": "Invalid or missing authentication token"
}
```

### 403 Forbidden
```json
{
  "error": "Permission denied",
  "detail": "You do not have permission to perform this action"
}
```

### 404 Not Found
```json
{
  "error": "Not found",
  "detail": "The requested resource was not found"
}
```

### 500 Server Error
```json
{
  "error": "Internal server error",
  "detail": "An unexpected error occurred"
}
```

---

## Authentication

All endpoints require JWT authentication. Include the token in the Authorization header:

```
Authorization: Bearer <jwt_token>
```

---

## Rate Limiting

- Default: 1000 requests per hour per user
- Bulk operations: 100 requests per hour per user

---

## Pagination

List endpoints support pagination:

```
GET /credentials/issuer/templates/?page=2
```

**Response**:
```json
{
  "count": 100,
  "next": "http://api.example.com/credentials/issuer/templates/?page=3",
  "previous": "http://api.example.com/credentials/issuer/templates/?page=1",
  "results": [...]
}
```

---

## Filtering & Sorting

Supported query parameters vary by endpoint. Common ones:

- `search`: Search by name or description
- `status`: Filter by status
- `ordering`: Sort by field (prefix with `-` for descending)
- `page_size`: Number of results per page (default: 20, max: 100)

---

## Webhooks (Future)

Webhook support for:
- `credential.issued`
- `credential.revoked`
- `credential.expired`
- `template.created`
- `template.updated`

---

## SDK/Client Libraries

### JavaScript/TypeScript
```typescript
import { templateIssuanceApi } from '@/modules/issuer/features/issuance';

// Issue single credential
const credential = await templateIssuanceApi.issueSingleCredential(
  templateId,
  {
    holder_email: 'holder@example.com',
    field_values: { name: 'John Doe' },
    expiry_days: 365
  }
);

// Get organization stats
const stats = await templateIssuanceApi.getOrganizationStats();
```

---

## Testing

### cURL Examples

#### Issue Single Credential
```bash
curl -X POST http://localhost:8000/api/credentials/issuer/templates/{template_id}/issue/ \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "holder_email": "holder@example.com",
    "field_values": {"name": "John Doe"},
    "expiry_days": 365
  }'
```

#### Get Organization Stats
```bash
curl -X GET http://localhost:8000/api/credentials/issuer/stats/organization/ \
  -H "Authorization: Bearer <token>"
```

---

## Support & Documentation

- API Documentation: `/api/docs/`
- Swagger UI: `/api/swagger/`
- ReDoc: `/api/redoc/`
- GitHub Issues: [Link to repo]
- Email Support: support@example.com
