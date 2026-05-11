# Backend API Reference — Phase 7A Complete

## Base URL
```
http://localhost:8000/api
```

## Authentication
All endpoints (except public sharing) require JWT token in header:
```
Authorization: Bearer <access_token>
```

## Admin Portal Endpoints

### Dashboard
```
GET /admin/dashboard/
Response: {
  "issuers": 5,
  "credentials": {
    "total": 150,
    "active": 140,
    "revoked": 5,
    "expired": 5,
    "by_issuer": [...]
  },
  "verifications": {
    "total": 500,
    "last_week": 50,
    "by_verifier": [...]
  },
  "users": {
    "total": 1000,
    "holders": 800,
    "issuers": 50,
    "verifiers": 100,
    "admins": 50,
    "active": 950
  },
  "timestamp": "2026-05-10T12:00:00Z"
}
```

### Issuer Management

#### List Issuers
```
GET /admin/issuers/?status=pending|approved|revoked|all
Response: [
  {
    "id": "uuid",
    "name": "Organization Name",
    "organization_type": "education",
    "email": "contact@org.com",
    "website": "https://org.com",
    "is_active": true,
    "accreditation_status": {
      "status": "pending|approved|revoked",
      "type": "full|limited|provisional",
      "level": 1-5,
      "valid_until": "2027-05-10T00:00:00Z"
    },
    "created_at": "2026-05-10T00:00:00Z"
  }
]
```

#### Get Issuer Detail
```
GET /admin/issuers/<uuid>/
Response: {
  "id": "uuid",
  "name": "Organization Name",
  "accreditation": {
    "id": "uuid",
    "status": "approved",
    "type": "full",
    "level": 3,
    "valid_from": "2026-05-10T00:00:00Z",
    "valid_until": "2027-05-10T00:00:00Z",
    "trust_score": 0.95,
    "notes": "Approved on 2026-05-10"
  },
  "credential_count": 150,
  "active_credential_count": 140,
  "created_at": "2026-05-10T00:00:00Z"
}
```

#### Approve Issuer
```
POST /admin/issuers/<uuid>/approve/
Body: {
  "notes": "Approved after verification"
}
Response: {
  "message": "Issuer approved successfully"
}
```

#### Revoke Issuer
```
POST /admin/issuers/<uuid>/revoke/
Body: {
  "reason": "Violation of terms"
}
Response: {
  "message": "Issuer revoked successfully"
}
Note: Auto-suspends all active credentials
```

### Credential Management

#### List Credentials
```
GET /admin/credentials/?status=active|revoked|expired&issuer_id=uuid&date_from=2026-01-01&date_to=2026-12-31
Response: [
  {
    "id": "uuid",
    "credential_uuid": "uuid",
    "issuer_name": "Organization Name",
    "holder_name": "John Doe",
    "credential_type_id": "uuid",
    "status": "active|revoked|expired",
    "issued_at": "2026-05-10T00:00:00Z",
    "expires_at": "2027-05-10T00:00:00Z",
    "created_at": "2026-05-10T00:00:00Z"
  }
]
```

#### Credential Statistics
```
GET /admin/credentials/stats/
Response: {
  "total": 1000,
  "active": 950,
  "revoked": 30,
  "expired": 20,
  "by_issuer": [
    {
      "organization__name": "Organization A",
      "count": 500
    }
  ]
}
```

### Verification Logs

#### List Verifications
```
GET /admin/verifications/?date_from=2026-01-01&date_to=2026-12-31&verifier_id=uuid
Response: [
  {
    "id": "uuid",
    "verifier": "Verifier Organization",
    "purpose": "Employment verification",
    "verified_at": "2026-05-10T12:00:00Z",
    "credential_count": 3
  }
]
```

#### Verification Statistics
```
GET /admin/verifications/stats/
Response: {
  "total": 5000,
  "last_week": 500,
  "by_verifier": [
    {
      "verifier_org__name": "Verifier A",
      "count": 1000
    }
  ]
}
```

### User Management

