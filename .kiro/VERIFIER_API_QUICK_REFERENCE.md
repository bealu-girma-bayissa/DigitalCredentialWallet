# Verifier API Quick Reference

**For**: Developers integrating verifier functionality  
**Updated**: May 11, 2026

---

## Quick Start

### Role 4A - Registered Verifier

#### 1. Register as Verifier
```bash
POST /verification/verifier/register/
Authorization: Bearer {token}

{
    "organization_name": "Acme Corporation",
    "verifier_type": "employer",
    "purpose": "Verify employee credentials",
    "contact_email": "hr@acme.com",
    "contact_phone": "+1-555-0100"
}

Response: 201 Created
{
    "id": "uuid",
    "organization_name": "Acme Corporation",
    "verifier_type": "employer",
    "purpose": "Verify employee credentials",
    "contact_email": "hr@acme.com",
    "contact_phone": "+1-555-0100",
    "total_verifications": 0,
    "is_active": true,
    "created_at": "2026-05-11T10:00:00Z",
    "updated_at": "2026-05-11T10:00:00Z"
}
```

#### 2. Get Verifier Profile
```bash
GET /verification/verifier/profile/
Authorization: Bearer {token}

Response: 200 OK
{
    "id": "uuid",
    "organization_name": "Acme Corporation",
    "verifier_type": "employer",
    "purpose": "Verify employee credentials",
    "contact_email": "hr@acme.com",
    "contact_phone": "+1-555-0100",
    "total_verifications": 42,
    "is_active": true,
    "created_at": "2026-05-11T10:00:00Z",
    "updated_at": "2026-05-11T10:00:00Z"
}
```

#### 3. Get Verification Dashboard
```bash
GET /verification/verifier/dashboard/
Authorization: Bearer {token}

Response: 200 OK
{
    "total_verifications": 42,
    "verifications_by_result": {
        "valid": 40,
        "revoked": 1,
        "expired": 1
    },
    "verifications_by_method": {
        "url": 30,
        "qr": 12
    },
    "recent_verifications": [
        {
            "id": "uuid",
            "verified_at": "2026-05-10T15:30:00Z",
            "result": "valid",
            "credential_title": "National ID",
            "holder_name": "John Doe",
            "issuer_name": "Ministry of Identity",
            "credential_status": "active"
        },
        ...
    ],
    "daily_statistics": {
        "2026-05-10": 5,
        "2026-05-09": 3,
        "2026-05-08": 2
    },
    "organization_name": "Acme Corporation",
    "verifier_type": "employer"
}
```

#### 4. List Verification History
```bash
GET /verification/verifier/history/list/?limit=50&offset=0
Authorization: Bearer {token}

Query Parameters:
- result: Filter by result (valid, revoked, expired, not_found, invalid)
- issuer_name: Filter by issuer name
- start_date: Filter by start date (ISO format)
- end_date: Filter by end date (ISO format)
- verification_method: Filter by method (url, qr, api)
- limit: Maximum records (default: 100)
- offset: Pagination offset (default: 0)

Response: 200 OK
{
    "count": 42,
    "limit": 50,
    "offset": 0,
    "results": [
        {
            "id": "uuid",
            "verified_at": "2026-05-10T15:30:00Z",
            "verification_method": "url",
            "result": "valid",
            "credential_title": "National ID",
            "holder_name": "John Doe",
            "issuer_name": "Ministry of Identity",
            "issuer_logo_url": "https://...",
            "issuer_info": {
                "name": "Ministry of Identity",
                "logo_url": "https://..."
            },
            "credential_status": "active",
            "credential_issued_at": "2026-01-10T00:00:00Z",
            "credential_expires_at": "2031-01-10T00:00:00Z"
        },
        ...
    ]
}
```

