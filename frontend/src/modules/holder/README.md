# 🎫 Holder Module

The Holder module is a self-contained credential wallet portal for individuals who hold and manage digital credentials. It follows the same architectural pattern as Admin, Issuer, and Verifier modules.

## 📋 Module Structure

```
holder/
├── features/                      # Feature-based organization
│   ├── dashboard/                 # Dashboard feature
│   │   ├── dashboard.api.ts       # API calls
│   │   ├── dashboard.hook.ts      # React hooks
│   │   ├── dashboard.types.ts     # TypeScript types
│   │   └── index.ts               # Feature exports
│   │
│   ├── credentials/               # Credentials feature
│   │   ├── credentials.api.ts
│   │   ├── credentials.hook.ts
│   │   ├── credentials.types.ts
│   │   └── index.ts
│   │
│   ├── shares/                    # Credential sharing feature
│   │   ├── shares.api.ts
│   │   ├── shares.hook.ts
│   │   ├── shares.types.ts
│   │   └── index.ts
│   │
│   ├── verifications/             # Verification tracking feature
│   │   ├── verifications.api.ts
│   │   ├── verifications.hook.ts
│   │   ├── verifications.types.ts
│   │   └── index.ts
│   │
│   └── settings/                  # Settings & profile feature
│       ├── settings.api.ts
│       ├── settings.hook.ts
│       ├── settings.types.ts
│       └── index.ts
│
├── types/                         # Shared types
│   └── index.ts
│
├── index.ts                       # Module public API
└── README.md                      # This file
```

## 🎯 Features

### 1. Dashboard Feature
**Purpose**: Display credential overview and statistics

**Files**:
- `dashboard.types.ts` - Type definitions
- `dashboard.api.ts` - API service methods
- `dashboard.hook.ts` - React hooks
- `index.ts` - Feature exports

**Exports**:
```typescript
// API
dashboardApi.getStats()
dashboardApi.getRecentActivity(limit)
dashboardApi.getCredentialSummary()
dashboardApi.getVerificationSummary()
dashboardApi.getExpiringCredentials(daysAhead)
dashboardApi.getTrustedVerifiers()
dashboardApi.getTrustedIssuers()

// Hooks
useDashboardStats()
useRecentActivity(limit)
useCredentialSummary()
useVerificationSummary()
useExpiringCredentials(daysAhead)
useTrustedVerifiers()
useTrustedIssuers()
useDashboardOverview()

// Types
DashboardStats
RecentActivity
CredentialSummary
VerificationSummary
ExpiringCredential
TrustedEntity
```

### 2. Credentials Feature
**Purpose**: Manage holder's credentials

**Files**:
- `credentials.types.ts` - Type definitions
- `credentials.api.ts` - API service methods
- `credentials.hook.ts` - React hooks
- `index.ts` - Feature exports

**Exports**:
```typescript
// API
credentialsApi.getCredentials(filter)
credentialsApi.getCredentialById(id)
credentialsApi.getCredentialDetail(id)
credentialsApi.getCredentialsByType(type)
credentialsApi.getCredentialsByIssuer(issuerId)
credentialsApi.getActiveCredentials()
credentialsApi.getExpiredCredentials()
credentialsApi.deleteCredential(id)
credentialsApi.archiveCredential(id)
credentialsApi.restoreCredential(id)
credentialsApi.getCredentialStats()

// Hooks
useCredentials(filter)
useCredentialById(id)
useCredentialDetail(id)
useActiveCredentials()
useExpiredCredentials()
useCredentialStats()
useDeleteCredential()
useArchiveCredential()
useRestoreCredential()

// Types
Credential
CredentialStatus
CredentialFilter
CredentialDetail
```

### 3. Shares Feature
**Purpose**: Manage credential sharing with verifiers

**Files**:
- `shares.types.ts` - Type definitions
- `shares.api.ts` - API service methods
- `shares.hook.ts` - React hooks
- `index.ts` - Feature exports

**Exports**:
```typescript
// API
sharesApi.shareCredential(request)
sharesApi.getShares()
sharesApi.getCredentialShares(credentialId)
sharesApi.getVerifierShares(verifierId)
sharesApi.getShare(shareId)
sharesApi.revokeShare(shareId)
sharesApi.revokeCredentialShares(credentialId)
sharesApi.revokeVerifierShares(verifierId)
sharesApi.getActiveShares()
sharesApi.getExpiredShares()
sharesApi.getShareStats()

// Hooks
useShares()
useCredentialShares(credentialId)
useVerifierShares(verifierId)
useActiveShares()
useExpiredShares()
useShareStats()
useShareCredential()
useRevokeShare()
useRevokeCredentialShares()
useRevokeVerifierShares()

// Types
ShareCredentialRequest
CredentialShare
ShareStats
```

