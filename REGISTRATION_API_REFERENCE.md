# Registration API Quick Reference

## Endpoints Summary

### Public Endpoints (No Auth Required)

#### 1. Get Organization Types
```bash
GET /api/organizations/register/types/
```
**Response:**
```json
{
  "success": true,
  "data": [{"id": "uuid", "name": "Government"}, ...]
}
```

---

#### 2. Check Registration Status
```bash
GET /api/organizations/register/status/{org_id}/
```
**Response:**
```json
{
  "status": "pending",
  "current_step": "submitted",
  "application_submitted_at": "2026-05-11T10:00:00Z"
}
```

---

#### 3. Issuer Landing Page Info
```bash
GET /api/organizations/register/issuer/landing/
```

---

#### 4. Verifier Landing Page Info
```bash
GET /api/organizations/register/verifier/landing/
```

---

#### 5. Create Account (STEP 1)
```bash
POST /api/organizations/register/account-creation/
Content-Type: application/json

{
  "registration_role": "issuer|verifier",
  "email": "user@example.com",
  "full_name": "John Doe",
  "phone_number": "+1234567890",
  "password": "SecurePass123!",
  "organization_role": "Admin"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "user_id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "registration_role": "issuer",
    "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
    "refresh_token": "eyJ0eXAiOiJKV1QiLCJhbGc..."
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "error": "Email already registered",
  "field": "email"
}
```

---

### Authenticated Endpoints (JWT Token Required)

**Header:**
```
Authorization: Bearer {access_token}
```

---

#### 6. Organization Details (STEP 2)
```bash
POST /api/organizations/register/organization-details/
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "organization_name": "ABC Corporation",
  "organization_type": "550e8400-e29b-41d4-a716-446655440001",
  "official_email": "org@abc.com",
  "official_phone": "+1234567890",
  "country": "United States",
  "city": "San Francisco",
  "address": "123 Main Street",
  "website_url": "https://abc.com",
  "registration_number": "CA-123456"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Organization details saved",
  "data": {
    "organization_id": "550e8400-e29b-41d4-a716-446655440002"
  }
}
```

---

#### 7. Use Case Definition (STEP 3)
```bash
POST /api/organizations/register/use-case/
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "organization_id": "550e8400-e29b-41d4-a716-446655440002",
  "use_case_description": "We issue university degrees and certificates...",
  "document_types": ["Degree", "Certificate", "Diploma"],
  "volume_per_month": "5000"
}
```

---

#### 8. Authorization Confirmation (STEP 4)
```bash
POST /api/organizations/register/authorization/
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "organization_id": "550e8400-e29b-41d4-a716-446655440002",
  "is_authorized_representative": true,
  "organization_role": "Admin"
}
```

---

#### 9. Upload Document (STEP 5 - Issuer Only)
```bash
POST /api/organizations/register/upload-document/
Authorization: Bearer {access_token}
Content-Type: multipart/form-data

Form Fields:
  - organization_id: "550e8400-e29b-41d4-a716-446655440002"
  - document_type: "certificate" | "license" | "registration"
  - file: (binary file data)
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Document uploaded successfully",
  "data": {
    "document_id": "550e8400-e29b-41d4-a716-446655440003"
  }
}
```

---

#### 10. Submit Application (STEP 6)
```bash
POST /api/organizations/register/submit-application/
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "organization_id": "550e8400-e29b-41d4-a716-446655440002"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Application submitted successfully",
  "data": {
    "status": "submitted",
    "application_submitted_at": "2026-05-11T10:30:00Z"
  }
}
```

---

## Frontend Usage

### Account Creation
```typescript
import { registrationApi } from '@/modules/auth/services/registration.api';

const response = await registrationApi.createAccount({
  registration_role: 'issuer',
  email: 'admin@company.com',
  full_name: 'Jane Smith',
  phone_number: '+1234567890',
  password: 'SecurePass123!',
  organization_role: 'Admin'
});

// Store tokens
localStorage.setItem('authToken', response.data.access_token);
```

---

## Error Codes

| Code | Scenario | Solution |
|------|----------|----------|
| 400 | Email already registered | Use different email |
| 400 | Organization name taken | Choose unique name |
| 400 | Missing required fields | Fill all required fields |
| 401 | Invalid/expired token | Re-authenticate |
| 403 | Not authorized | Check permissions |
| 404 | Organization not found | Verify organization_id |
| 500 | Server error | Check backend logs |

---

## Registration Flow Diagram

```
Issuer/Verifier starts registration
         ↓
[PUBLIC] GET /register/types/ (get org types)
         ↓
[PUBLIC] POST /account-creation/
         ↓ (get JWT token)
[AUTH] POST /organization-details/
         ↓
[AUTH] POST /use-case/
         ↓
[AUTH] POST /authorization/
         ↓
     ┌─────────────────┐
     │  Issuer Path    │   Verifier Path
     │                 │        │
[AUTH] POST            │   [AUTH] POST
/upload-document/      │   /submit-application/
     │                 │        │
     └─────────────────┘
         ↓
[AUTH] POST /submit-application/
         ↓
Application pending admin review
```

---

## Status Values

### Organization Status
- `draft` - Just created
- `account_creation` - Step 1
- `org_details` - Step 2
- `use_case` - Step 3
- `authorization` - Step 4
- `documents` - Step 5 (Issuer only)
- `submitted` - Step 6
- `under_review` - Admin reviewing
- `approved` - Approved
- `rejected` - Rejected with reason
- `production_enabled` - Ready to use

---

## Testing with cURL

```bash
# Get organization types
curl -X GET http://localhost:8000/api/organizations/register/types/

# Create account
curl -X POST http://localhost:8000/api/organizations/register/account-creation/ \
  -H "Content-Type: application/json" \
  -d '{
    "registration_role": "issuer",
    "email": "test@example.com",
    "full_name": "Test User",
    "phone_number": "+1234567890",
    "password": "TestPass123!",
    "organization_role": "Admin"
  }'

# Submit organization details (using token from account creation)
curl -X POST http://localhost:8000/api/organizations/register/organization-details/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "YOUR_USER_ID",
    "organization_name": "Test Org",
    "organization_type": "TYPE_UUID",
    "official_email": "org@example.com",
    "official_phone": "+1234567890",
    "country": "USA",
    "city": "SF",
    "address": "123 Main St"
  }'
```

---

## Known Issues & Fixes

### ❌ Account Creation Returns 400
**Status:** Debugging  
**Ticket:** REGISTRATION-001  
**Workaround:** Check console output for specific error

### ⚠️ Document Upload Has No Size Limit
**Status:** To Be Fixed  
**Recommendation:** Add frontend validation + backend limit

### ⚠️ No Email Verification
**Status:** Planned  
**Timeline:** Next sprint

---

**Last Updated:** May 11, 2026