#### List Users
```
GET /admin/users/?role=holder|issuer|verifier|admin&is_active=true|false
Response: [
  {
    "id": "uuid",
    "username": "john_doe",
    "email": "john@example.com",
    "national_id": "123456789",
    "phone_number": "+1234567890",
    "role": "holder|issuer|verifier|admin",
    "is_active": true,
    "national_id_verified": true,
    "created_at": "2026-05-10T00:00:00Z",
    "last_sync_at": "2026-05-10T12:00:00Z"
  }
]
```

#### Suspend User
```
POST /admin/users/<uuid>/suspend/
Body: {
  "reason": "Suspicious activity"
}
Response: {
  "message": "User suspended successfully"
}
```

#### Reactivate User
```
POST /admin/users/<uuid>/reactivate/
Response: {
  "message": "User reactivated successfully"
}
```

#### User Statistics
```
GET /admin/users/stats/
Response: {
  "total": 1000,
  "holders": 800,
  "issuers": 50,
  "verifiers": 100,
  "admins": 50,
  "active": 950
}
```

### Notifications

#### List Notifications
```
GET /admin/notifications/?is_read=true|false
Response: [
  {
    "id": "uuid",
    "notification_type": "issuer_application|issuer_approved|issuer_revoked|credential_revoked|verification_anomaly|system_alert",
    "title": "New Issuer Application",
    "message": "Organization XYZ has applied for issuer status",
    "related_object_id": "uuid",
    "related_object_type": "Organization",
    "is_read": false,
    "created_at": "2026-05-10T12:00:00Z"
  }
]
```

#### Mark Notification as Read
```
POST /admin/notifications/<uuid>/mark_as_read/
Response: { notification object }
```

#### Mark All as Read
```
POST /admin/notifications/mark_all_as_read/
Response: {
  "message": "All notifications marked as read"
}
```

### Audit Logs

#### List Audit Logs
```
GET /admin/audit-logs/?action_type=issuer_approved|issuer_revoked|user_suspended|user_reactivated&admin_user=uuid&date_from=2026-01-01&date_to=2026-12-31
Response: [
  {
    "id": "uuid",
    "admin_email": "admin@platform.com",
    "action_type": "issuer_approved",
    "description": "Approved issuer: Organization Name",
    "related_object_id": "uuid",
    "related_object_type": "Organization",
    "changes": {
      "status": "approved"
    },
    "ip_address": "192.168.1.1",
    "created_at": "2026-05-10T12:00:00Z"
  }
]
```

### Platform Statistics

#### Get Statistics History
```
GET /admin/platform-stats/?date_from=2026-01-01&date_to=2026-12-31
Response: [
  {
    "id": "uuid",
    "date": "2026-05-10",
    "total_issuers": 50,
    "active_issuers": 45,
    "pending_issuers": 3,
    "revoked_issuers": 2,
    "total_credentials_issued": 1000,
    "active_credentials": 950,
    "revoked_credentials": 30,
    "expired_credentials": 20,
    "total_verifications": 5000,
    "successful_verifications": 4900,
    "failed_verifications": 100,
    "total_holders": 800,
    "total_verifiers": 100,
    "created_at": "2026-05-10T00:00:00Z"
  }
]
```

## Issuer Template Endpoints

### Template Management

#### List Templates
```
GET /issuer/templates/
Response: [
  {
    "id": "uuid",
    "credential_type": "uuid",
    "credential_option": "uuid|null",
    "schema_json": {
      "type": "object",
      "properties": {
        "holder_name": {"type": "string"},
        "course_name": {"type": "string"},
        "grade": {"type": "string"},
        "issue_date": {"type": "string", "format": "date"},
        "expiry_date": {"type": "string", "format": "date"}
      },
      "required": ["holder_name", "course_name", "issue_date"]
    },
    "version": 1,
    "is_active": true,
    "created_at": "2026-05-10T00:00:00Z"
  }
]
```

#### Create Template
```
POST /issuer/templates/
Body: {
  "credential_type_id": "uuid",
  "credential_option_id": "uuid|null",
  "schema_json": {
    "type": "object",
    "properties": {...},
    "required": [...]
  },
  "version": 1
}
Response: { template object }
```

