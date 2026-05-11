# Registration Module Architecture

## Overview
Modular, full-page registration system for Issuer and Verifier organizations. Completely refactored from dialog-based to full-page implementation for better UX and maintainability.

## File Structure

```
frontend/src/modules/auth/
├── hooks/
│   └── useRegistrationForm.ts          # Centralized form state management
├── services/
│   ├── registration.api.ts             # API endpoints
│   └── registration.handlers.ts        # Business logic & validation
├── components/
│   ├── RegistrationDialog/
│   │   ├── steps/
│   │   │   ├── AccountCreationStep.tsx
│   │   │   ├── OrganizationDetailsStep.tsx
│   │   │   ├── UseCaseStep.tsx
│   │   │   ├── AuthorizationStep.tsx
│   │   │   ├── DocumentsStep.tsx
│   │   │   ├── ReviewStep.tsx
│   │   │   └── index.ts
│   └── HolderRegistrationDialog.tsx
└── README.md

frontend/src/pages/auth/
├── IssuerRegistrationPage.tsx          # Full-page issuer registration (6 steps)
├── VerifierRegistrationPage.tsx        # Full-page verifier registration (5 steps)
├── IssuerLandingPage.tsx
└── VerifierLandingPage.tsx
```

## Key Components

### 1. useRegistrationForm Hook
**File**: `hooks/useRegistrationForm.ts`

Centralized state management for multi-step registration forms.

**Features**:
- Manages all form data (account, org, use case)
- Tracks current step and loading state
- Provides callbacks for updating each section
- Handles org types loading

**Usage**:
```typescript
const {
  state,
  updateAccountData,
  updateOrgData,
  updateUseCaseData,
  setIsAuthorized,
  setUserId,
  setOrganizationId,
  setStep,
  setIsLoading,
  setOrgTypes,
  setOrgTypesLoading,
  showToast
} = useRegistrationForm(1);
```

### 2. registrationHandlers Service
**File**: `services/registration.handlers.ts`

Business logic and validation for registration steps.

**Functions**:
- `validateEmail()` - Email format validation
- `validatePassword()` - Password strength validation
- `validateAccountData()` - Account form validation
- `validateOrgData()` - Organization form validation
- `validateUseCaseData()` - Use case validation
- `handleAccountCreation()` - Step 1 API call
- `handleOrganizationDetails()` - Step 2 API call
- `handleUseCaseSubmit()` - Step 3 API call
- `handleAuthorizationConfirm()` - Step 4 API call
- `handleApplicationSubmit()` - Final submission

**Error Handling**:
- Validates data before API calls
- Throws descriptive errors
- Caller handles toast notifications

### 3. Step Components
**Location**: `components/RegistrationDialog/steps/`

Reusable form components for each registration step:
- `AccountCreationStep.tsx` - Email, password, phone
- `OrganizationDetailsStep.tsx` - Org details with type dropdown
- `UseCaseStep.tsx` - Use case description
- `AuthorizationStep.tsx` - Authorization checkbox
- `DocumentsStep.tsx` - File uploads (issuer only)
- `ReviewStep.tsx` - Success confirmation

**Props Pattern**:
```typescript
interface StepProps {
  data: StepData;
  onChange: (data: StepData) => void;
  errors?: Record<string, string>;
  // Additional props as needed
}
```

### 4. Full-Page Registration Pages

#### IssuerRegistrationPage
**File**: `pages/auth/IssuerRegistrationPage.tsx`
**Route**: `/auth/issuer-register`
**Steps**: 6 (Account → Org → Use Case → Authorization → Documents → Review)

#### VerifierRegistrationPage
**File**: `pages/auth/VerifierRegistrationPage.tsx`
**Route**: `/auth/verifier-register`
**Steps**: 5 (Account → Org → Use Case → Authorization → Review)

**Features**:
- Full-page layout (no dialog wrapper)
- Progress indicator with step tracking
- Step-by-step form rendering
- Error handling with toast notifications
- Navigation controls (back/continue)
- Redirect on completion

## Data Flow