### 4. Verifications Feature
**Purpose**: Track verification requests and history

**Files**:
- `verifications.types.ts` - Type definitions
- `verifications.api.ts` - API service methods
- `verifications.hook.ts` - React hooks
- `index.ts` - Feature exports

**Exports**:
```typescript
// API
verificationsApi.getVerificationRequests()
verificationsApi.getPendingRequests()
verificationsApi.getVerificationRequest(id)
verificationsApi.approveVerificationRequest(id, credentialIds)
verificationsApi.rejectVerificationRequest(id, reason)
verificationsApi.getVerificationHistory(limit, offset)
verificationsApi.getCredentialVerificationHistory(credentialId)
verificationsApi.getVerifierVerificationHistory(verifierId)
verificationsApi.getRecentVerifications(limit)
verificationsApi.getVerificationStats()

// Hooks
useVerificationRequests()
usePendingVerificationRequests()
useVerificationHistory(limit, offset)
useCredentialVerificationHistory(credentialId)
useVerifierVerificationHistory(verifierId)
useRecentVerifications(limit)
useVerificationStats()
useApproveVerificationRequest()
useRejectVerificationRequest()

// Types
VerificationRequest
VerificationHistory
VerificationStats
```

### 5. Settings Feature
**Purpose**: Manage profile and preferences

**Files**:
- `settings.types.ts` - Type definitions
- `settings.api.ts` - API service methods
- `settings.hook.ts` - React hooks
- `index.ts` - Feature exports

**Exports**:
```typescript
// API
settingsApi.getProfile()
settingsApi.updateProfile(profile)
settingsApi.getSettings()
settingsApi.updateSettings(settings)
settingsApi.updateNotificationPreferences(prefs)
settingsApi.updatePrivacySettings(settings)
settingsApi.enableAutoShare()
settingsApi.disableAutoShare()
settingsApi.deleteAccount(password)
settingsApi.exportData()

// Hooks
useHolderProfile()
useUpdateProfile()
useHolderSettings()
useUpdateSettings()
useUpdateNotificationPreferences()
useUpdatePrivacySettings()
useEnableAutoShare()
useDisableAutoShare()
useDeleteAccount()
useExportData()

// Types
HolderProfile
HolderSettings
NotificationPreferences
PrivacySettings
```

## 📦 File Naming Convention

Each feature follows a consistent naming pattern:

```
feature-name/
├── feature-name.api.ts       # API service (credentialsApi, sharesApi, etc.)
├── feature-name.hook.ts      # React hooks (useCredentials, useShares, etc.)
├── feature-name.types.ts     # TypeScript types (Credential, Share, etc.)
└── index.ts                  # Exports all from feature
```

**Naming Rules**:
- API file: `{feature}.api.ts` → exports `{feature}Api`
- Hook file: `{feature}.hook.ts` → exports `use{Feature}*` hooks
- Types file: `{feature}.types.ts` → exports types
- Index file: `index.ts` → exports all from feature

## 🔄 Module Independence

The Holder module:
- ✅ Can import from `shared` and `auth` modules
- ✅ Uses global contexts (AuthContext, ThemeContext)
- ✅ Uses shared UI components
- ❌ Cannot import from `admin`, `issuer`, or `verifier` modules
- ❌ Cannot access other module's internal components

## 📚 Usage Examples

### Import from Holder Module
```typescript
import {
  // Dashboard
  useDashboardStats,
  useRecentActivity,
  
  // Credentials
  useCredentials,
  useCredentialDetail,
  
  // Shares
  useShares,
  useShareCredential,
  
  // Verifications
  useVerificationRequests,
  usePendingVerificationRequests,
  
  // Settings
  useHolderProfile,
  useUpdateProfile,
} from '@/modules/holder';
```

### Use Credentials Hook
```typescript
function CredentialsComponent() {
  const { data: credentials, isLoading } = useCredentials({
    status: ['active'],
  });

  return (
    <div>
      {isLoading ? (
        <p>Loading...</p>
      ) : (
        credentials?.map((cred) => (
          <div key={cred.id}>{cred.type}</div>
        ))
      )}
    </div>
  );
}
```