#### 5. Get Verification Detail
```bash
GET /verification/verifier/history/detail/?history_id=uuid
Authorization: Bearer {token}

Response: 200 OK
{
    "id": "uuid",
    "verified_at": "2026-05-10T15:30:00Z",
    "verification_method": "url",
    "result": "revoked",
    "credential_title": "National ID",
    "holder_name": "John Doe",
    "issuer_name": "Ministry of Identity",
    "issuer_logo_url": "https://...",
    "issuer_info": {
        "name": "Ministry of Identity",
        "logo_url": "https://..."
    },
    "credential_status": "revoked",
    "credential_issued_at": "2026-01-10T00:00:00Z",
    "credential_expires_at": "2031-01-10T00:00:00Z",
    "revocation_reason": {
        "reason": "Credential holder requested revocation",
        "revoked_at": "2026-05-10T14:00:00Z"
    }
}
```

#### 6. Search Verification History
```bash
GET /verification/verifier/history/search/?query=John&limit=50
Authorization: Bearer {token}

Query Parameters:
- query: Search query (searches credential title, holder name, issuer name)
- limit: Maximum results (default: 50)

Response: 200 OK
{
    "count": 5,
    "results": [
        {
            "id": "uuid",
            "verified_at": "2026-05-10T15:30:00Z",
            "result": "valid",
            "credential_title": "National ID",
            "holder_name": "John Doe",
            "issuer_name": "Ministry of Identity",
            "credential_status": "active"
        },
        ...
    ]
}
```

#### 7. Get Verification Statistics
```bash
GET /verification/verifier/history/statistics/
Authorization: Bearer {token}

Response: 200 OK
{
    "total_verifications": 42,
    "verifications_by_result": {
        "valid": 40,
        "revoked": 1,
        "expired": 1
    },
    "verifications_by_method": {
        "url": 30,
        "qr": 12
    },
    "top_issuers": {
        "Ministry of Identity": 25,
        "University": 10,
        "Transport Authority": 7
    },
    "first_verification_at": "2026-01-15T10:00:00Z",
    "last_verification_at": "2026-05-10T15:30:00Z"
}
```

#### 8. Verify Credential (Registered Verifier)
```bash
POST /verification/credentials/verify/
Authorization: Bearer {token}

{
    "verification_token": "abc123xyz",
    "verification_method": "url"
}

Response: 200 OK
{
    "valid": true,
    "credential_id": "uuid",
    "credential_uuid": "uuid",
    "status": "active",
    "issued_at": "2026-01-10T00:00:00Z",
    "expires_at": "2031-01-10T00:00:00Z",
    "issuer_info": {
        "organization_id": "uuid",
        "organization_name": "Ministry of Identity",
        "issuer_id": "uuid",
        "logo_url": "https://...",
        "seal_url": "https://...",
        "brand_color": "#072e54"
    },
    "verification_count": 42,
    "last_verified_at": "2026-05-10T15:30:00Z",
    "verification_rules": [
        {
            "rule": "DID Validation",
            "passed": true,
            "message": "DID is valid"
        },
        {
            "rule": "Signature Verification",
            "passed": true,
            "message": "Signature is valid"
        },
        {
            "rule": "Expiry Check",
            "passed": true,
            "message": "Credential is not expired"
        },
        {
            "rule": "Revocation Check",
            "passed": true,
            "message": "Credential is not revoked"
        }
    ]
}
```

---

### Role 4B - Guest Verifier

#### 1. Verify Credential (Public)
```bash
POST /verification/public/verify/

{
    "verification_token": "abc123xyz"
}

Response: 200 OK
{
    "valid": true,
    "status": "active",
    "credential_title": "National Digital ID",
    "holder_name": "John Doe",
    "issuer_name": "Ministry of Identity",
    "issuer_logo_url": "https://...",
    "issued_at": "2026-01-10T00:00:00Z",
    "expires_at": "2031-01-10T00:00:00Z",
    "register_prompt": {
        "message": "Want to save this verification to your history?",
        "action": "Register on the platform to keep a record of all verifications",
        "register_url": "/register?role=verifier"
    }
}
```

#### 2. Verify by Token (GET)
```bash
GET /verification/public/verify-by-token/?token=abc123xyz

Response: 200 OK
(same as above)
```

---

## Common Patterns