#### Get Template Detail
```
GET /issuer/templates/<uuid>/
Response: { template object }
```

#### Update Template
```
PUT /issuer/templates/<uuid>/
Body: { template fields to update }
Response: { updated template object }
```

#### Deactivate Template
```
DELETE /issuer/templates/<uuid>/
Response: {
  "message": "Template deactivated"
}
```

#### Preview Template
```
POST /issuer/templates/<uuid>/preview/
Body: {
  "sample_data": {
    "holder_name": "John Doe",
    "course_name": "Advanced Python",
    "grade": "A+",
    "issue_date": "2026-05-10",
    "expiry_date": "2027-05-10"
  }
}
Response: {
  "template_id": "uuid",
  "credential_type": "Certificate",
  "schema": {...},
  "sample_data": {...},
  "claims": [
    {
      "field_name": "holder_name",
      "label": "Holder Name",
      "type": "text",
      "required": true
    }
  ]
}
```

### Bulk Issuance

#### Validate CSV Format
```
POST /issuer/bulk/validate/
Body: multipart/form-data
  - csv_file: <file>
  - template_id: "uuid"

Response: {
  "valid": true,
  "headers": ["holder_email", "holder_name", "course_name", "grade", "issue_date", "expiry_date"],
  "missing_fields": [],
  "missing_template_fields": [],
  "row_count": 100
}
```

#### Upload CSV
```
POST /issuer/bulk/upload/
Body: multipart/form-data
  - csv_file: <file>
  - template_id: "uuid"

Response: {
  "total": 100,
  "success": 98,
  "failed": 2,
  "errors": [
    {
      "row": 5,
      "error": "Invalid email format"
    },
    {
      "row": 42,
      "error": "Missing required field: course_name"
    }
  ]
}
```

### Credential Management

#### List Issued Credentials
```
GET /issuer/credentials/?status=active|revoked|expired&template_id=uuid&date_from=2026-01-01&date_to=2026-12-31
Response: [
  {
    "id": "uuid",
    "credential_uuid": "uuid",
    "holder_name": "John Doe",
    "status": "active",
    "issued_at": "2026-05-10T00:00:00Z",
    "expires_at": "2027-05-10T00:00:00Z"
  }
]
```

#### Credential Statistics
```
GET /issuer/credentials/stats/
Response: {
  "total_issued": 1000,
  "active": 950,
  "revoked": 30,
  "expired": 20,
  "templates": 5
}
```

## Error Responses

All endpoints return standard error format:
```
{
  "error": "Error message",
  "details": {...}  // Optional
}
```

Common HTTP Status Codes:
- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 500: Server Error

## Pagination

List endpoints support pagination:
```
GET /admin/issuers/?page=1&page_size=20
Response: {
  "count": 100,
  "next": "http://localhost:8000/api/admin/issuers/?page=2",
  "previous": null,
  "results": [...]
}
```

## Rate Limiting

Currently no rate limiting. Recommended for production:
- Admin endpoints: 100 requests/minute
- Issuer endpoints: 1000 requests/minute
- Public endpoints: 10000 requests/minute

## CORS

CORS is enabled for all origins in development. Configure for production.

## Filtering

Most list endpoints support filtering via query parameters:
- `status`: Filter by status
- `role`: Filter by role
- `is_active`: Filter by active status
- `date_from`: Filter by start date
- `date_to`: Filter by end date
- `search`: Search by name/email

## Sorting

Most list endpoints support sorting via `ordering` parameter:
```
GET /admin/issuers/?ordering=-created_at
GET /admin/credentials/?ordering=status
```

## Bulk Operations

Bulk operations are supported via CSV upload:
- Maximum file size: 10MB
- Maximum rows: 10,000
- Supported formats: CSV with headers
- Processing: Synchronous (should be async for large files)

---

**Last Updated**: 2026-05-10
**API Version**: 1.0
**Status**: Phase 7A Complete
