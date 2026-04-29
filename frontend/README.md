# 🎓 Digital Credential Wallet - Unified System

A modern, feature-based, modular platform for managing digital credentials across three portals: **Admin**, **Issuer**, and **Verifier**.

---

## ✨ Features

### 🔐 Admin Portal
- Organization approval workflows
- User management
- System-wide credential oversight
- Audit logging
- Reports and analytics

### 📜 Issuer Portal
- Credential issuance (single & bulk)
- Credential type management
- Template management
- Request fulfillment
- Activity tracking

### ✅ Verifier Portal
- QR code scanning
- Credential verification
- Bulk verification
- Verification history
- API access management

---

## 🏗️ Architecture

This project uses a **clean, feature-based architecture**:

```
src/
├── app/          # Bootstrap layer
├── core/         # Global system (auth, API, routing)
├── shared/       # UI components only
├── modules/      # Feature-based portals
│   ├── admin/
│   ├── issuer/
│   └── verifier/
└── integrations/ # External tools (QR, PDF, charts)
```

**Key Principles:**
- ✅ Feature-based organization
- ✅ Module independence
- ✅ No cross-module dependencies
- ✅ Safe shared UI components

📖 **See [ARCHITECTURE_GUIDE.md](./ARCHITECTURE_GUIDE.md) for details**

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd unified


npm install
```

### Development

```bash
# Start development server
npm run dev

# Open browser at http://localhost:5173
```

### Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

---

## 🛠️ Technology Stack

| Category | Technology |
|----------|-----------|
| **Frontend** | React 18.3, TypeScript 5.2, Vite 5.0 |
| **UI** | Tailwind CSS, shadcn/ui, Radix UI |
| **State** | TanStack Query, Zustand, Context API |
| **Forms** | React Hook Form, Zod |
| **Routing** | React Router 6.20 |
| **HTTP** | Axios 1.6 |

---

## 📁 Project Structure

### Core System
```
src/core/
├── api/          # HTTP client
├── auth/         # Authentication
├── routing/      # Route guards
├── permissions/  # Role management
├── utils/        # Utilities
└── types/        # Global types
```

### Modules (Feature-Based)
```
src/modules/[portal]/
├── features/     # Feature folders
│   └── [feature]/
│       ├── [Feature]Page.tsx
│       ├── [feature].api.ts
│       ├── [feature].hook.ts
│       ├── [feature].types.ts
│       └── index.ts
├── layout/       # Portal layout
├── routes.ts     # Portal routes
└── index.ts      # Public API
```

### Shared UI
```
src/shared/
├── ui/           # Base components
├── components/   # Composite components
├── layouts/      # Layout wrappers
└── utils/        # UI utilities
```

---

## 🔑 Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_URL=http://localhost:3000/api
VITE_ENV=development
```

---

## 📝 Development Guidelines

### Feature Development

1. **Create feature folder** in appropriate module
2. **Add files:**
   - `[Feature]Page.tsx` - UI component
   - `[feature].api.ts` - API calls
   - `[feature].hook.ts` - React hook
   - `[feature].types.ts` - TypeScript types
   - `index.ts` - Exports

3. **Follow patterns:**
   - Use `baseClient` from `@/core/api`
   - Use `useAuth` from `@/core/auth`
   - Import UI from `@/shared`
   - NO cross-module imports

### Import Rules

```typescript
// ✅ GOOD
import { useAuth } from '@/core/auth/useAuth'
import { Button } from '@/shared/ui/button'
import { useDashboard } from '@/modules/admin/features/dashboard'

// ❌ BAD
import { something } from '@/modules/issuer'  // in admin module
```

---

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

---

## 📦 Building

```bash
# Production build
npm run build

# Output: dist/
```

---

## 🚢 Deployment

### Static Hosting (Netlify, Vercel, etc.)

1. Build the project: `npm run build`
2. Deploy the `dist/` folder
3. Configure SPA routing (redirect all to `index.html`)

### Environment Variables

Set these in your hosting platform:
- `VITE_API_URL` - Backend API URL
- `VITE_ENV` - Environment (production)

---

## 📚 Documentation

- **[ARCHITECTURE_GUIDE.md](./ARCHITECTURE_GUIDE.md)** - Architecture details
- **[PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)** - Project overview
- **[src/modules/README.md](./src/modules/README.md)** - Module documentation

---

## 🤝 Contributing

1. Create a feature branch
2. Follow the feature-based structure
3. Write tests for new features
4. Submit a pull request

---

## 📄 License

[Your License Here]

---

## 👥 Team

Digital Credential Wallet Development Team

---

## 📞 Support

For issues or questions:
- Check documentation in `/docs`
- Review architecture guide
- Contact the development team

---

**Version:** 2.0.0  
**Last Updated:** April 16, 2026  
**Status:** ✅ Production Ready
