# Registration System - Critical Fixes Priority List

## 🔴 CRITICAL FIXES (Must Do First)

### 1. Fix API Integration - Missing user_id in submitOrgDetails
**File**: `frontend/src/modules/auth/services/registration.api.ts`
**Issue**: `submitOrgDetails()` doesn't send `user_id` in request body
**Impact**: 400 errors on step 2
**Status**: NOT FIXED

### 2. Fix Backend Email Verification
**File**: `backend2/organizations/views/registration_views.py`
**Issue**: No email verification, accepts any email
**Impact**: Security issue, user could register with someone else's email
**Status**: NOT FIXED

### 3. Fix Phone Number Validation
**File**: `backend2/organizations/views/registration_views.py`
**Issue**: Accepts any string as phone number
**Impact**: Invalid phone numbers accepted
**Status**: NOT FIXED

### 4. Fix Documents Required Validation
**File**: `backend2/organizations/views/registration_views.py`
**Issue**: Documents marked as optional for testing (line 380)
**Impact**: Production bug - documents should be required
**Status**: NOT FIXED

### 5. Fix Sensitive Data in Logs
**File**: `backend2/organizations/views/registration_views.py`
**Issue**: Prints full request data including passwords
**Impact**: Security issue - credentials exposed in logs
**Status**: NOT FIXED

### 6. Fix Error Response Handling
**File**: `frontend/src/modules/auth/services/registration.handlers.ts`
**Issue**: Doesn't map backend field-specific errors
**Impact**: Users don't know which field caused error
**Status**: NOT FIXED

### 7. Fix Inconsistent Token Storage
**File**: `frontend/src/pages/auth/IssuerRegistrationPage.tsx` & `VerifierRegistrationPage.tsx`
**Issue**: Stores token in both `authToken` and `auth_token` keys
**Impact**: Confusion about which key is canonical
**Status**: NOT FIXED

### 8. Fix Unused Imports
**File**: `frontend/src/pages/auth/VerifierRegistrationPage.tsx`
**Issue**: Imports `Eye` and `Zap` icons but never uses them
**Impact**: Code quality issue
**Status**: NOT FIXED

## 🟠 HIGH PRIORITY FIXES

### 9. Add Organization Type Validation
**File**: `backend2/organizations/views/registration_views.py`
**Issue**: Silently uses first org type if invalid
**Impact**: Wrong organization type assigned

### 10. Add Duplicate Registration Prevention
**File**: `backend2/organizations/views/registration_views.py`
**Issue**: User can start new registration in another browser
**Impact**: Multiple organizations for same user

### 11. Add Password Complexity Validation
**File**: `frontend/src/modules/auth/services/registration.handlers.ts`
**Issue**: Only checks length >= 8
**Impact**: Weak passwords accepted

### 12. Add Rate Limiting
**File**: `backend2/organizations/views/registration_views.py`
**Issue**: No protection against brute force
**Impact**: Security vulnerability

## 🟡 MEDIUM PRIORITY FIXES

### 13. Add Registration Progress Persistence
**File**: `frontend/src/modules/auth/hooks/useRegistrationForm.ts`
**Issue**: No draft saving, data lost on browser close
**Impact**: User experience issue

### 14. Add Registration Status Polling
**File**: `frontend/src/pages/auth/IssuerRegistrationPage.tsx`
**Issue**: No polling for status updates
**Impact**: User must manually refresh

### 15. Add Structured Logging
**File**: `backend2/organizations/views/registration_views.py`
**Issue**: Using print() instead of logger
**Impact**: Poor logging in production

---

## Implementation Order

1. **Phase 1 (Critical)**: Fixes 1-8
2. **Phase 2 (High Priority)**: Fixes 9-12
3. **Phase 3 (Medium Priority)**: Fixes 13-15

## Estimated Time

- Phase 1: 2-3 hours
- Phase 2: 2-3 hours
- Phase 3: 1-2 hours

**Total: 5-8 hours for complete fix**
