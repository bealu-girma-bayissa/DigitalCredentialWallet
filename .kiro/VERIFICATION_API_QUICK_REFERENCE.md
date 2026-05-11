# Credential Verification API - Quick Reference

## Base URL
```
https://api.example.com/api/verification/credentials/
```

---

## Public Endpoints (No Authentication)

### 1. Verify Credential by Token
**Endpoint**: `POST /verify/`

**Use Case**: Verifier clicks verification link or scans QR code

**Request**:
```bash
curl -X POST https://api.example.com/api/verification/credentials/verify/ \
  -H "Content-Type: application/json" \
  -d '{
    "verification_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "verification_method": "url"
  }'
```

**Response** (200 OK):
```json
{
  "valid": true,
  "credential_id": "550e8400-e29b-41d4-a716-446655440000",
  "credential_uuid": "550e8400-e29b-41d4-a716-446655440001",
  "status": "active",
  "issued_at": "2026-05-11T10:00:00Z",
  "expires_at": "2027-05-11T10:00:00Z",
  "verification_count": 42,
  "last_verified_at": "2026-05-11T12:30:00Z",
  "issuer_info": {
    "organization_id": "550e8400-e29b-41d4-a716-446655440002",
    "organization_name": "Example University",
    "issuer_id": "550e8400-e29b-41d4-a716-446655440003",
    "logo_url": "https://example.com/logo.png",
    "seal_url": "https://example.com/seal.png",
    "brand_color": "#0066CC"
  },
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
      "message": "Credential has not expired"
    },
    {
      "rule": "Revocation Check",
      "passed": true,
      "message": "Credential has not been revoked"
    },
    {
      "rule": "Issuer Status",
      "passed": true,
      "message": "Issuer is active"
    }
  ]
}
```

**Error Response** (400 Bad Request):
```json
{
  "error": "verification_token is required"
}
```

**Error Response** (404 Not Found):
```json
{
  "valid": false,
  "status": "invalid",
  "error": "Invalid verification token"
}
```

---

### 2. Verify Credential by ID
**Endpoint**: `GET /verify-by-id/?credential_id=uuid`

**Use Case**: API verification using credential ID

**Request**:
```bash
curl -X GET "https://api.example.com/api/verification/credentials/verify-by-id/?credential_id=550e8400-e29b-41d4-a716-446655440000"
```

**Response**: Same as verify by token

---

### 3. Get Verification Status
**Endpoint**: `GET /status/?credential_id=uuid`

**Use Case**: Check current verification status without logging a new verification

**Request**:
```bash
curl -X GET "https://api.example.com/api/verification/credentials/status/?credential_id=550e8400-e29b-41d4-a716-446655440000"
```

**Response** (200 OK):
```json
{
  "credential_id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "active",
  "is_verifiable": true,
  "verification_count": 42,
  "last_verified_at": "2026-05-11T12:30:00Z",
  "issued_at": "2026-05-11T10:00:00Z",
  "expires_at": "2027-05-11T10:00:00Z",
  "issuer_info": {
    "organization_id": "550e8400-e29b-41d4-a716-446655440002",
    "organization_name": "Example University",
    "issuer_id": "550e8400-e29b-41d4-a716-446655440003"
  }
}
```

---

### 4. Get Verification History
**Endpoint**: `GET /history/?credential_id=uuid&limit=100`

**Use Case**: Get verification history for a credential (holder view)

**Request**:
```bash
curl -X GET "https://api.example.com/api/verification/credentials/history/?credential_id=550e8400-e29b-41d4-a716-446655440000&limit=50"
```

**Response** (200 OK):
```json
{
  "credential_id": "550e8400-e29b-41d4-a716-446655440000",
  "total_count": 42,
  "history": [
    {
      "verified_at": "2026-05-11T12:30:00Z",
      "verification_method": "url",
      "is_valid": true,
      "verification_status": "active",
      "ip_address": "192.168.1.100"
    },
    {
      "verified_at": "2026-05-11T11:15:00Z",
      "verification_method": "qr",
      "is_valid": true,
      "verification_status": "active",
      "ip_address": "10.0.0.50"
    },
    {
      "verified_at": "2026-05-11T10:45:00Z",
      "verification_method": "api",
      "is_valid": true,
      "verification_status": "active",
      "ip_address": "203.0.113.42"
    }
  ]
}
```

---

### 5. Get Verification Statistics
**Endpoint**: `GET /statistics/?credential_id=uuid`

**Use Case**: Get detailed verification statistics (holder view)

