# Digital Credential Wallet - Mobile App

A secure, offline-first mobile wallet for managing digital credentials using Self-Sovereign Identity (SSI) principles.

## Features

- ✅ **Offline-First**: Works without internet connection
- 🔐 **Secure Authentication**: PIN/Biometric + JWT tokens
- 📱 **Native Experience**: React Native with Expo
- 🎫 **Credential Management**: Request, store, and share credentials
- 📊 **Activity Tracking**: Complete audit trail
- 🔄 **Auto-Sync**: Background synchronization when online
- 🔑 **Self-Sovereign Identity**: User controls their data

## Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Expo CLI
- Android Studio or Xcode (for emulators)

### Installation

```bash
# Install dependencies
npm install

# Start development server
npx expo start

# Run on Android
npx expo run:android

# Run on iOS
npx expo run:ios
```

### Environment Setup

Create `.env` file:
```env
EXPO_PUBLIC_API_BASE_URL=https://your-backend-url:8000/api
```

## Documentation

### Module Documentation
- [Authentication Module](./docs/modules/01-authentication.md) - Registration, login, local auth
- [Credentials Module](./docs/modules/02-credentials.md) - Credential management
- [Activity Module](./docs/modules/03-activity.md) - Activity logging
- [Settings Module](./docs/modules/04-settings.md) - User settings
- [Sync Module](./docs/modules/05-sync.md) - Offline-first sync

### Flow Documentation
- [Registration Flow](./docs/flows/01-registration-flow.md)
- [Authentication Flow](./docs/flows/02-authentication-flow.md)
- [Credential Request Flow](./docs/flows/03-credential-request-flow.md)
- [Offline-First Flow](./docs/flows/04-offline-first-flow.md)

### API Documentation
- [Backend API Reference](./docs/MOBILE_API_DOCUMENTATION.md)

## Architecture

```
src/
├── screens/           # UI screens
│   ├── Auth/         # Authentication screens
│   ├── Credentials/  # Credential screens
│   ├── Activity/     # Activity screens
│   └── Settings/     # Settings screens
├── services/         # Business logic
│   ├── auth/        # Authentication services
│   ├── credentials/ # Credential services
│   ├── activity/    # Activity logging
│   ├── sync/        # Synchronization
│   └── storage/     # Storage utilities
├── contexts/        # React contexts
├── components/      # Reusable components
├── constants/       # App constants
└── types/          # TypeScript types
```

## Key Technologies

- **Frontend**: React Native, Expo
- **State Management**: React Context API
- **Storage**: 
  - SecureStore (encrypted) - tokens, keys, PIN
  - AsyncStorage - user data, credentials
- **Authentication**: JWT tokens, local PIN/biometric
- **Cryptography**: Ed25519, SHA-256
- **Backend**: Django REST Framework

## User Flow

### 1. Registration (One-Time)
```
Enter National ID → Request OTP → Enter OTP → 
Generate Device Keys → Register with Backend → 
Setup PIN/Biometric → Complete
```

### 2. Authentication
```
App Launch → Check Registration → 
Enter PIN/Biometric → Verify Locally → 
Refresh Token (background) → Home Screen
```

### 3. Request Credential
```
Browse Catalog → Select Organization Type → 
Select Organization → Select Credential Type → 
Submit Request → Track Status
```

### 4. Offline Operation
```
Work Offline → Queue Actions → 
Go Online → Auto-Sync → Update Data
```

## Security Features

1. **Encrypted Storage**: Sensitive data in SecureStore
2. **PIN Hashing**: SHA-256 with salt
3. **Biometric Auth**: System-level biometric
4. **Token Rotation**: Automatic token refresh
5. **Account Locking**: 5 failed attempts = 5 min lock
6. **Device Keys**: Ed25519 keypair per device

## Development

### Project Structure
```
├── app/              # Expo Router pages
├── src/              # Source code
├── docs/             # Documentation
├── assets/           # Images, fonts
└── .expo/            # Expo configuration
```

### Key Commands
```bash
# Development
npm start              # Start Expo dev server
npm run android        # Run on Android
npm run ios            # Run on iOS

# Testing
npm test               # Run tests
npm run lint           # Lint code

# Build
npm run build:android  # Build Android APK
npm run build:ios      # Build iOS IPA
```

### Code Style
- TypeScript for type safety
- ESLint for code quality
- Prettier for formatting
- Functional components with hooks

## Testing

### Test Credentials
```
National ID: 123456789012
OTP: 123456 (development only)
PIN: 123456
```

### Test Flow
1. Register with test National ID
2. Setup PIN
3. Login with PIN
4. Request test credential
5. View credentials
6. Check activity log

## Troubleshooting

### Common Issues

**Token Not Found**
- Check if registered: Settings → Wallet Information
- Try refreshing: Logout and login again

**Biometric Not Working**
- Check device settings
- Re-enable in Settings → Security

**Offline Sync Failed**
- Check internet connection
- Check backend status
- Try manual sync

### Debug Mode
Enable debug logs:
```typescript
// In app.json
{
  "expo": {
    "extra": {
      "debug": true
    }
  }
}
```

## Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Write tests
5. Submit pull request

## License

[Your License Here]

## Support

For issues and questions:
- Documentation: `./docs/`
- Issues: GitHub Issues
- Email: [your-email]

## Changelog

### v1.0.0 (Current)
- ✅ Registration with National ID + OTP
- ✅ Local PIN/Biometric authentication
- ✅ Credential request and management
- ✅ Activity logging
- ✅ Offline-first operation
- ✅ Automatic token refresh
- ✅ Wallet deletion
- ✅ Forgot PIN recovery
