# Backend API Integration

This directory contains the production-ready integration of all 17 backend API endpoints from the swagger-holder.yaml specification. It is designed to work exclusively with the real backend.

## Architecture

The API integration follows a layered architecture:

1. **Configuration Layer** (`config.ts`) - Manages environment variables and API configuration
2. **Type Layer** (`types.ts`) - TypeScript interfaces matching swagger schemas exactly
3. **Client Layer** (`client.ts`) - Production HTTP client using native `fetch` with error handling and token management
4. **Service Layer** (parent directory) - Business logic services for each domain (Auth, Wallet, Credentials, etc.)

## Features

✅ **17 Production Endpoints**:
- 3 Authentication endpoints (register, login, logout)
- 3 Wallet management endpoints
- 2 DID management endpoints
- 3 Credential request endpoints
- 3 Credential endpoints
- 3 Presentation endpoints

✅ **State Management**: Complete authentication state persistently stored in SecureStore.
✅ **Performance**: Built-in caching for credentials to support offline browsing.
✅ **Reliability**: Comprehensive error handling for network failures, unauthorized access (401), and validation errors (400).
✅ **Security**: All requests include JWT Bearer tokens automatically retrieved from storage.

## Configuration

### Environment Variables

Configure your `.env` file in the project root:

```env
# Backend Base URL
EXPO_PUBLIC_API_BASE_URL=https://your-api-server.com/api
```

### Default Values

If no environment variable is provided, the client defaults to:
- **Android Emulator**: `http://10.0.2.2:8000/api`
- **Other Platforms (iOS/Web)**: `http://localhost:8000/api`

## Service Usage

### Authentication
Manage user login, registration, and sessions.
```typescript
import { authService } from '../services/authService';
```

### Credentials & Sharing
Handle fetching of credentials and generating presentations (QR codes/links).
```typescript
import { credentialService } from '../services/credentialService';
import { presentationService } from '../services/presentationService';
```

## Error Handling

The `ApiClient` throws `ApiError` which contains:
- `status`: HTTP status code
- `body`: Error detail from backend (validation messages, etc.)

Special handling is included for:
- **Offline Mode**: If the backend is unreachable, services automatically fallback to local cached data where available.
- **Session Expiry**: 401 errors are intercepted to trigger re-authentication flows.

## Type Safety

The integration is 100% type-safe. All interfaces in `types.ts` mirror the OpenAPI (Swagger) specification exactly, ensuring data consistency between the frontend and backend.
