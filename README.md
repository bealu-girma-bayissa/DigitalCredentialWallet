Digital Credential Wallet System
Digital Wallet Version License

A comprehensive verifiable credentials platform for issuing, holding, presenting, and verifying W3C-aligned digital credentials.

Features • Architecture • Quick Start • Documentation • Contributing

🌟 Overview
The Digital Credential Wallet System is an enterprise-grade platform that enables organizations to issue, manage, and verify digital credentials securely. Built with modern web technologies, it provides a complete ecosystem for digital identity management.

🎯 Key Benefits
🔒 Secure: Cryptographically signed credentials with tamper-proof verification
🌐 Interoperable: W3C Verifiable Credentials standard compliance
📱 Multi-Platform: Web and mobile applications for all user types
🚀 Scalable: Enterprise-ready architecture with role-based access
🔍 Transparent: Complete audit trail and verification history
🏗️ Architecture
The system consists of four main components:

┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend Web  │    │  Mobile App     │    │   Backend API   │
│   (React.js)    │◄──►│ (React Native)  │◄──►│   (Django)      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                                        │
                                               ┌─────────────────┐
                                               │   Database      │
                                               │ (PostgreSQL)    │
                                               └─────────────────┘
📁 Project Structure
DigitalCredentialWallet/
├── 🖥️ backend2/           # Django REST API Backend
├── 🌐 frontend/           # React.js Web Application  
├── 📱 holderapp/          # React Native Mobile App
├── 🧪 test_integration/   # Integration Tests
├── 📄 README.md           # This file
└── 🚫 .gitignore          # Git ignore rules
🚀 Features
👥 Multi-Role Support
Role	Description	Capabilities
🛡️ Admin	System Administrator	User management, system configuration, audit logs
👤 Holder	Credential Owner	Store credentials, create presentations, manage wallet
🏢 Issuer	Credential Provider	Issue credentials, manage templates, revocation
🔍 Verifier	Credential Validator	Verify credentials, access history, bulk operations
🔄 Complete Credential Lifecycle
📝 Request - Holders request credentials from issuers
✅ Review - Issuers review and approve requests
🎫 Issue - Cryptographically signed credentials are created
💾 Store - Credentials are securely stored in holder's wallet
📤 Present - Holders share credentials with verifiers
🔍 Verify - Real-time verification with revocation checks
❌ Revoke - Issuers can revoke invalid credentials
🛡️ Security Features
🔐 JWT Authentication - Secure, stateless authentication
🔒 Role-Based Access Control - Granular permissions system
📝 Digital Signatures - Cryptographic credential integrity
📊 Audit Logging - Complete system activity tracking
🚫 Revocation Support - Real-time credential status checking
🛠️ Technology Stack
Backend
Framework: Django 4.2+ with Django REST Framework
Database: PostgreSQL (Production) / SQLite (Development)
Authentication: JWT with SimpleJWT
API Documentation: OpenAPI/Swagger
Frontend Web
Framework: React.js 18+
Styling: Tailwind CSS
State Management: Context API / Redux
HTTP Client: Axios
Mobile App
Framework: React Native
Navigation: React Navigation
State Management: Context API / Zustand
Platform: iOS & Android
DevOps
Containerization: Docker & Docker Compose
Web Server: Nginx (Production)
Application Server: Gunicorn
Version Control: Git
🚀 Quick Start
Prerequisites
Python 3.9+
Node.js 16+
PostgreSQL 12+ (for production)
Git
1. Clone the Repository
git clone https://github.com/bealu-16/DigitalCredentialWallet.git
cd DigitalCredentialWallet
2. Backend Setup
cd backend2

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Start development server
python manage.py runserver
The backend API will be available at http://localhost:8000

3. Frontend Web Setup
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
The web application will be available at http://localhost:3000

4. Mobile App Setup
cd holderapp

# Install dependencies
npm install

# For iOS (macOS only)
cd ios && pod install && cd ..
npx react-native run-ios

# For Android
npx react-native run-android
🐳 Docker Setup (Recommended)
# Build and start all services
docker-compose up -d

# Run migrations
docker-compose exec backend python manage.py migrate

# Create superuser
docker-compose exec backend python manage.py createsuperuser
Access the applications:

Backend API: http://localhost:8000
Frontend Web: http://localhost:3000
API Documentation: http://localhost:8000/swagger/
📚 API Documentation
Authentication Endpoints
POST /api/auth/login/          # User login
POST /api/auth/register/       # User registration
POST /api/auth/refresh/        # Token refresh
GET  /api/auth/me/             # Current user profile
Core Endpoints
# Credentials
GET    /api/credentials/           # List credentials
POST   /api/credentials/request/   # Request credential
POST   /api/credentials/issue/     # Issue credential
POST   /api/credentials/verify/    # Verify credential

# Organizations
GET    /api/organizations/         # List organizations
POST   /api/organizations/         # Create organization

# Users
GET    /api/users/                 # List users (admin)
POST   /api/users/                 # Create user (admin)
For complete API documentation, visit /swagger/ when running the backend.

🧪 Testing
Backend Tests
cd backend2
python manage.py test
Frontend Tests
cd frontend
npm test
Mobile App Tests
cd holderapp
npm test
🚀 Deployment
Production Environment Variables
Create a .env file in the backend directory:

DEBUG=False
SECRET_KEY=your-secret-key
DATABASE_URL=postgresql://user:password@localhost:5432/dbname
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
Docker Production Deployment
# Build production images
docker-compose -f docker-compose.prod.yml build

# Start production services
docker-compose -f docker-compose.prod.yml up -d

# Run migrations
docker-compose -f docker-compose.prod.yml exec backend python manage.py migrate

# Collect static files
docker-compose -f docker-compose.prod.yml exec backend python manage.py collectstatic --noinput
📖 Documentation
Backend API Documentation - Detailed backend setup and API reference
Frontend Documentation - Web application setup and development guide
Mobile App Documentation - React Native app setup and development
Integration Tests - Testing documentation and examples
🤝 Contributing
We welcome contributions! Please follow these steps:

Fork the repository
Create a feature branch (git checkout -b feature/amazing-feature)
Commit your changes (git commit -m 'Add amazing feature')
Push to the branch (git push origin feature/amazing-feature)
Open a Pull Request
Development Guidelines
Follow PEP 8 for Python code
Use ESLint and Prettier for JavaScript/TypeScript
Write tests for new features
Update documentation as needed
Ensure all tests pass before submitting PR
📄 License
This project is licensed under the MIT License - see the LICENSE file for details.

👥 Team
Developed by:

Yihune B. - Backend Development & Architecture
Bealu G. - Frontend Development & UI/UX
Yohannes G. - Mobile Development & Integration
🆘 Support
If you encounter any issues or have questions:

Check the Issues page
Create a new issue if your problem isn't already reported
Provide detailed information about your environment and the issue
🗺️ Roadmap
 Multi-language Support - Internationalization (i18n)
 Advanced Analytics - Credential usage analytics and reporting
 Blockchain Integration - Optional blockchain anchoring for credentials
 Advanced Cryptography - Zero-knowledge proof support
 API Rate Limiting - Enhanced security and performance
 Mobile Biometric Auth - Fingerprint and face recognition
 Offline Verification - Credential verification without internet
🌟 Acknowledgments
W3C Verifiable Credentials Working Group for the standards
Django Community for the excellent framework
React Community for the powerful frontend libraries
Open Source Contributors who make projects like this possible
⭐ Star this repository if you find it helpful!

Made with ❤️ in Addis Ababa, Ethiopia
