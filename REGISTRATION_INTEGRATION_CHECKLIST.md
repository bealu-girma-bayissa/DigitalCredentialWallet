# Frontend ↔ Backend Integration Checklist

## Registration Flow Integration Status

### 🟢 COMPLETED
- [x] Frontend pages created (Issuer & Verifier)
- [x] Backend API endpoints implemented
- [x] Registration steps flow designed
- [x] Database models created
- [x] Authentication (JWT) integrated
- [x] State management on frontend

### 🟡 IN PROGRESS
- [ ] Account creation error fix (current issue)
- [ ] Enhanced error handling with diagnostics
- [ ] Token storage mechanism

### 🔴 NOT STARTED
- [ ] Email verification step
- [ ] Rate limiting
- [ ] File upload validation
- [ ] Admin dashboard for reviewing applications

---

## Step-by-Step Integration Verification

### Step 1: Account Creation

#### Frontend Component
**File:** `frontend/src/pages/auth/IssuerRegistrationPage.tsx` (lines 59-75)

```typescript
const handleAccountCreation = async () => {
  setIsLoading(true);
  try {
    const data = await registrationHandlers.handleAccountCreation(
      state.accountData, 
      'issuer'
    );
    setUserId(data.user_id);
    localStorage.setItem('authToken', data.access_token);
    setStep(2);
  } catch (error) {
    showToast('Account Creation Failed', error.message, 'destructive');
  }
};
```

#### API Call
**File:** `frontend/src/modules/auth/services/registration.api.ts` (lines 5-17)

```typescript
createAccount: async (data) => {
  const response = await baseClient.post(
    '/organizations/register/account-creation/', 
    data
  );
  return response.data;
}
```

#### Backend Endpoint
**File:** `backend2/organizations/views/registration_views.py` (lines 118-258)

```python
class AccountCreationView(APIView):
    permission_classes = [AllowAny]
    
    def post(self, request):
        # Validation
        # User creation
        # Token generation
        # Response
```

#### Current Issue
**Status:** 400 Bad Request returned but error message unclear
**Expected Response:**
```json
{
  "success": true,
  "user_id": "uuid",
  "access_token": "jwt..."
}
```
**Actual Response:**
```json
{
  "success": false,
  "error": "..." (vague)
}
```

#### Integration Check
| Aspect | Frontend | Backend | Status |
|--------|----------|---------|--------|
| Validation | ✅ Email format, password length | ✅ Field requirement | ⚠️ Mismatch possible |
| Error Handling | ⚠️ Shows generic message | ⚠️ Insufficient logging | 🔧 Fixing |
| Token Storage | ✅ localStorage | ✅ JWT generation | ⚠️ XSS risk |
| Fields | ✅ All required | ✅ All required | ✅ Match |

---

### Step 2: Organization Details

#### Frontend
**File:** `frontend/src/modules/auth/components/RegistrationDialog/steps/OrganizationDetailsStep.tsx`

```typescript
const handleOrganizationDetails = async () => {
  const data = await registrationHandlers.handleOrganizationDetails(
    state.userId, 
    state.orgData
  );
  setOrganizationId(data.organization_id);
};
```

#### API Call
```typescript
submitOrgDetails: async (data: {...}) => {
  const response = await baseClient.post(
    '/organizations/register/organization-details/', 
    data
  );
  return response.data;
}
```

#### Backend
**File:** `backend2/organizations/views/registration_views.py` (lines 265-380)

```python
class OrganizationDetailsView(APIView):
    permission_classes = [IsAuthenticated]
    
    @transaction.atomic
    def post(self, request):
        # Check existing registration
        # Resolve org type
        # Create Organization
        # Create OrganizationMember
        # Return organization_id
```

#### Integration Check
| Aspect | Frontend | Backend | Status |
|--------|----------|---------|--------|
| Authentication | ✅ Uses token header | ✅ JWT required | ✅ Match |
| Field Mapping | ✅ organization_type UUID | ✅ Accepts UUID or name | ✅ Compatible |
| Response | ✅ Expects organization_id | ✅ Returns organization_id | ✅ Match |
| Error Cases | ✅ Shows errors | ✅ Detailed errors | ✅ Good |

---

### Step 3: Use Case Definition