### Share a Credential
```typescript
function ShareComponent() {
  const { mutate: shareCredential } = useShareCredential();

  const handleShare = () => {
    shareCredential({
      credentialId: 'cred-123',
      verifierId: 'verifier-456',
      purpose: 'Employment verification',
      expiresIn: 86400,
    });
  };

  return <button onClick={handleShare}>Share</button>;
}
```

### Get Dashboard Stats
```typescript
function DashboardComponent() {
  const { data: stats } = useDashboardStats();

  return (
    <div>
      <p>Total: {stats?.totalCredentials}</p>
      <p>Active: {stats?.activeCredentials}</p>
      <p>Pending: {stats?.pendingVerifications}</p>
    </div>
  );
}
```

## 🔐 Security Features

- Credential sharing with expiration times
- Share revocation at any time
- Privacy level controls
- Notification preferences
- Data export capability
- Account deletion option
- Auto-share toggle

## 📊 API Endpoints

All endpoints are prefixed with `/api/holder/`:

**Dashboard**:
- `GET /dashboard/stats`
- `GET /dashboard/activity/recent`
- `GET /dashboard/credentials/summary`
- `GET /dashboard/verifications/summary`
- `GET /dashboard/credentials/expiring`
- `GET /dashboard/verifiers/trusted`
- `GET /dashboard/issuers/trusted`

**Credentials**:
- `GET /credentials`
- `GET /credentials/:id`
- `GET /credentials/:id/detail`
- `GET /credentials/type/:type`
- `GET /credentials/issuer/:issuerId`
- `GET /credentials/status/active`
- `GET /credentials/status/expired`
- `DELETE /credentials/:id`
- `POST /credentials/:id/archive`
- `POST /credentials/:id/restore`
- `GET /credentials/stats`

**Shares**:
- `POST /shares`
- `GET /shares`
- `GET /shares/credential/:credentialId`
- `GET /shares/verifier/:verifierId`
- `GET /shares/:shareId`
- `POST /shares/:shareId/revoke`
- `POST /shares/credential/:credentialId/revoke-all`
- `POST /shares/verifier/:verifierId/revoke-all`
- `GET /shares/active`
- `GET /shares/expired`
- `GET /shares/stats`

**Verifications**:
- `GET /verifications/requests`
- `GET /verifications/requests/pending`
- `GET /verifications/requests/:id`
- `POST /verifications/requests/:id/approve`
- `POST /verifications/requests/:id/reject`
- `GET /verifications/history`
- `GET /verifications/history/credential/:credentialId`
- `GET /verifications/history/verifier/:verifierId`
- `GET /verifications/history/recent`
- `GET /verifications/stats`

**Settings**:
- `GET /settings/profile`
- `PUT /settings/profile`
- `GET /settings`
- `PUT /settings`
- `PUT /settings/notifications`
- `PUT /settings/privacy`
- `POST /settings/auto-share/enable`
- `POST /settings/auto-share/disable`
- `POST /settings/delete-account`
- `GET /settings/export-data`

## 🧪 Testing

Each feature has its own test structure:

```bash
# Test specific feature
npm test -- modules/holder/features/credentials

# Test specific hook
npm test -- modules/holder/features/credentials/credentials.hook

# Test entire module
npm test -- modules/holder
```

## 📝 Development Guidelines

### Adding a New Feature

1. Create feature folder: `features/new-feature/`
2. Create files:
   - `new-feature.types.ts` - Type definitions
   - `new-feature.api.ts` - API service
   - `new-feature.hook.ts` - React hooks
   - `index.ts` - Feature exports
3. Export from module `index.ts`

### Naming Conventions

- **API exports**: `{feature}Api` (e.g., `credentialsApi`)
- **Hook exports**: `use{Feature}*` (e.g., `useCredentials`)
- **Type exports**: PascalCase (e.g., `Credential`)
- **Files**: `{feature}.{type}.ts` (e.g., `credentials.api.ts`)

## 🚀 Deployment

The Holder module is production-ready and can be:
- Deployed independently
- Updated without affecting other modules
- Tested in isolation
- Scaled independently

## 📞 Support

For issues or questions:
1. Check the feature README
2. Review type definitions
3. Check API implementations
4. Review hook implementations

---

**Last Updated**: April 22, 2026
**Version**: 1.0.0
**Status**: Production Ready
