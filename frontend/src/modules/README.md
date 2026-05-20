# 📦 Modules Directory

This directory contains all feature modules for the Digital Credential Wallet system. Each module is self-contained and can be developed, tested, and upgraded independently.

## 🏗️ Module Structure

```
modules/
├── admin/          # Admin Portal Module
├── issuer/         # Issuer Portal Module
├── verifier/       # Verifier Portal Module
├── holder/         # Holder Portal Module (NEW)
├── auth/           # Authentication Module (Shared)
└── shared/         # Shared Components & Utilities
```

## 📋 Module Template

Each module follows this standard structure:

```
module-name/
├── components/     # UI components specific to this module
├── hooks/          # Custom React hooks for this module
├── services/       # API services and business logic
│   ├── api/       # API endpoint definitions
│   └── index.ts   # Service exports
├── types/          # TypeScript type definitions
├── pages/          # Page components
├── layouts/        # Layout components (if needed)
├── config/         # Module configuration (if needed)
└── index.ts        # Module public API
```

## 🎯 Module Independence Rules

### ✅ Modules CAN:
- Import from `shared` module
- Import from `auth` module
- Use global contexts (AuthContext, ThemeContext)
- Use shared UI components (`@/components/ui`)
- Use shared utilities (`@/lib`)

### ❌ Modules CANNOT:
- Import from other role modules (admin ↔ issuer ↔ verifier)
- Access other module's internal components
- Share state between role modules

## 📦 Individual Modules

### 1. Admin Module (`admin/`)

**Purpose**: Administrative portal for managing the entire system

**Key Features**:
- Organization approval workflows
- User management
- System-wide credential oversight
- Audit logging
- Reports and analytics
- System configuration

**Structure**:
```
admin/
├── components/
│   ├── Dashboard/
│   ├── Organizations/
│   ├── Users/
│   ├── Credentials/
│   ├── AuditLogs/
│   ├── Reports/
│   └── Settings/
├── hooks/
│   ├── useOrganizations.ts
│   ├── useUsers.ts
│   ├── useCredentials.ts
│   └── useAuditLogs.ts
├── services/
│   └── api/
│       ├── client.ts
│       ├── organizations.api.ts
│       ├── users.api.ts
│       ├── credentials.api.ts
│       └── audit.api.ts
├── types/
│   ├── organization.types.ts
│   ├── user.types.ts
│   └── index.ts
├── pages/
│   ├── DashboardPage.tsx
│   ├── OrganizationsPage.tsx
│   └── ...
└── index.ts
```

**Import Example**:
```typescript
import { AdminDashboardPage, adminServices } from '@/modules/admin';
```

### 2. Issuer Module (`issuer/`)

**Purpose**: Portal for credential issuers

**Key Features**:
- Credential issuance (single & bulk)
- Credential type management
- Template management
- Request fulfillment
- Activity tracking
- Reports

**Structure**:
```
issuer/
├── components/
│   ├── dashboard/
│   ├── credentials/
│   ├── credential-types/
│   ├── templates/
│   ├── issuance/
│   └── requests/
├── hooks/
│   ├── useCredentials.ts
│   ├── useCredentialTypes.ts
│   ├── useTemplates.ts
│   └── useIssuance.ts
├── services/
│   └── api/
│       ├── api.ts
│       ├── credentialsService.ts
│       ├── requestsService.ts
│       └── types.ts
├── types/
│   ├── credential.types.ts
│   └── index.ts
├── pages/
│   ├── DashboardPage.tsx
│   ├── IssueCredentialPage.tsx
│   └── ...
└── index.ts
```

**Import Example**:
```typescript
import { IssuerDashboardPage, issuerServices } from '@/modules/issuer';
```

### 3. Verifier Module (`verifier/`)

**Purpose**: Portal for credential verifiers

**Key Features**:
- QR code scanning
- Credential verification
- Verification requests
- Bulk verification
- Verification history
- API access management

**Structure**:
```
verifier/
├── components/
│   ├── Dashboard/
│   ├── Verification/
│   ├── QrScanner/
│   ├── Requests/
│   └── History/
├── hooks/
│   ├── useVerification.ts
│   ├── useVerificationHistory.ts
│   └── useBulkVerification.ts
├── services/
│   └── api/
│       ├── api-client.ts
│       ├── verification-service.ts
│       └── api-types.ts
├── types/
│   ├── verification.types.ts
│   └── index.ts
├── pages/
│   ├── DashboardPage.tsx
│   ├── VerifyCredentialPage.tsx
│   └── ...
├── config/
│   └── constants.ts
└── index.ts
```

**Import Example**:
```typescript
import { VerifierDashboardPage, verifierServices } from '@/modules/verifier';
```

### 4. Holder Module (`holder/`)

**Purpose**: Credential wallet portal for credential holders

**Key Features**:
- Credential management and organization
- Secure credential sharing with verifiers
- Verification request handling
- Verification history tracking
- Privacy and notification settings
- Data export and account management

**Structure**:
```
holder/
├── components/
│   ├── CredentialCard.tsx
│   ├── CredentialList.tsx
│   ├── ShareDialog.tsx
│   └── VerificationRequestCard.tsx
├── hooks/
│   ├── useCredentials.ts
│   ├── useCredentialDetail.ts
│   ├── useShareCredential.ts
│   ├── useVerificationHistory.ts
│   └── useHolderDashboard.ts
├── layout/
│   └── HolderLayout.tsx
├── services/
│   └── api/
│       ├── credentials.service.ts
│       ├── verification.service.ts
│       ├── share.service.ts
│       ├── dashboard.service.ts
│       └── settings.service.ts
├── types/
│   └── index.ts
├── pages/
│   ├── DashboardPage.tsx
│   ├── CredentialsPage.tsx
│   ├── CredentialDetailPage.tsx
│   ├── ShareCredentialPage.tsx
│   ├── VerificationHistoryPage.tsx
│   └── SettingsPage.tsx
└── index.ts
```

