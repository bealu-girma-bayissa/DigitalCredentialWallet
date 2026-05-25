# Digital Wallet System

A Django-based digital wallet system with offline-first mobile support for verifiable credentials.

## Quick Links

- [System Overview](./SYSTEM_OVERVIEW.md) - Complete system architecture
- [Identity Module](./docs/IDENTITY_MODULE.md) - Authentication and user management
- [Mobile Integration](./docs/MOBILE_INTEGRATION.md) - Mobile app development guide
- [API Documentation](./MOBILE_API_DOCUMENTATION.md) - Complete API reference
- [Mobile Setup](./REACT_NATIVE_SETUP.md) - React Native setup guide
- [Troubleshooting](./TROUBLESHOOTING_400_ERRORS.md) - Common issues and solutions

## Features

### For Holders (Mobile App)
- ✅ Register with National ID + OTP (no email/password)
- ✅ 100% offline operation after registration
- ✅ Secure local storage
- ✅ Present credentials via QR code
- ✅ Background sync when online

### For Issuers/Verifiers (Web Dashboard)
- ✅ Issue verifiable credentials
- ✅ Verify credentials
- ✅ Manage organizations
- ✅ View audit logs

## Quick Start

### Backend Setup

```bash
# Clone repository
git clone <repository-url>
cd DigitalCredentialWallet

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Seed org types + default portal test users (README accounts)
python manage.py seed_org_types
python manage.py create_test_users

# Or create a custom superuser
python manage.py createsuperuser

# Run development server
python manage.py runserver
```

### Mobile App Setup

See [REACT_NATIVE_SETUP.md](./REACT_NATIVE_SETUP.md) for complete mobile app setup instructions.

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Mobile App (Holder)                  │
│  - Register once with National ID                       │
│  - Store everything locally                             │
│  - Work 100% offline                                    │
│  - Sync when online                                     │
└─────────────────────────────────────────────────────────┘
                          │
                          │ HTTPS/REST API
                          ↓
┌─────────────────────────────────────────────────────────┐
│                    Backend (Django)                     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│  │  Identity   │  │ Credentials │  │Verification │    │
│  │   Module    │  │   Module    │  │   Module    │    │
│  └─────────────┘  └─────────────┘  └─────────────┘    │
│                                                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│  │Organizations│  │    Audit    │  │  Database   │    │
│  │   Module    │  │   Module    │  │  (SQLite)   │    │
│  └─────────────┘  └─────────────┘  └─────────────┘    │
└─────────────────────────────────────────────────────────┘
```

## Module Documentation

### 1. Identity Module
Handles user authentication and identity management.

**Key Features:**
- National ID-based registration for holders
- Email/password login for issuers/verifiers/admins
- Wallet and DID management
- Offline-first sync

**Documentation:** [docs/IDENTITY_MODULE.md](./docs/IDENTITY_MODULE.md)

### 2. Credentials Module
Manages verifiable credentials issuance and storage.

**Key Features:**
- Issue credentials to holders
- Credential templates
- Revocation management
- Status tracking

**Location:** `credentials/`

### 3. Organizations Module
Manages issuer and verifier organizations.

**Key Features:**
- Organization registration
- Member management
- Role-based access control

**Location:** `organizations/`

### 4. Verification Module
Handles credential verification.

**Key Features:**
- Verify presented credentials
- Check credential status
- Verification history

**Location:** `verification/`

### 5. Audit Module
System audit logging.

**Key Features:**
- Log all system actions
- Tamper-proof audit trail
- Query and export logs

**Location:** `audit/`

## API Endpoints

### Holder Authentication
```
POST /api/auth/holder/request-otp/     - Request OTP
POST /api/auth/holder/register/        - Register holder
POST /api/auth/holder/check-status/    - Check registration status
POST /api/sync/                         - Sync offline data
POST /api/token/refresh/                - Refresh access token
```

### Wallets & DIDs
```
GET  /api/wallets/                      - List wallets
POST /api/wallets/create/               - Create wallet
GET  /api/wallets/<uuid>/               - Get wallet details
GET  /api/dids/                         - List DIDs
```

### Admin & Management
```
POST /api/auth/login/                   - Login (issuers/verifiers/admins)
GET  /api/users/profile/                - Get user profile
GET  /api/users/manage/                 - List users (admin only)
```

See [MOBILE_API_DOCUMENTATION.md](./MOBILE_API_DOCUMENTATION.md) for complete API reference.

## Technology Stack

### Backend
- **Framework:** Django 4.2
- **API:** Django REST Framework
- **Database:** SQLite (dev) / PostgreSQL (prod)
- **Authentication:** JWT (Simple JWT)
- **Documentation:** drf-spectacular

### Mobile (Recommended)
- **Framework:** React Native
- **Storage:** AsyncStorage + SecureStore
- **Networking:** Axios
- **Offline:** Offline-first architecture

## Security

- Private keys never leave the device
- Secure storage for sensitive data
- JWT tokens for API authentication
- Sync tokens for offline-first sync
- Device-based authentication
- Optional PIN/biometric protection

## Testing

### Test Holder Registration
```bash
# 1. Request OTP
curl -X POST http://localhost:8000/api/auth/holder/request-otp/ \
  -H "Content-Type: application/json" \
  -d '{"national_id":"587302914653"}'

# 2. Register (use OTP from response)
curl -X POST http://localhost:8000/api/auth/holder/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "national_id":"587302914653",
    "otp":"123456",
    "device_id":"test-device-123",
    "public_key":"bW9ja19wdWJsaWNfa2V5"
  }'
```

### Run Tests
```bash
python manage.py test
```

## Development

### Project Structure
```
DigitalCredentialWallet/
├── digital_wallet/          # Django project settings
│   ├── settings/
│   └── urls.py
├── identity/                # Identity module
│   ├── models.py
│   ├── views/
│   ├── services/
│   └── serializers/
├── credentials/             # Credentials module
├── organizations/           # Organizations module
├── verification/            # Verification module
├── audit/                   # Audit module
├── docs/                    # Module documentation
└── manage.py
```

### Code Style
- Follow PEP 8
- Keep files under 200 lines
- Use type hints
- Write docstrings
- Add comments for complex logic

## Deployment

### Production Checklist
- [ ] Change DEBUG = False
- [ ] Set SECRET_KEY from environment
- [ ] Use PostgreSQL database
- [ ] Configure ALLOWED_HOSTS
- [ ] Set up HTTPS
- [ ] Configure CORS
- [ ] Set up SMS gateway for OTP
- [ ] Remove otp_for_testing from responses
- [ ] Enable rate limiting
- [ ] Set up monitoring and logging
- [ ] Configure backup strategy

## Support

### Documentation
- [System Overview](./SYSTEM_OVERVIEW.md)
- [Identity Module](./docs/IDENTITY_MODULE.md)
- [Mobile Integration](./docs/MOBILE_INTEGRATION.md)
- [API Reference](./MOBILE_API_DOCUMENTATION.md)
- [Troubleshooting](./TROUBLESHOOTING_400_ERRORS.md)

### Common Issues
See [TROUBLESHOOTING_400_ERRORS.md](./TROUBLESHOOTING_400_ERRORS.md) for solutions to common problems.

## License

[Your License Here]

## Contributors

[Your Team Here]