#### Integration Status: ✅ READY

**Frontend File:** `frontend/src/modules/auth/components/RegistrationDialog/steps/UseCaseStep.tsx`

**Backend Endpoint:** `POST /organizations/register/use-case/`

**API Call:**
```typescript
submitUseCase: async (data: {
  user_id: string,
  organization_id: string,
  use_case_description: string,
  document_types?: string[],
  volume_per_month?: string
}) => {...}
```

**Backend Handler:** `UseCaseDefinitionView` in `registration_views.py`

---

### Step 4: Authorization Confirmation

#### Integration Status: ✅ READY

**Frontend File:** `frontend/src/modules/auth/components/RegistrationDialog/steps/AuthorizationStep.tsx`

**Backend Endpoint:** `POST /organizations/register/authorization/`

**Sync Points:**
- Sends `is_authorized_representative` checkbox value
- Backend updates `Organization.is_authorized_representative`

---

### Step 5: Document Upload (Issuer Only)

#### Integration Status: ⚠️ NEEDS TESTING

**Frontend File:** `frontend/src/modules/auth/components/RegistrationDialog/steps/DocumentsStep.tsx`

**Backend Endpoint:** `POST /organizations/register/upload-document/`

**Differences:**
- Frontend: Built for Issuer only (not shown to Verifier)
- Backend: No specific role check - verifiers could upload

**Recommendation:**
```python
# Add to backend:
if request.user.role != ROLE_ISSUER:
    return Response(
        {"error": "Only issuers can upload documents"},
        status=status.HTTP_403_FORBIDDEN
    )
```

---

### Step 6: Application Submission

#### Integration Status: ✅ READY

**Frontend File:** `frontend/src/pages/auth/IssuerRegistrationPage.tsx` (lines 130-145)

**Backend Endpoint:** `POST /organizations/register/submit-application/`

**Post-Submission:**
- Issuer: Navigates to `/issuer/dashboard`
- Verifier: Navigates to `/verifier/dashboard`

---

## Field Mapping Verification

### Frontend → Backend Field Matching

#### Account Creation
```
Frontend                    Backend Model (User)
─────────────────────────────────────────────
full_name               →   (not in User - stored where?)
email                   →   email
phone_number            →   phone_number
password                →   password (hashed)
organization_role       →   (not in User)
registration_role       →   role
```

**Issue Found:** `full_name` and `organization_role` not stored in User model
**Location:** Should be stored in UserProfile or separate model

---

#### Organization Details
```
Frontend                    Backend Model (Organization)
─────────────────────────────────────────────────────────
organization_name       →   name
organization_type       →   organization_type
official_email          →   official_email
official_phone          →   official_phone
country                 →   country
city                    →   city
address                 →   address
website_url             →   website_url
registration_number     →   registration_number
```

**Status:** ✅ All fields match

---

## API Contract Verification

### Expected Request → Actual Implementation

#### Account Creation Request
**Frontend sends:**
```json
{
  "registration_role": "issuer|verifier",
  "email": "user@example.com",
  "full_name": "John Doe",
  "phone_number": "+1234567890",
  "password": "SecurePass123!",
  "organization_role": "Admin"
}
```

**Backend accepts:** ✅ Exact match

**Backend returns:**
```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "user_id": "uuid",
    "email": "user@example.com",
    "registration_role": "issuer",
    "access_token": "jwt_token",
    "refresh_token": "jwt_refresh"
  },
  "next_step": "Organization Details"
}
```

**Frontend expects:** ✅ user_id, access_token, registration_role → ✅ Exact match

---

## Error Handling Compatibility

### Frontend Error Display
**File:** `frontend/src/modules/auth/services/registration.api.ts`

```typescript
createAccount: async (data) => {
  try {
    const response = await baseClient.post(
      '/organizations/register/account-creation/', 
      data
    );
    return response.data;
  } catch (error: any) {
    console.error('Account creation error:', 
                  error.response?.data || error.message);
    throw error;  // ← Propagates to handler
  }
}
```

### Frontend Handler Error Handling
**File:** `frontend/src/modules/auth/services/registration.handlers.ts`