**Import Example**:
```typescript
import { HolderDashboardPage, holderServices } from '@/modules/holder';
```

### 5. Auth Module (`auth/`)

**Purpose**: Shared authentication functionality

**Key Features**:
- Login/logout
- Registration
- Password reset
- Session management
- Role-based access

**Structure**:
```
auth/
├── components/
│   ├── LoginForm/
│   ├── RegisterForm/
│   └── ForgotPassword/
├── hooks/
│   ├── useAuth.ts
│   └── useLogin.ts
├── services/
│   └── auth.service.ts
├── types/
│   └── auth.types.ts
├── pages/
│   ├── LoginPage.tsx
│   └── RegisterPage.tsx
└── index.ts
```

**Import Example**:
```typescript
import { LoginPage, useAuth } from '@/modules/auth';
```

### 6. Shared Module (`shared/`)

**Purpose**: Common components and utilities

**Key Features**:
- Reusable UI components
- Common hooks
- Utility functions
- Shared types

**Structure**:
```
shared/
├── components/
│   ├── StatusBadge/
│   ├── MetricCard/
│   ├── DataTable/
│   └── FormFields/
├── hooks/
│   ├── useToast.ts
│   ├── useMobile.ts
│   └── usePagination.ts
├── utils/
│   ├── cn.ts
│   ├── date.ts
│   └── format.ts
├── types/
│   ├── common.types.ts
│   └── api.types.ts
└── index.ts
```

**Import Example**:
```typescript
import { StatusBadge, MetricCard, useToast } from '@/modules/shared';
```

## 🔧 Development Guidelines

### Adding a New Feature

1. **Identify the Module**: Determine which module the feature belongs to
2. **Create Components**: Add components in `module/components/`
3. **Add Services**: Create API services in `module/services/api/`
4. **Define Types**: Add TypeScript types in `module/types/`
5. **Create Hooks**: Add custom hooks in `module/hooks/`
6. **Create Page**: Add page component in `module/pages/`
7. **Export**: Update `module/index.ts` to export new functionality

### Upgrading a Module

1. **Isolate Changes**: Work only within the target module
2. **Update Dependencies**: Update module-specific dependencies
3. **Test Module**: Test the module independently
4. **Update Exports**: Ensure `index.ts` exports are up to date
5. **Integration Test**: Test integration with other modules

### Creating a New Module

1. **Create Structure**: Follow the module template
2. **Define Public API**: Create `index.ts` with clear exports
3. **Add Documentation**: Document the module's purpose and usage
4. **Configure Paths**: Add path alias in `tsconfig.json` and `vite.config.ts`
5. **Update Routes**: Add module routes to main routing configuration

## 📝 Import Path Conventions

### Module Imports
```typescript
// Import from specific module
import { AdminDashboardPage } from '@/modules/admin';
import { IssuerDashboardPage } from '@/modules/issuer';
import { VerifierDashboardPage } from '@/modules/verifier';

// Import from shared module
import { StatusBadge, MetricCard } from '@/modules/shared';

// Import from auth module
import { useAuth, LoginPage } from '@/modules/auth';
```

### Internal Module Imports
```typescript
// Within a module, use relative imports
import { DashboardStats } from '../components/Dashboard';
import { useCredentials } from '../hooks/useCredentials';
import { credentialsService } from '../services';
```

## 🧪 Testing

### Module Testing
Each module should have its own test suite:

```
module-name/
├── __tests__/
│   ├── components/
│   ├── hooks/
│   ├── services/
│   └── integration/
```

### Test Commands
```bash
# Test specific module
npm test -- modules/admin
npm test -- modules/issuer
npm test -- modules/verifier

# Test all modules
npm test
```

## 📊 Module Dependencies

```
┌─────────┐
│  Admin  │──┐
└─────────┘  │
             │
┌─────────┐  │    ┌────────┐
│ Issuer  │──┼───▶│ Shared │
└─────────┘  │    └────────┘
             │         ▲
┌─────────┐  │         │
│Verifier │──┼────┌────┴───┐
└─────────┘  │    │  Auth  │
             │    └────────┘
┌─────────┐  │
│ Holder  │──┘
└─────────┘
```

**Dependency Rules**:
- All modules depend on `shared` and `auth`
- Modules do NOT depend on each other
- Each module is independently deployable
- Each module can be upgraded independently

## 🚀 Benefits

1. **Independent Development**: Teams can work on different modules without conflicts
2. **Easy Upgrades**: Update one module without affecting others
3. **Clear Boundaries**: No accidental coupling between modules
4. **Better Testing**: Test modules in isolation
5. **Code Splitting**: Automatic code splitting by module
6. **Maintainability**: Easy to find and update code
7. **Scalability**: Add new modules without restructuring

## 📚 Additional Resources

- [Refactoring Plan](../../REFACTORING_PLAN.md)
- [Modularization Plan](../../MODULARIZATION_PLAN.md)
- [Unified System Documentation](../../UNIFIED_SYSTEM_COMPLETE.md)
