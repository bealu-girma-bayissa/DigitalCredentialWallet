# Backend API Integration

This directory contains the complete integration of all 17 backend API endpoints from the swagger-holder.yaml specification.

## Architecture

The API integration follows a layered architecture:

1. **Configuration Layer** (`config.ts`) - Manages environment variables and API configuration
2. **Type Layer** (`types.ts`) - TypeScript interfaces matching swagger schemas exactly
3. **Client Layer** (`client.ts`) - HTTP client with automatic mock/real backend routing
4. **Mock Layer** (`mockService.ts`) - Stateful mock service for offline development
5. **Service Layer** (parent directory) - Business logic services for each domain

## Features

✅ All 17 endpoints integrated:
- 3 Authentication endpoints (register, login, logout)
- 3 Wallet management endpoints
- 2 DID management endpoints
- 3 Credential request endpoints
- 3 Credential endpoints
- 3 Presentation endpoints

✅ Mock mode for offline development
✅ Automatic backend switching via environment variables
✅ Type-safe with full TypeScript support
✅ Error handling with offline fallback
✅ Token management and authentication

## Configuration

### Environment Variables

Create a `.env` file in the project root:

```env
# Use mock API (no backend required)
EXPO_PUBLIC_USE_MOCK_API=true

# Or use real backend
EXPO_PUBLIC_API_BASE_URL=http://localhost:8000/api
EXPO_PUBLIC_USE_MOCK_API=false
```

### Default Values

- **iOS**: `http://localhost:8000/api`
- **Android**: `http://10.0.2.2:8000/api` (Android emulator can't reach localhost)
- **Mock Mode**: Disabled by default

## Usage

### Authentication

```typescript
import { authService } from './services/authService';

// Register
const user = await authService.register('John Doe', 'john@example.com', 'password123');

// Login
const user = await authService.login('john@example.com', 'password123');

// Logout
await authService.logout();
```

### Wallets

```typescript
import { walletService } from './services/walletService';

// List wallets
const wallets = await walletService.listWallets();

// Create wallet
const wallet = await walletService.createWallet('My Wallet', 'device-123');

// Get wallet details
const wallet = await walletService.getWallet(walletId);
```

### DIDs

```typescript
import { didService } from './services/didService';

// List DIDs
const dids = await didService.listDIDs();

// Get DID details
const did = await didService.getDID(didId);
```

### Credential Requests

```typescript
import { credentialRequestService } from './services/credentialRequestService';

// List requests
const requests = await credentialRequestService.listRequests();

// Create request
const request = await credentialRequestService.createRequest(
  organizationId,
  credentialTypeId,
  { name: 'John Doe', dob: '1990-01-01' }
);

// Get request details
const request = await credentialRequestService.getRequest(requestId);
```

### Credentials

```typescript
import { credentialService } from './services/credentialService';

// List all credentials
const credentials = await credentialService.listCredentials();

// List active credentials only
const activeCredentials = await credentialService.listCredentials('active');

// Get credential details
const credential = await credentialService.getCredential(credentialId);

// List credential types
const types = await credentialService.listCredentialTypes();
```

### Presentations

```typescript
import { presentationService } from './services/presentationService';

// List presentations
const presentations = await presentationService.listPresentations();

// Create presentation
const presentation = await presentationService.createPresentation(
  [credentialId1, credentialId2],
  verifierOrgId
);

// Get presentation details
const presentation = await presentationService.getPresentation(presentationId);
```

## Mock Mode

Mock mode provides a complete simulation of the backend API without requiring a real server:

- ✅ Accepts any credentials for login/registration
- ✅ Generates realistic UUIDs and timestamps
- ✅ Maintains stateful data (created resources persist in memory)
- ✅ Simulates API delays (100-500ms)
- ✅ Includes sample credentials with different statuses
- ✅ Supports all filtering and query parameters

### Enabling Mock Mode

```env
EXPO_PUBLIC_USE_MOCK_API=true
```

### Mock Data

The mock service initializes with sample data:
- 2 sample credentials (1 active, 1 revoked)
- Auto-creates wallet and DID on registration
- Generates realistic mock JWTs

## Error Handling

All services include comprehensive error handling:

```typescript
try {
  const credentials = await credentialService.listCredentials();
} catch (error) {
  if (error.message.includes('Authentication expired')) {
    // Handle auth error
  } else if (error.message.includes('Network error')) {
    // Handle offline mode
  } else {
    // Handle other errors
  }
}
```

### Error Types

- **401 Unauthorized**: Authentication expired or invalid token
- **404 Not Found**: Resource doesn't exist
- **400 Bad Request**: Validation errors
- **-1 Network Error**: Connection failure (triggers offline fallback)

## Offline Support

The credential service includes offline fallback:

1. Attempts API call
2. On network error, returns cached data
3. Caches successful responses for future offline use

## Switching to Real Backend

To switch from mock to real backend:

1. Update `.env`:
```env
EXPO_PUBLIC_API_BASE_URL=https://your-backend.com/api
EXPO_PUBLIC_USE_MOCK_API=false
```

2. Restart the app

That's it! No code changes required.

## Type Safety

All types match the swagger schema exactly:

- UUID format for all IDs
- ISO 8601 format for timestamps
- Exact enum values (status: 'active' | 'revoked' | 'expired')
- Complete property coverage

## Testing

The implementation includes:
- Mock service for unit testing
- Type-safe interfaces for compile-time validation
- Error simulation for edge cases
- Offline mode testing support

## Files

- `types.ts` - All TypeScript type definitions
- `config.ts` - Configuration management
- `client.ts` - HTTP client with mock routing
- `mockService.ts` - Complete mock implementation
- `README.md` - This file

## Support

For issues or questions about the API integration, check:
1. Environment variables are set correctly
2. Mock mode is enabled for offline development
3. Backend URL is accessible (if using real backend)
4. Authentication token is valid