```typescript
handleAccountCreation: async (accountData, registrationRole) => {
  const errors = registrationHandlers.validateAccountData(accountData);
  if (errors.length > 0) {
    throw new Error(errors[0]);  // Shows first error only
  }
  
  try {
    const response = await registrationApi.createAccount({...});
    return response.data;
  } catch (error) {
    throw error;  // ← Re-throws from API
  }
}
```

### Backend Error Response
**File:** `backend2/organizations/views/registration_views.py`

```python
except Exception as e:
    return Response({
        "success": False,
        "error": str(e),
        "error_type": type(e).__name__,
        "detail": f"{error_type}: {error_message}"
    }, status=status.HTTP_400_BAD_REQUEST)
```

### Integration Issue
- Frontend only displays first validation error
- Backend returns detailed error in response
- Frontend doesn't use error_type or detail fields

**Fix Recommendation:**
```typescript
// Frontend should extract error details
const showDetailedError = (error: any) => {
  const data = error.response?.data;
  if (data?.detail) {
    return data.detail;  // Show backend's detailed error
  }
  return data?.error || error.message;
};
```

---

## State Management Verification

### Frontend State Flow

```
IssuerRegistrationPage
  ↓
useRegistrationForm Hook
  ↓
  State Vars:
  - step: number
  - userId: string
  - organizationId: string
  - accountData: {...}
  - orgData: {...}
  - useCaseData: {...}
  ↓
  Actions:
  - updateAccountData()
  - updateOrgData()
  - setStep()
  - setUserId()
  - setOrganizationId()
```

### State Persistence
- ❌ State lost on page refresh
- ❌ No recovery if user closes browser
- ⚠️ Consider: Session storage or database

**Recommendation:**
```typescript
// Auto-save to localStorage
useEffect(() => {
  localStorage.setItem('registration_state', JSON.stringify(state));
}, [state]);

// On mount: restore from localStorage
useEffect(() => {
  const saved = localStorage.getItem('registration_state');
  if (saved) restoreState(JSON.parse(saved));
}, []);
```

---

## Authentication Token Management

### Token Generation (Backend)
```python
refresh = RefreshToken.for_user(user)
access_token = str(refresh.access_token)
```

### Token Storage (Frontend)
```typescript
localStorage.setItem('authToken', data.access_token);
localStorage.setItem('auth_token', data.access_token);  // Duplicated!
```

### Token Usage (Subsequent Requests)
```typescript
// baseClient likely adds Authorization header:
baseClient.defaults.headers.common['Authorization'] = 
  `Bearer ${localStorage.getItem('authToken')}`;
```

**Issues:**
1. ❌ Token stored in localStorage (XSS vulnerable)
2. ❌ Token stored twice with different keys
3. ⚠️ No token refresh mechanism on frontend

**Recommendations:**
1. Use HttpOnly cookies
2. Implement token refresh logic
3. Add token expiration check

---

## Summary Table

| Component | Status | Tested | Issues |
|-----------|--------|--------|--------|
| Account Creation | 🟡 Debugging | No | Returns 400 error |
| Organization Details | 🟢 Complete | No | Field mismatch (full_name) |
| Use Case Definition | 🟢 Complete | No | None identified |
| Authorization | 🟢 Complete | No | None identified |
| Document Upload | 🟡 Partial | No | No role validation |
| Application Submit | 🟢 Complete | No | None identified |
| Error Handling | 🟡 Partial | No | Insufficient detail |
| Token Management | 🟡 Partial | No | Security concerns |
| State Persistence | 🔴 Missing | No | Lost on refresh |
| Email Verification | 🔴 Missing | N/A | Not implemented |

---

## Immediate Actions Required

### 1. Fix Account Creation Error (TODAY)
- Debug why AccountCreationView returns 400
- Use enhanced logging in place
- Run test with detailed console output

### 2. Add Full Name Field (THIS WEEK)
- Add first_name, last_name to User model
- OR create UserProfile model
- Update migration
- Update frontend to send data

### 3. Run Integration Tests (THIS WEEK)
- Test all 6 steps end-to-end
- Test with different browsers
- Test error scenarios

### 4. Security Review (NEXT WEEK)
- Audit token storage
- Add rate limiting
- Add file validation
- CSRF token check

---

**Document Status:** Complete  
**Last Updated:** May 11, 2026  
**Next Review:** May 18, 2026