**Request**:
```bash
curl -X GET "https://api.example.com/api/verification/credentials/statistics/?credential_id=550e8400-e29b-41d4-a716-446655440000"
```

**Response** (200 OK):
```json
{
  "credential_id": "550e8400-e29b-41d4-a716-446655440000",
  "total_verifications": 42,
  "verifications_by_method": {
    "url": 30,
    "qr": 10,
    "api": 2
  },
  "verifications_by_status": {
    "active": 40,
    "revoked": 2
  },
  "daily_statistics": {
    "2026-05-11": 8,
    "2026-05-10": 12,
    "2026-05-09": 5,
    "2026-05-08": 7,
    "2026-05-07": 10
  },
  "last_verified_at": "2026-05-11T12:30:00Z",
  "first_verified_at": "2026-05-01T08:00:00Z"
}
```

---

## Authenticated Endpoints

### 6. Get My Credentials Verification Statistics
**Endpoint**: `GET /my-credentials-verification/`

**Authentication**: Required (Bearer token)

**Use Case**: Issuer views verification statistics for all their credentials

**Request**:
```bash
curl -X GET "https://api.example.com/api/verification/credentials/my-credentials-verification/" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Response** (200 OK):
```json
[
  {
    "credential_id": "550e8400-e29b-41d4-a716-446655440000",
    "total_verifications": 42,
    "verifications_by_method": {
      "url": 30,
      "qr": 10,
      "api": 2
    },
    "verifications_by_status": {
      "active": 40,
      "revoked": 2
    },
    "last_verified_at": "2026-05-11T12:30:00Z"
  },
  {
    "credential_id": "550e8400-e29b-41d4-a716-446655440010",
    "total_verifications": 15,
    "verifications_by_method": {
      "url": 12,
      "qr": 3
    },
    "verifications_by_status": {
      "active": 15
    },
    "last_verified_at": "2026-05-11T10:00:00Z"
  }
]
```

---

## Verification Methods

The `verification_method` parameter indicates how the credential was verified:

| Method | Description |
|--------|-------------|
| `url` | Verification link (default) |
| `qr` | QR code scan |
| `api` | API call |
| `manual` | Manual verification |

---

## Credential Status Values

| Status | Description |
|--------|-------------|
| `active` | Credential is valid and active |
| `revoked` | Credential has been revoked by issuer |
| `expired` | Credential has expired |
| `invalid` | Credential failed verification rules |

---

## Verification Rules

Each verification includes results from these rules:

| Rule | Description |
|------|-------------|
| DID Validation | Validates holder and issuer DIDs |
| Signature Verification | Verifies credential JWT signature |
| Expiry Check | Checks if credential has expired |
| Revocation Check | Checks if credential has been revoked |
| Issuer Status | Checks if issuer is still active |
| Verifier Authorization | Checks if verifier is authorized |

---

## Error Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 400 | Bad Request (missing required parameters) |
| 401 | Unauthorized (authentication required) |
| 404 | Not Found (credential or token not found) |
| 500 | Server Error |

---

## Rate Limiting

- **Public endpoints**: 1000 requests per hour per IP
- **Authenticated endpoints**: 5000 requests per hour per user

---

## Examples

### JavaScript/TypeScript

```typescript
// Verify credential by token
async function verifyCredential(token: string) {
  const response = await fetch(
    'https://api.example.com/api/verification/credentials/verify/',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        verification_token: token,
        verification_method: 'url'
      })
    }
  );
  return response.json();
}

// Get verification statistics
async function getVerificationStats(credentialId: string) {
  const response = await fetch(
    `https://api.example.com/api/verification/credentials/statistics/?credential_id=${credentialId}`
  );
  return response.json();
}
```

### Python

```python
import requests

# Verify credential by token
def verify_credential(token):
    response = requests.post(
        'https://api.example.com/api/verification/credentials/verify/',
        json={
            'verification_token': token,
            'verification_method': 'url'
        }
    )
    return response.json()

# Get verification statistics
def get_verification_stats(credential_id):
    response = requests.get(
        f'https://api.example.com/api/verification/credentials/statistics/?credential_id={credential_id}'
    )
    return response.json()
```

### cURL

```bash
# Verify credential
curl -X POST https://api.example.com/api/verification/credentials/verify/ \
  -H "Content-Type: application/json" \
  -d '{"verification_token":"token_here"}'

# Get statistics
curl -X GET "https://api.example.com/api/verification/credentials/statistics/?credential_id=uuid_here"
```

---

## Support

For issues or questions:
- Email: support@example.com
- Documentation: https://docs.example.com/verification
- GitHub Issues: https://github.com/example/repo/issues
