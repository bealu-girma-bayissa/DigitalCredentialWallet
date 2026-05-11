# Issuer & Verifier Registration Flow Analysis
**Date:** May 11, 2026  
**Status:** Analysis of Frontend ↔ Backend Integration

---

## Table of Contents
1. [Registration Overview](#registration-overview)
2. [Frontend Components](#frontend-components)
3. [Backend API Endpoints](#backend-api-endpoints)
4. [Registration Steps](#registration-steps)
5. [Issues & Gaps](#issues--gaps)
6. [Recommendations](#recommendations)

---

## Registration Overview

### Supported Roles
- **Issuer** - Organizations issuing digital credentials
- **Verifier** - Organizations verifying credentials

### Registration Steps (Both Roles)
1. **Step 1 - Account Creation** - Create user account with email/password
2. **Step 2 - Organization Details** - Enter organization information
3. **Step 3 - Use Case Definition** - Define how organization will use platform
4. **Step 4 - Authorization Confirmation** - Confirm authorized representative
5. **Step 5 - Document Upload** (Issuer only) - Upload supporting documents
6. **Step 6 - Application Submission** - Submit application for admin review

---

## Frontend Components

### Registration Pages
| Path | Component | Purpose |
|------|-----------|---------|
| `/auth/issuer-registration` | `IssuerRegistrationPage.tsx` | Multi-step issuer registration |
| `/auth/verifier-registration` | `VerifierRegistrationPage.tsx` | Multi-step verifier registration |
| `/auth/issuer-landing` | `IssuerLandingPage.tsx` | Landing/info page |
| `/auth/verifier-landing` | `VerifierLandingPage.tsx` | Landing/info page |

### Registration Services
**File:** `frontend/src/modules/auth/services/`

#### registration.api.ts - API Calls
```typescript
createAccount(data: {
  registration_role: 'issuer' | 'verifier',
  email: string,
  full_name: string,
  phone_number: string,
  password: string,
  organization_role: string
})
// POST /organizations/register/account-creation/

submitOrgDetails(data: {
  user_id: string,
  organization_name: string,
  organization_type: string,
  official_email: string,
  official_phone: string,
  country: string,
  city: string,
  address: string,
  website_url?: string,
  registration_number?: string
})
// POST /organizations/register/organization-details/

submitUseCase(data: {
  user_id: string,
  organization_id: string,
  use_case_description: string,
  document_types?: string[],
  volume_per_month?: string
})
// POST /organizations/register/use-case/

confirmAuthorization(data: {
  user_id: string,
  organization_id: string,
  is_authorized_representative: boolean,
  organization_role: string
})
// POST /organizations/register/authorization/

submitApplication(data: {
  user_id: string,
  organization_id: string
})
// POST /organizations/register/submit-application/

uploadDocument(organizationId: string, documentType: string, file: File)
// POST /organizations/register/upload-document/
```

#### registration.handlers.ts - Business Logic
- **validateAccountData()** - Validates email, password (8+ chars), phone, role
- **validateOrgData()** - Validates organization details
- **validateUseCaseData()** - Validates use case description
- **handleAccountCreation()** - Calls API and stores tokens
- **handleOrganizationDetails()** - Saves org details
- **handleUseCaseSubmit()** - Submits use case
- **handleAuthorizationConfirm()** - Confirms authorization
- **handleApplicationSubmit()** - Submits final application

### Frontend State Management
**File:** `frontend/src/modules/auth/hooks/useRegistrationForm.ts`

```typescript
interface RegistrationFormState {
  step: number,
  userId: string,
  organizationId: string,
  isAuthorized: boolean,
  accountData: {
    full_name: string,
    email: string,
    phone_number: string,
    password: string,
    confirm_password: string,
    organization_role: string
  },
  orgData: {
    organization_name: string,
    organization_type: string,
    official_email: string,
    official_phone: string,
    country: string,
    city: string,
    address: string,
    website_url: string,
    registration_number: string
  },
  useCaseData: {
    use_case_description: string,
    document_types: string[],
    volume_per_month: string
  }
}
```

---

## Backend API Endpoints

### Base URL
```
/api/organizations/register/
```

### Endpoint Mapping

#### 1. Account Creation (Public)
```
POST /api/organizations/register/account-creation/
Permission: AllowAny
```

**Request:**
```json
{
  "registration_role": "issuer" | "verifier",
  "email": "user@example.com",
  "full_name": "John Doe",
  "phone_number": "+1234567890",
  "password": "SecurePass123!",
  "organization_role": "Admin"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "user_id": "uuid",
    "email": "user@example.com",
    "phone_number": "+1234567890",
    "registration_role": "issuer",
    "access_token": "jwt_token",
    "refresh_token": "jwt_refresh"
  },
  "next_step": "Organization Details"
}
```

**Implementation:** `AccountCreationView` in `registration_views.py`

---

#### 2. Organization Details (Authenticated)
```
POST /api/organizations/register/organization-details/
Permission: IsAuthenticated
```

**Request:**
```json
{
  "user_id": "uuid",
  "organization_name": "ABC Corp",
  "organization_type": "uuid" | "string",
  "official_email": "org@example.com",
  "official_phone": "+1234567890",
  "country": "Country",
  "city": "City",
  "address": "123 Main St",
  "website_url": "https://example.com",
  "registration_number": "REG-123"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Organization details saved",
  "data": {
    "organization_id": "uuid",
    "organization_name": "ABC Corp"
  }
}
```

**Implementation:** `OrganizationDetailsView` in `registration_views.py`
**Key Logic:**
- Validates user doesn't have existing registration
- Creates Organization record
- Creates OrganizationMember link
- Logs audit event

---

#### 3. Use Case Definition (Authenticated)
```
POST /api/organizations/register/use-case/
Permission: IsAuthenticated
```

**Request:**
```json
{
  "user_id": "uuid",
  "organization_id": "uuid",
  "use_case_description": "We issue education credentials...",
  "document_types": ["Degree", "Certificate"],
  "volume_per_month": "1000"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Use case saved"
}
```

---

#### 4. Authorization Confirmation (Authenticated)
```
POST /api/organizations/register/authorization/
Permission: IsAuthenticated
```

**Request:**
```json
{
  "user_id": "uuid",
  "organization_id": "uuid",
  "is_authorized_representative": true,
  "organization_role": "Admin"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Authorization confirmed"
}
```

---

#### 5. Document Upload (Authenticated)
```
POST /api/organizations/register/upload-document/
Permission: IsAuthenticated
Content-Type: multipart/form-data
```

**Parameters:**
- `organization_id` (UUID)
- `document_type` (string: "certificate", "license", etc.)
- `file` (File)

**Response:**
```json
{
  "success": true,
  "message": "Document uploaded",
  "data": {
    "document_id": "uuid",
    "document_type": "certificate"
  }
}
```

---

#### 6. Application Submission (Authenticated)
```
POST /api/organizations/register/submit-application/
Permission: IsAuthenticated
```

**Request:**
```json
{
  "user_id": "uuid",
  "organization_id": "uuid"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Application submitted successfully"
}
```

**Implementation:** `ApplicationSubmissionView` in `registration_views.py`

---

#### 7. Organization Types (Public)
```
GET /api/organizations/register/types/
Permission: AllowAny
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Government",
      "description": "Government organization"
    },
    {
      "id": "uuid",
      "name": "Education",
      "description": "Educational institution"
    }
  ]
}
```

---

#### 8. Registration Status (Public)
```
GET /api/organizations/register/status/<organization_id>/
Permission: AllowAny
```

**Response:**
```json
{
  "status": "pending",
  "current_step": "submitted",
  "application_submitted_at": "2026-05-11T10:00:00Z",
  "review_notes": null
}
```

---

## Registration Steps

### Step 1: Account Creation

**Frontend Flow:**
```
User fills form (name, email, phone, password, role)
  ↓
Validation (password 8+, email format, required fields)
  ↓
Call registrationApi.createAccount()
  ↓
Store access_token & user_id in localStorage
  ↓
Update UI to Step 2
```

**Backend Flow:**
```
POST /account-creation/
  ↓
Validate required fields
  ↓
Check email uniqueness
  ↓
Create User via IdentityService.create_base_user()
  ↓
Set role = registration_role (issuer/verifier)
  ↓
Generate JWT tokens
  ↓
Return user_id + tokens
```

**Potential Issues:**
- ❌ **Email validation only checks format, not domain**
- ❌ **No check if registration_role is valid before database write**
- ⚠️ **Tokens stored in localStorage (XSS risk)** - Consider HttpOnly cookies
- ✅ **Password hashing handled by Django**

---

### Step 2: Organization Details

**Frontend Flow:**
```
User fills form (name, type, contact, address)
  ↓
Validation
  ↓
Call registrationApi.submitOrgDetails()
  ↓
Store organization_id
  ↓
Update UI to Step 3
```

**Backend Flow:**
```
POST /organization-details/
  ↓
Check user not already in registration
  ↓
Resolve organization_type (by ID or name)
  ↓
Create Organization record
  ↓
Create OrganizationMember link
  ↓
Log audit event
  ↓
Return organization_id
```

**Potential Issues:**
- ⚠️ **organization_type resolution fallback to first() could fail**
- ⚠️ **DID generation is hardcoded placeholder**
- ✅ **Atomic transaction ensures consistency**

---

### Step 3: Use Case Definition

**Frontend Flow:**
```
User fills form (description, document types, volume)
  ↓
Validation
  ↓
Call registrationApi.submitUseCase()
  ↓
Update UI to Step 4
```

**Backend Flow:**
```
POST /use-case/
  ↓
Validate user has organization
  ↓
Update Organization fields
  ↓
Update registration_step
  ↓
Return success
```

---

### Step 4: Authorization Confirmation

**Frontend Flow:**
```
User checks "I am authorized representative"
  ↓
User enters organization role
  ↓
Call registrationApi.confirmAuthorization()
  ↓
Update UI to Step 5 (Issuer) or Step 6 (Verifier)
```

**Backend Flow:**
```
POST /authorization/
  ↓
Update Organization.is_authorized_representative = true
  ↓
Update Organization.authorization_timestamp
  ↓
Update Organization.organization_role
  ↓
Return success
```

---

### Step 5: Document Upload (Issuer Only)

**Frontend Flow:**
```
User selects file (PDF/Image)
  ↓
Call registrationApi.uploadDocument() for each file
  ↓
Show upload progress
  ↓
Update UI to Step 6
```

**Backend Flow:**
```
POST /upload-document/ (multipart/form-data)
  ↓
Validate organization exists
  ↓
Save RegistrationDocument record
  ↓
Store file in media/uploads/
  ↓
Return document_id
```

**Verifier Path:**
- Verifiers skip this step entirely
- Step 4 (Authorization) → Step 5 (Application Submission)

---

### Step 6: Application Submission

**Frontend Flow:**
```
User reviews all entered data
  ↓
User clicks "Submit Application"
  ↓
Call registrationApi.submitApplication()
  ↓
Show success message
  ↓
Redirect to dashboard
```

**Backend Flow:**
```
POST /submit-application/
  ↓
Validate organization exists & is not already submitted
  ↓
Update Organization.status = 'submitted'
  ↓
Update Organization.application_submitted_at
  ↓
Create RegistrationAuditLog
  ↓
Send email notification to admin
  ↓
Return success
```

---

## Issues & Gaps

### 🔴 Critical Issues

#### 1. **Account Creation Error Handling**
**Status:** In previous session, account creation returns 400 error with insufficient diagnostics
**Files:** 
- Backend: [backend2/organizations/views/registration_views.py](backend2/organizations/views/registration_views.py#L118)
- Frontend: [frontend/src/modules/auth/services/registration.api.ts](frontend/src/modules/auth/services/registration.api.ts#L5)

**Problem:**
- Exception in create_base_user() not properly caught/logged
- Response doesn't include which field caused failure
- Client receives vague error message

**Fix Applied:**
- ✅ Enhanced error logging in AccountCreationView
- ✅ Added email existence check logging
- ✅ Better exception handling with stack trace

**Test:** Try account creation again to see detailed error

---

#### 2. **Missing Step Transitions**
**Issue:** Frontend allows skipping steps if URL is manipulated
**Solution:** Add state validation before allowing page access

```typescript
// Add to RegistrationPage components:
useEffect(() => {
  if (step > 1 && !userId) {
    navigate('/auth/issuer-registration');
  }
}, [step, userId]);
```

---

### 🟡 Medium Issues

#### 3. **Organization Type Resolution Fallback**
**File:** [backend2/organizations/views/registration_views.py#L335](backend2/organizations/views/registration_views.py#L335)

**Problem:**
```python
if not org_type:
    org_type = OrganizationType.objects.first()  # ❌ Dangerous fallback
```

**Fix:**
```python
if not org_type:
    return Response({
        "success": False,
        "error": f"Organization type '{org_type_value}' not found",
        "available_types": list(OrganizationType.objects.values_list('id', 'name'))
    }, status=status.HTTP_400_BAD_REQUEST)
```

---

#### 4. **DID Generation Placeholder**
**File:** [backend2/organizations/views/registration_views.py#L345](backend2/organizations/views/registration_views.py#L345)

**Current:**
```python
organization_did=f"did:example:{uuid.uuid4().hex[:12]}"  # ❌ Placeholder
```

**Should Be:**
```python
organization_did=generate_organization_did(org_type, data.get('registration_number'))
```

---

#### 5. **Token Storage in localStorage**
**File:** [frontend/src/pages/auth/IssuerRegistrationPage.tsx#L67](frontend/src/pages/auth/IssuerRegistrationPage.tsx#L67)

**Current:**
```typescript
localStorage.setItem('authToken', data.access_token);  // ❌ XSS Vulnerable
```

**Risk:** Accessible via JavaScript in XSS attacks

**Recommendation:**
- Keep tokens in memory (React state)
- Use HttpOnly cookies for secure storage
- Set SameSite attribute

---

#### 6. **Missing Email Verification**
**Issue:** No email verification step after registration
**Impact:** Organizations can register with incorrect emails

**Recommendation:**
```
Step 0 (NEW): Email Verification
- Send OTP to email
- User confirms OTP
- Mark email as verified
```

---

### 🟢 Minor Issues

#### 7. **No Rate Limiting**
- Account creation endpoint has no rate limiting
- Could allow brute force or registration spam

**Fix:**
```python
from django_ratelimit.decorators import ratelimit

@ratelimit(key='ip', rate='5/h', method='POST')
def post(self, request):
    ...
```

---

#### 8. **Validation Error Messages**
**Frontend:** Errors shown one-at-a-time
**Better:** Show all validation errors simultaneously

```typescript
// registration.handlers.ts
if (errors.length > 0) {
  throw new Error(errors.join(' | '));  // Show all errors
}
```

---

#### 9. **No Progress Indicator**
- Users don't see how many steps remain
- No "save as draft" functionality

---

#### 10. **Document Upload Status**
- No upload progress indication
- No file size validation on frontend

---

## Recommendations

### Priority 1: Fix Critical Issues (This Week)
1. ✅ **Resolve account creation error** (already in progress)
2. **Add email verification step**
3. **Implement proper error responses from backend**
4. **Add navigation guards to prevent step skipping**

### Priority 2: Security Improvements (Next Week)
1. **Migrate from localStorage to HttpOnly cookies**
2. **Add rate limiting to registration endpoints**
3. **Validate file uploads (size, type, malware scan)**
4. **Add CSRF tokens if not already present**

### Priority 3: UX Improvements (Following Week)
1. **Show all validation errors at once**
2. **Add progress bar showing steps**
3. **Add "Save as Draft" functionality**
4. **Show estimated time to complete registration**
5. **Add preview/confirmation step before submission**

### Priority 4: Backend Improvements
1. **Replace placeholder DID generation**
2. **Add proper organization type validation**
3. **Implement document virus scanning**
4. **Add email notifications for each step**
5. **Create registration completion webhook**

---

## Testing Checklist

### Frontend Testing
- [ ] Issuer registration: All 6 steps complete successfully
- [ ] Verifier registration: 5 steps (no document upload)
- [ ] Validation errors shown correctly
- [ ] Tokens properly stored after account creation
- [ ] Cannot access later steps without completing earlier ones
- [ ] Back button works correctly between steps
- [ ] Email validation rejects invalid formats
- [ ] Password validation enforces 8+ characters
- [ ] Phone number validation accepts international formats

### Backend Testing
- [ ] POST /account-creation/ creates user with correct role
- [ ] POST /organization-details/ creates organization and member
- [ ] POST /use-case/ updates organization fields
- [ ] POST /authorization/ sets authorization fields
- [ ] POST /upload-document/ saves files correctly
- [ ] POST /submit-application/ changes status to 'submitted'
- [ ] All endpoints reject unauthenticated requests (except Step 1)
- [ ] Email uniqueness enforced
- [ ] Organization name uniqueness enforced
- [ ] Audit logs created for all operations

### Integration Testing
- [ ] Complete issuer registration flow end-to-end
- [ ] Complete verifier registration flow end-to-end
- [ ] Tokens from Step 1 work for subsequent authenticated steps
- [ ] Canceling and restarting registration works
- [ ] Multiple users can register simultaneously
- [ ] Admin can see submitted applications
- [ ] Email notifications sent at key stages

---

## Summary

**Current Status:** Registration flow 85% complete
- ✅ Frontend pages and forms built
- ✅ Backend endpoints implemented
- ✅ Database models created
- ⚠️ Account creation has error handling issue (being debugged)
- ❌ Email verification missing
- ❌ Security hardening needed
- ❌ Full testing not yet performed

**Next Steps:**
1. Debug and fix account creation error
2. Add email verification
3. Run full integration tests
4. Implement security improvements
5. Deploy to staging for UAT
