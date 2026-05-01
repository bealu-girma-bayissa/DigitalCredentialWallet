# Mobile Wallet Documentation

Complete documentation for the Digital Credential Wallet mobile application.

## Table of Contents

### Module Documentation
- [Authentication Module](./modules/01-authentication.md) - Registration, login, and local authentication
- [Credentials Module](./modules/02-credentials.md) - Credential management and requests
- [Activity Module](./modules/03-activity.md) - Activity logging and request history
- [Settings Module](./modules/04-settings.md) - User settings and wallet management
- [Sync Module](./modules/05-sync.md) - Offline-first synchronization

### Flow Documentation
- [Registration Flow](./flows/01-registration-flow.md) - Complete registration process
- [Authentication Flow](./flows/02-authentication-flow.md) - Login and local auth
- [Credential Request Flow](./flows/03-credential-request-flow.md) - Requesting credentials
- [Offline-First Flow](./flows/04-offline-first-flow.md) - Offline operation

### API Documentation
- [Backend API Reference](./MOBILE_API_DOCUMENTATION.md) - Complete API documentation

## Quick Start

1. **Registration**: User registers with National ID + OTP
2. **PIN Setup**: User creates local PIN/biometric
3. **Authentication**: User logs in with PIN/biometric
4. **Credentials**: User can request and manage credentials
5. **Offline**: App works offline, syncs when online

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    Mobile App (React Native)             │
├─────────────────────────────────────────────────────────┤
│  Screens                                                 │
│  ├── Auth (Registration, Login, PIN Setup)              │
│  ├── Credentials (List, Request, Detail)                │
│  ├── Activity (Timeline, Request History)               │
│  └── Settings (Profile, Security, Wallet Info)          │
├─────────────────────────────────────────────────────────┤
│  Services                                                │
│  ├── Authentication (holderAuth, localAuth)             │
│  ├── Credentials (credentialApi, credentialService)     │
│  ├── Sync (offline-first synchronization)               │
│  ├── Storage (SecureStore, AsyncStorage)                │
│  └── Connectivity (network status)                      │
├─────────────────────────────────────────────────────────┤
│  Backend API (Django)                                    │
│  ├── /api/auth/holder/* (Registration, OTP)             │
│  ├── /api/holder/* (Credentials, Requests)              │
│  ├── /api/sync/ (Data synchronization)                  │
│  └── /api/token/* (Token refresh)                       │
└─────────────────────────────────────────────────────────┘
```

## Key Features

- **Offline-First**: App works without internet connection
- **Secure Storage**: Encrypted storage for sensitive data
- **Biometric Auth**: Fingerprint/Face ID support
- **Token Management**: Automatic token refresh
- **Activity Logging**: Complete audit trail
- **Request History**: Track credential requests

## Technology Stack

- **Frontend**: React Native, Expo
- **State Management**: React Context
- **Storage**: SecureStore (encrypted), AsyncStorage
- **Authentication**: JWT tokens, local PIN/biometric
- **Backend**: Django REST Framework
- **Cryptography**: Ed25519, SHA-256

## Development

See individual module documentation for detailed implementation guides.
