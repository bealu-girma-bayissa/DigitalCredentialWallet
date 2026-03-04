# VC Wallet - Testing Guide

## Project Summary

This is a Digital Verifiable Credential (VC) Wallet mobile app built with React Native and Expo. The app allows users to manage their digital credentials securely.

## Current Status: DEMO MODE

The app is currently running in **demo/mock mode** with fake data for testing purposes. No real backend connection is required.

## Features Implemented

### ✅ Authentication
- Login screen with email/password
- Signup screen with user registration
- Secure session management
- Logout functionality

### ✅ Navigation
- 4 main tabs: Home, Credentials, Explore, Settings
- Protected routes (requires login)
- Smooth navigation flow

### ✅ Credentials Management
- View all credentials (5 demo credentials included)
- Request new credentials from organizations
- View detailed credential information
- Share credentials with selective disclosure
- Generate QR codes for verification

### ✅ Design
- Beautiful Aurora Slate theme
- Responsive layout
- Smooth animations
- Platform-specific optimizations (Android/iOS)

## How to Test

### 1. Start the App

```bash
cd vc-wallet
npm start
```

Then press:
- `a` for Android
- `i` for iOS
- `w` for Web

### 2. Login (Demo Mode)

The app will show the **Login screen** first.

**Option 1: Quick Login (Auto-create account)**
- Email: `demo@test.com` (or any email)
- Password: `password123` (or any password)
- Click "Login"
- Account will be created automatically

**Option 2: Sign Up First**
- Click "Sign Up" link
- Fill in:
  - Full Name: `John Doe`
  - Email: `john@example.com`
  - Password: `password123`
- Click "Create Account"
- You'll be redirected to Login
- Login with the same credentials

### 3. Explore Features

After login, you can:

#### Home Tab
- View wallet status
- See recent activity
- Quick actions to navigate

#### Credentials Tab
- **View 5 demo credentials:**
  1. Government ID
  2. Driver License
  3. Employment Proof
  4. University Degree
  5. Bank Account Verification

- **Request New Credential:**
  - Click "Request New Credential"
  - Select organization
  - Choose credential type

- **View Details:**
  - Click "View Details" on any credential
  - See full document information
  - View all credential data fields

- **Share Credential:**
  - Click "Share" on any credential
  - Select fields to disclose (selective disclosure)
  - Click "Generate QR Code"
  - QR code appears for scanning

#### Explore Tab
- Discover features (placeholder)

#### Settings Tab
- Toggle notifications
- Backup wallet (placeholder)
- **Logout** - Click to logout and return to login screen

### 4. Test Logout

1. Go to Settings tab
2. Click "Logout" button
3. Confirm logout
4. You'll be redirected to Login screen
5. Cannot access any tabs without logging in again

## Known Issues

### Metro Bundler Warning
You may see this warning when starting:
```
TypeError: fetch failed
```

**This is normal!** It's just Metro trying to check for Expo updates. The app will work fine.

### Storage Keys
The app uses SecureStore which requires alphanumeric keys. Email addresses are automatically sanitized (@ becomes _at_).

## Demo Data

### Mock Credentials (5 total)
All credentials belong to holder: `did:example:holder-001`

1. **Government ID**
   - Issuer: Government Authority
   - Status: ACTIVE
   - Data: Name, ID Number, Issue/Expiry dates

2. **Driver License**
   - Issuer: Government Authority
   - Status: ACTIVE
   - Data: Name, License Number, Class, Dates

3. **Employment Proof**
   - Issuer: Acme Inc
   - Status: ACTIVE
   - Data: Employee info, Position, Department

4. **University Degree**
   - Issuer: University
   - Status: ACTIVE
   - Data: Student name, Degree, Major, GPA

5. **Bank Account Verification**
   - Issuer: Bank
   - Status: ACTIVE
   - Data: Account holder, Account number, Type

### Organizations for Requests
- Health Authority (Health Insurance)
- Professional Board (Professional License)
- Tax Authority (Tax Certificate)

## Architecture

```
vc-wallet/
├── app/                    # Expo Router screens
│   ├── (tabs)/            # Tab navigation
│   ├── _layout.tsx        # Root layout with auth
│   ├── login.tsx          # Login screen
│   └── signup.tsx         # Signup screen
├── src/
│   ├── components/        # Reusable UI components
│   ├── constants/         # Design tokens
│   ├── contexts/          # Auth context
│   ├── screens/           # Screen implementations
│   └── services/          # Business logic
│       ├── authService.ts           # Authentication
│       ├── mockCredentialService.ts # Demo credentials
│       └── storageService.ts        # Secure storage
```

## Next Steps (Future)

When ready to connect to real backend:

1. Update `src/services/api/client.ts` with real API URL
2. Replace mock services with real API calls
3. Implement proper JWT authentication
4. Add real credential verification
5. Connect to blockchain/DID network

## Troubleshooting

### Can't Login
- Check console for detailed logs
- Try different email format
- Clear app data and try again
- Make sure password is at least 6 characters

### App Crashes
- Check Metro bundler is running
- Clear cache: `npm start -- --clear`
- Reinstall: `rm -rf node_modules && npm install`

### Storage Errors
- The app sanitizes keys automatically
- Check console for "Storage error" messages
- Try clearing app data

## Support

For issues or questions, check the console logs. All operations are logged with detailed information.

---

**Current Version:** 1.0.0 (Demo Mode)
**Last Updated:** 2026-03-04