### Pattern 1: Register and Get Dashboard
```typescript
// Register
const profile = await fetch('/verification/verifier/register/', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({
        organization_name: 'Acme Corp',
        verifier_type: 'employer',
        purpose: 'Employee verification',
        contact_email: 'hr@acme.com'
    })
});

// Get dashboard
const dashboard = await fetch('/verification/verifier/dashboard/', {
    headers: { 'Authorization': `Bearer ${token}` }
});
```

### Pattern 2: Search and Filter History
```typescript
// Search by query
const results = await fetch('/verification/verifier/history/search/?query=John', {
    headers: { 'Authorization': `Bearer ${token}` }
});

// Filter by date range
const filtered = await fetch(
    '/verification/verifier/history/list/?start_date=2026-05-01&end_date=2026-05-31',
    { headers: { 'Authorization': `Bearer ${token}` } }
);

// Filter by result
const revoked = await fetch(
    '/verification/verifier/history/list/?result=revoked',
    { headers: { 'Authorization': `Bearer ${token}` } }
);
```

### Pattern 3: Public Verification Flow
```typescript
// Guest verifies credential
const result = await fetch('/verification/public/verify/', {
    method: 'POST',
    body: JSON.stringify({ verification_token: token })
});

// Show result
if (result.valid) {
    console.log(`Valid credential: ${result.credential_title}`);
} else {
    console.log(`Invalid credential: ${result.status}`);
}

// Show registration prompt
console.log(result.register_prompt.message);
```

---

## Error Handling

### Common Errors

#### 400 Bad Request
```json
{
    "error": "verification_token is required"
}
```

#### 401 Unauthorized
```json
{
    "error": "Authentication credentials were not provided"
}
```

#### 404 Not Found
```json
{
    "error": "Verifier profile not found"
}
```

#### 500 Internal Server Error
```json
{
    "error": "Internal server error"
}
```

---

## Response Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 500 | Internal Server Error |

---

## Rate Limiting

- Registered verifiers: 1000 requests/hour
- Guest verifiers: 100 requests/hour
- Search: 50 requests/hour

---

## Pagination

All list endpoints support pagination:

```bash
GET /verification/verifier/history/list/?limit=50&offset=0

Response:
{
    "count": 150,      # Total records
    "limit": 50,       # Records per page
    "offset": 0,       # Current offset
    "results": [...]   # Data
}
```

---

## Filtering

### Verification History Filters

```bash
# By result
?result=valid|revoked|expired|not_found|invalid

# By issuer
?issuer_name=Ministry%20of%20Identity

# By date range
?start_date=2026-05-01&end_date=2026-05-31

# By method
?verification_method=url|qr|api

# Combine filters
?result=valid&issuer_name=Ministry&start_date=2026-05-01
```

---

## Sorting

Results are sorted by:
- Verification history: `-verified_at` (newest first)
- Search results: `-verified_at` (newest first)
- Statistics: by count (highest first)

---

## Data Limits

- Maximum query results: 1000
- Maximum search results: 100
- Maximum history records: 10000
- Maximum statistics period: 365 days

---

## Credential Status Values

| Status | Meaning |
|--------|---------|
| active | Valid and within expiry date |
| revoked | Issuer cancelled it |
| expired | Past expiry date |
| suspended | Issuer org was revoked |
| not_found | Credential doesn't exist |

---

## Verification Methods

| Method | Description |
|--------|-------------|
| url | Verification link |
| qr | QR code scan |
| api | API call |

---

## Verifier Types

| Type | Description |
|------|-------------|
| employer | Employer verifying employee credentials |
| institution | Educational or training institution |
| auditor | Auditor or compliance officer |
| government | Government agency |
| other | Other type of verifier |

---

## Related Documentation

- **Full Implementation**: `.kiro/VERIFIER_ROLES_IMPLEMENTATION.md`
- **Credential Verification**: `.kiro/CREDENTIAL_VERIFICATION_IMPLEMENTATION.md`
- **Backend API Reference**: `.kiro/BACKEND_API_REFERENCE.md`

