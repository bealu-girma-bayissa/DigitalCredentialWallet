# VC Wallet - Project Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Project Structure](#project-structure)
4. [Architecture](#architecture)
5. [Key Features](#key-features)
6. [Authentication Flow](#authentication-flow)
7. [Data Management](#data-management)
8. [Screen Components](#screen-components)
9. [Services Layer](#services-layer)
10. [Design System](#design-system)
11. [Getting Started](#getting-started)

---

## Project Overview

**VC Wallet** is a Digital Verifiable Credential Wallet mobile application built with React Native and Expo. It allows users to:
- Store and manage verifiable credentials
- Request new credentials from organizations
- Share credentials with selective disclosure
- Generate QR codes for credential verification
- Manage their digital identity securely

---

## Technology Stack

### Core Technologies
- **React Native** - Cross-platform mobile framework
- **Expo** - Development platform and tooling
- **TypeScript** - Type-safe JavaScript
- **Expo Router** - File-based navigation system

### Key Libraries
- **expo-secure-store** - Secure credential storage
- **expo-router** - Navigation and routing
- **@expo/vector-icons** - Icon library (Ionicons)
- **react-native-reanimated** - Animations

### Design System
- **Aurora Slate** - Custom design system with:
  - Color palette (primary, success, warning, danger)
  - Typography system
  - Spacing and layout constants
  - Shadow and radius utilities

---

## Project Structure

```
vc-wallet/
├── app/                          # Expo Router pages
│   ├── (tabs)/                   # Tab navigation group
│   │   ├── _layout.tsx          # Tab bar configuration
│   │   ├── index.tsx            # Home tab
│   │   ├── credentials.tsx      # Credentials tab
│   │   ├── explore.tsx          # Explore tab
│   │   └── settings.tsx         # Settings tab
│   ├── _layout.tsx              # Root layout with auth
│   ├── login.tsx                # Login screen
│   └── signup.tsx               # Signup screen
│
├── src/
│   ├── components/              # Reusable UI components
│   │   ├── common/              # Common components
│   │   │   ├── Badge.tsx        # Status badges
│   │   │   ├── Button.tsx       # Custom buttons
│   │   │   ├── Card.tsx         # Card containers
│   │   │   ├── FadeInSection.tsx # Animation wrapper
│   │   │   └── ScreenBackground.tsx
│   │   ├── credentials/         # Credential-specific
│   │   │   └── CredentialCard.tsx
│   │   └── home/                # Home screen components
│   │       ├── ActivityItem.tsx
│   │       └── QuickActionCard.tsx
│   │
│   ├── contexts/                # React Context providers
│   │   └── AuthContext.tsx      # Authentication state
│   │
│   ├── screens/                 # Screen implementations
│   │   ├── HomeScreen.tsx       # Dashboard/home
│   │   ├── CredentialsScreen.tsx # Credential management
│   │   ├── ExploreScreen.tsx    # Explore features
│   │   ├── SettingsScreen.tsx   # App settings
│   │   ├── LoginScreen.tsx      # User login
│   │   └── SignupScreen.tsx     # User registration
│   │
│   ├── services/                # Business logic layer
│   │   ├── api/                 # API integration
│   │   │   ├── client.ts        # HTTP client
│   │   │   └── walletApi.ts     # API endpoints
│   │   ├── authService.ts       # Authentication logic
│   │   ├── storageService.ts    # Secure storage
│   │   ├── mockCredentialService.ts # Demo data
│   │   └── mockDatabase.ts      # Mock DB
│   │
│   ├── constants/               # Design tokens
│   │   ├── colors.ts            # Color palette
│   │   ├── design.ts            # Main theme
│   │   ├── icons.ts             # Icon mappings
│   │   ├── spacing.ts           # Layout spacing
│   │   └── typography.ts        # Font system
│   │
│   └── types/                   # TypeScript types
│       ├── credential.ts        # Credential types
│       └── navigation.ts        # Navigation types
│
├── assets/                      # Static assets
│   ├── images/                  # App icons, logos
│   └── fonts/                   # Custom fonts
│
├── api/                         # API specifications
│   └── system.yaml              # OpenAPI spec
│
└── documentation files
    ├── README.md                # Quick start guide
    ├── TESTING_GUIDE.md         # Testing instructions
    ├── DEMO_CREDENTIALS.md      # Demo data info
    └── PROJECT_DOCUMENTATION.md # This file
```

---

## Architecture

### Layered Architecture

```
┌─────────────────────────────────────┐
│         Presentation Layer          │
│  (Screens, Components, Navigation)  │
└─────────────────────────────────────┘
                 ↓
┌─────────────────────────────────────┐
│         State Management            │
│     (Context API, React Hooks)      │
└─────────────────────────────────────┘
                 ↓
┌─────────────────────────────────────┐
│         Services Layer              │
│  (Auth, Storage, API, Mock Data)    │
└─────────────────────────────────────┘
                 ↓
┌─────────────────────────────────────┐
│         Data Layer                  │
│  (SecureStore, LocalStorage, API)   │
└─────────────────────────────────────┘
```

### Key Architectural Patterns

1. **Component-Based Architecture**
   - Reusable UI components
   - Separation of concerns
   - Props-based communication

2. **Service Layer Pattern**
   - Business logic isolated from UI
   - Centralized data access
   - Easy to test and maintain

3. **Context API for State**
   - Global authentication state
   - Avoid prop drilling
   - Clean state management

4. **File-Based Routing**
   - Expo Router for navigation
   - Type-safe routing
   - Automatic deep linking

---

## Key Features

### 1. Authentication System
- **Login**: Email/password authentication
- **Signup**: New user registration
- **Auto-create**: Demo mode creates users automatically
- **Secure Storage**: Credentials stored securely
- **Session Management**: Token-based authentication

### 2. Credential Management
- **View Credentials**: List all stored credentials
- **Filter Options**: All, Valid, Invalid, My Requests
- **Credential Details**: Full credential information
- **Status Tracking**: Active/Revoked status

### 3. Request Credentials
- **Organization Selection**: Choose from 6 organizations
  - Government Authority
  - Health Authority
  - University
  - Financial Institution
  - Employer/Company
  - Professional Board
- **Credential Types**: Dynamic types per organization
- **Additional Notes**: Optional request notes
- **Request Tracking**: View pending requests

### 4. Share Credentials
- **Selective Disclosure**: Choose which fields to share
- **QR Code Generation**: Generate shareable QR codes
- **Verification**: Verifiers can scan QR codes

### 5. Settings & Security
- **Notifications**: Toggle push notifications
- **Backup**: Wallet backup functionality
- **Logout**: Secure logout with confirmation

---

## Authentication Flow

### Initial App Load
```
App Start
    ↓
Load Auth State from Storage
    ↓
Is Authenticated? ──No──→ Show Login Screen
    ↓ Yes
Show Home Screen (Tabs)
```

### Login Process
```
User enters email/password
    ↓
AuthService.login()
    ↓
Check if user exists
    ↓ No
Auto-create user (Demo mode)
    ↓
Store user data + token
    ↓
Update AuthContext state
    ↓
Navigate to Home (automatic)
```

### Logout Process
```
User clicks Logout
    ↓
Show confirmation dialog
    ↓ Confirmed
AuthService.logout()
    ↓
Clear storage (token + user)
    ↓
Update AuthContext state
    ↓
Navigate to Login (automatic)
```

### Protected Routes
- Root layout (`_layout.tsx`) monitors auth state
- Unauthenticated users → redirected to `/login`
- Authenticated users → redirected to `/(tabs)`
- Automatic navigation on state change

---

## Data Management

### Storage Strategy

#### Secure Storage (Mobile)
- Uses `expo-secure-store`
- Encrypted storage
- Keychain integration (iOS)
- Keystore integration (Android)

#### Local Storage (Web)
- Browser localStorage
- JSON serialization
- Same API as SecureStore

### Storage Keys
All keys are sanitized to meet SecureStore requirements:
- `@` → `_at_`
- Special characters → `_`
- Example: `user@email.com` → `user_at_email.com`

### Stored Data

1. **Authentication**
   - `auth_state`: User object
   - `auth_token`: Session token

2. **User Data**
   - `user_{email}`: User profile
   - Includes: id, fullName, email, walletDid, dob

3. **Credentials** (Future)
   - Currently using mock data
   - Will store encrypted credentials

---

## Screen Components

### 1. LoginScreen (`src/screens/LoginScreen.tsx`)
**Purpose**: User authentication

**Features**:
- Email input with mail icon
- Password input with show/hide toggle
- "Forgot Password" link
- "Sign Up" navigation
- Auto-create user in demo mode

**State**:
- `email`: string
- `password`: string
- `showPassword`: boolean
- `isLoading`: boolean

### 2. SignupScreen (`src/screens/SignupScreen.tsx`)
**Purpose**: New user registration

**Features**:
- Full name input
- Email input
- Password input with toggle
- Redirects to login after signup

**Flow**:
1. User fills form
2. Creates account
3. Shows success message
4. Redirects to login
5. User logs in with credentials

### 3. HomeScreen (`src/screens/HomeScreen.tsx`)
**Purpose**: Dashboard and quick actions

**Features**:
- Welcome message with user name
- Quick action cards:
  - Request Credential
  - Share Credential
  - View All Credentials
- Recent activity feed
- Credential statistics

**Components Used**:
- `QuickActionCard`: Action buttons
- `ActivityItem`: Activity list items
- `FadeInSection`: Animations

### 4. CredentialsScreen (`src/screens/CredentialsScreen.tsx`)
**Purpose**: Credential management hub

**Features**:
- Filter tabs (All, Valid, Invalid, My Requests)
- Request new credential button
- Credential cards with actions
- View details modal
- Share with selective disclosure
- QR code generation

**Modals**:
1. **Detail Modal**: Full credential information
2. **Request Modal**: Organization and type selection
3. **Share Modal**: Field selection checkboxes
4. **QR Modal**: Generated QR code display

**State Management**:
- `credentials`: Credential[]
- `pendingRequests`: Request[]
- `activeFilter`: 'all' | 'active' | 'revoked' | 'requests'
- `selectedCredential`: Credential | null
- Modal visibility states

### 5. ExploreScreen (`src/screens/ExploreScreen.tsx`)
**Purpose**: Discover features and organizations

**Features**:
- Feature cards
- Organization directory
- Educational content

### 6. SettingsScreen (`src/screens/SettingsScreen.tsx`)
**Purpose**: App configuration

**Features**:
- Push notification toggle
- Backup wallet button
- Logout button with confirmation

**Logout Flow**:
1. User clicks Logout
2. Confirmation dialog
3. Calls `logout()` from AuthContext
4. Clears storage
5. Auto-redirects to login

---

## Services Layer

### 1. AuthService (`src/services/authService.ts`)

**Responsibilities**:
- User authentication
- Session management
- User registration
- Token handling

**Key Methods**:

```typescript
// Get current auth state
getAuthState(): Promise<AuthState>

// Login user (auto-creates if not exists)
login(email: string, password: string): Promise<User>

// Register new user
signup(fullName: string, email: string, password: string): Promise<User>

// Logout and clear session
logout(): Promise<void>

// Get current token
getToken(): Promise<string | null>

// Get current user
getUser(): Promise<User | null>
```

**Demo Mode**:
- Any email/password works
- Auto-creates user if doesn't exist
- Generates DID automatically
- No real backend validation

### 2. StorageService (`src/services/storageService.ts`)

**Responsibilities**:
- Secure data persistence
- Cross-platform storage
- Key sanitization

**Key Methods**:

```typescript
// Store data securely
storeData<T>(key: string, data: T): Promise<void>

// Retrieve stored data
retrieveData<T>(key: string): Promise<T | null>

// Delete specific data
deleteData(key: string): Promise<void>

// Clear all data (web only)
clearAll(): Promise<void>
```

**Platform Handling**:
- Web: localStorage
- Mobile: SecureStore (encrypted)

### 3. MockCredentialService (`src/services/mockCredentialService.ts`)

**Responsibilities**:
- Demo credential data
- Credential operations
- Request management
- QR code generation

**Demo Credentials** (5 total):
1. National ID Card
2. University Degree
3. Health Insurance Card
4. Driver's License
5. Professional Certificate

**Key Methods**:

```typescript
// Get user's credentials
getHolderCredentials(holderDid: string): Promise<Credential[]>

// Request new credential
requestCredential(request: CredentialRequest): Promise<void>

// Get pending requests
getPendingRequests(holderDid: string): Promise<Request[]>

// Share credential (generate QR)
shareCredential(credentialId: string): Promise<ShareData>

// Verify credential
verifyCredential(credentialId: string): Promise<VerificationResult>
```

### 4. API Client (`src/services/api/client.ts`)

**Responsibilities**:
- HTTP communication
- Request/response handling
- Error management

**Configuration**:
- Base URL: `http://localhost:8000/api`
- Timeout: 10 seconds
- JSON content type

**Methods**:
- `get<T>(endpoint: string): Promise<T>`
- `post<T>(endpoint: string, data: any): Promise<T>`
- `put<T>(endpoint: string, data: any): Promise<T>`
- `delete<T>(endpoint: string): Promise<T>`

**Note**: Currently not used (mock data mode)

---

## Design System

### Color Palette

```typescript
// Primary Colors
primary: '#2563EB'      // Blue
primarySoft: '#DBEAFE'  // Light blue

// Status Colors
success: '#10B981'      // Green
warning: '#F59E0B'      // Orange
danger: '#EF4444'       // Red

// Neutral Colors
background: '#F8FAFC'   // Off-white
surface: '#FFFFFF'      // White
text: '#0F172A'         // Dark blue
textMuted: '#64748B'    // Gray
textSubtle: '#94A3B8'   // Light gray
border: '#E2E8F0'       // Border gray
```

### Typography

```typescript
// Font Families
familyHeading: 'System'
familyBody: 'System'

// Font Sizes
hero: 32px
title: 24px
heading: 20px
bodyLg: 18px
body: 16px
caption: 14px
small: 12px

// Font Weights
regular: '400'
medium: '500'
semibold: '600'
bold: '700'
```

### Spacing

```typescript
xs: 4px
sm: 8px
md: 12px
lg: 16px
xl: 24px
xxl: 32px

// Screen Padding
screenH: 20px    // Horizontal
screenTop: 60px  // Top padding
```

### Border Radius

```typescript
sm: 8px
md: 12px
lg: 16px
xl: 20px
pill: 999px      // Fully rounded
```

### Shadows

```typescript
// Soft Shadow
soft: {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.05,
  shadowRadius: 8,
  elevation: 2
}

// Strong Shadow
strong: {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.1,
  shadowRadius: 12,
  elevation: 4
}
```

---

## Getting Started

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager
- Expo CLI (installed automatically)
- For mobile: Expo Go app on your phone

### Installation

1. **Navigate to project**:
   ```bash
   cd vc-wallet
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start development server**:
   ```bash
   npx expo start
   ```

4. **Run the app**:
   - Press `w` for web browser
   - Press `a` for Android emulator
   - Press `i` for iOS simulator
   - Scan QR code with Expo Go app

### Demo Login

**Any email/password works!**

Example:
- Email: `test@example.com`
- Password: `password123`

The app will auto-create the user in demo mode.

### Testing Features

1. **Login**: Use any email/password
2. **View Credentials**: Go to Credentials tab
3. **Filter**: Try All, Valid, Invalid, My Requests
4. **Request**: Click "Request New Credential"
5. **View Details**: Click "View Details" on any credential
6. **Share**: Click "Share" and select fields
7. **Logout**: Go to Settings → Logout

---

## Future Enhancements

### Backend Integration
- Connect to real API at `http://localhost:8000/api`
- Replace mock data with API calls
- Implement real authentication
- Store credentials on server

### Security Enhancements
- Biometric authentication
- PIN code protection
- Encrypted credential storage
- Secure key management

### Features
- Credential backup/restore
- Multi-language support
- Dark mode
- Offline mode
- Push notifications
- Credential expiry alerts

### DID Integration
- Real DID generation
- DID resolution
- Verifiable presentations
- Zero-knowledge proofs

---

## Troubleshooting

### App bypasses login
**Solution**: Clear storage
- Web: Open browser console → `localStorage.clear()`
- Mobile: Logout once to clear storage

### Logout doesn't work
**Solution**: Check console logs
- Should see "Logout successful"
- Navigation happens automatically
- If stuck, restart app

### Credentials not loading
**Solution**: Check mock service
- Mock data is hardcoded
- Should show 5 demo credentials
- Check console for errors

### Build errors
**Solution**: Clear cache
```bash
npx expo start -c
```

---

## Support & Contact

For issues or questions:
1. Check console logs for errors
2. Review this documentation
3. Check TESTING_GUIDE.md
4. Review code comments

---

**Last Updated**: March 2026
**Version**: 1.0.0
**Author**: VC Wallet Team