```
User Input
    ↓
Step Component (UI)
    ↓
updateAccountData/updateOrgData/etc (Hook)
    ↓
State Update (useRegistrationForm)
    ↓
handleContinue (Page)
    ↓
registrationHandlers.validate* (Validation)
    ↓
registrationHandlers.handle* (API Call)
    ↓
registrationApi.* (HTTP Request)
    ↓
Backend Response
    ↓
showToast (Feedback)
    ↓
setStep/setUserId/etc (State Update)
    ↓
Next Step Rendered
```

## Backend Integration

### Endpoints Used
1. `POST /organizations/register/account-creation/` - Create user account
2. `POST /organizations/register/organization-details/` - Save org details
3. `POST /organizations/register/use-case/` - Save use case
4. `POST /organizations/register/authorization/` - Confirm authorization
5. `POST /organizations/register/upload-document/` - Upload documents (issuer only)
6. `POST /organizations/register/submit-application/` - Final submission
7. `GET /organizations/register/types/` - Fetch org types

### Authentication
- JWT tokens stored in localStorage after account creation
- Subsequent requests use stored token
- Token passed in Authorization header by baseClient

## Validation Rules

### Account Data
- Full name: Required, non-empty
- Email: Required, valid format
- Phone: Required, non-empty
- Password: Required, min 8 characters
- Confirm Password: Must match password

### Organization Data
- Name: Required, non-empty
- Type: Required, selected from dropdown
- Official Email: Required, valid format
- Country: Required, non-empty
- Phone: Optional
- City: Optional
- Address: Optional

### Use Case Data
- Description: Required, non-empty

### Authorization
- Must be checked (true)

## Error Handling

**Validation Errors**:
- Caught before API calls
- Displayed as toast notifications
- User can correct and retry

**API Errors**:
- Caught from response
- Displayed with error message
- User can retry

**Network Errors**:
- Caught as exceptions
- Displayed as connection error
- User can retry

## Styling

**Color Scheme**:
- Primary: #009A44 (Green)
- Secondary: #2EC4B6 (Teal)
- Error: #EF4444 (Red)
- Background: Gradient gray-50 to gray-100

**Typography**:
- Headers: font-poppins
- Body: font-roboto

**Components**:
- Card-based layout
- Gradient headers
- Progress indicators
- Responsive design (mobile-first)

## Usage Examples

### Full-Page Registration Routes
```typescript
// In App.tsx routes
<Route path="/auth/issuer-register" element={<IssuerRegistrationPage />} />
<Route path="/auth/verifier-register" element={<VerifierRegistrationPage />} />
```

### Navigation from HomePage
```typescript
// HomePage.tsx
const openIssuerRegistration = () => {
  navigate('/auth/issuer-register');
};

const openVerifierRegistration = () => {
  navigate('/auth/verifier-register');
};
```

### Using Handlers Directly
```typescript
import { registrationHandlers } from '@/modules/auth/services/registration.handlers';

try {
  const data = await registrationHandlers.handleAccountCreation(accountData, 'issuer');
  console.log('User created:', data.user_id);
} catch (error) {
  console.error('Failed:', error.message);
}
```

## Testing

### Unit Tests
- Validation functions in `registration.handlers.ts`
- Form state management in `useRegistrationForm.ts`

### Integration Tests
- Full registration flow (all 6 steps for issuer)
- Error handling and recovery
- Token storage and retrieval

### E2E Tests
- Complete user journey from landing to dashboard
- Form validation and error messages
- Navigation and step progression

## Migration from Dialog to Full-Page

**What Changed**:
- Removed `IssuerRegistrationDialog.tsx` and `VerifierRegistrationDialog.tsx`
- Updated `HomePage.tsx` to navigate instead of opening dialogs
- All registration logic moved to full-page components
- Step components remain reusable

**Benefits**:
- Better UX with full-screen experience
- Easier to test and maintain
- Cleaner separation of concerns
- Improved mobile experience
- Better SEO (full pages vs modals)

## Future Enhancements

1. **Form Persistence**: Save form state to localStorage for recovery
2. **Multi-language Support**: i18n for all text
3. **Advanced Validation**: Real-time validation feedback
4. **Progress Recovery**: Resume incomplete registrations
5. **Document Preview**: Preview uploaded documents
6. **Email Verification**: Verify email before proceeding
7. **OTP Verification**: Phone OTP for verifier flow
8. **Analytics**: Track registration completion rates
