# 🏗️ Digital Credential Wallet - Architecture Guide

## 📋 Overview

This is a **feature-based, modular architecture** for the Digital Credential Wallet system. The codebase is organized to ensure:

- ✅ **Complete module independence**
- ✅ **Safe shared code (UI only)**
- ✅ **Protected core system**
- ✅ **Feature-based organization**
- ✅ **No cross-module dependencies**

---

## 📁 Project Structure

```
src/
├── app/                          # 🚀 Bootstrap (no business logic)
│   ├── App.tsx                   # Main app with routing
│   └── providers/                # Global providers
│       ├── AuthProvider.tsx      # Auth context wrapper
│       ├── QueryProvider.tsx     # React Query setup
│       └── ThemeProvider.tsx     # Theme management
│
├── core/                         # 🔐 Global system (stable)
│   ├── api/
│   │   ├── baseClient.ts         # Axios instance with interceptors
│   │   └── request.ts            # Generic request wrapper
│   │
│   ├── auth/
│   │   ├── authStore.ts          # localStorage operations
│   │   ├── authService.ts        # Auth API calls
│   │   └── useAuth.ts            # Auth hook
│   │
│   ├── routing/
│   │   └── ProtectedRoute.tsx    # Route guard
│   │
│   ├── permissions/
│   │   └── roles.ts              # Role definitions
│   │
│   ├── utils/
│   │   ├── storage.ts            # Safe localStorage wrapper
│   │   └── helpers.ts            # Common utilities
│   │
│   └── types/
│       └── global.types.ts       # Global type definitions
│
├── shared/                       # ♻️ UI ONLY (no business logic)
│   ├── ui/                       # shadcn/ui components
│   ├── components/               # Reusable UI components
│   │   ├── Table/
│   │   ├── Loader.tsx
│   │   └── EmptyState.tsx
│   ├── layouts/
│   │   └── BaseLayout.tsx
│   └── utils/
│       └── cn.ts                 # Class name utility
│
├── modules/                      # 🧩 ISOLATED PORTALS
│   │
│   ├── admin/                    # Admin Portal
│   │   ├── features/             # 🔥 Feature-based
│   │   │   ├── dashboard/
│   │   │   │   ├── DashboardPage.tsx
│   │   │   │   ├── dashboard.api.ts
│   │   │   │   ├── dashboard.hook.ts
│   │   │   │   ├── dashboard.types.ts
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── organizations/
│   │   │   ├── users/
│   │   │   └── reports/
│   │   │
│   │   ├── layout/
│   │   │   └── AdminLayout.tsx
│   │   │
│   │   ├── routes.ts
│   │   └── index.ts
│   │
│   ├── issuer/                   # Issuer Portal
│   │   ├── features/
│   │   │   ├── issue/
│   │   │   ├── credentials/
│   │   │   ├── credential-types/
│   │   │   ├── templates/
│   │   │   ├── requests/
│   │   │   ├── dashboard/
│   │   │   └── reports/
│   │   │
│   │   ├── layout/
│   │   │   └── IssuerLayout.tsx
│   │   │
│   │   ├── routes.ts
│   │   └── index.ts
│   │
│   └── verifier/                 # Verifier Portal
│       ├── features/
│       │   ├── verify/
│       │   ├── history/
│       │   ├── bulk/
│       │   ├── api-access/
│       │   └── dashboard/
│       │
│       ├── layout/
│       │   └── VerifierLayout.tsx
│       │
│       ├── routes.ts
│       └── index.ts
│
├── integrations/                 # 🔌 External tools (isolated)
│   ├── qr/
│   │   └── scanner.ts
│   ├── pdf/
│   │   └── generator.ts
│   └── charts/
│       └── chartUtils.ts
│
└── main.tsx                      # Entry point
```

---

## 🔥 Key Principles

### 1. Feature-Based Organization

**Before (scattered):**
```
pages/organizations/
hooks/useOrganizations.ts
services/organizationsService.ts
types/organization.types.ts
```

**After (grouped by feature):**
```
features/organizations/
  ├── OrganizationsPage.tsx
  ├── organizations.api.ts
  ├── organizations.hook.ts
  └── organizations.types.ts
```

**Benefits:**
- Everything related is in ONE place
- Easy to find and modify
- Can delete entire feature if needed

### 2. Core is Protected

**What's in core:**
- Auth system
- API client
- Permissions
- Global utilities

**Why it matters:**
- Can't accidentally break system logic
- Changes are intentional
- Stable foundation

### 3. Shared is Safe

**Only UI components:**
- Button, Table, Form, Modal
- NO API calls
- NO state management
- NO business logic

**Why it matters:**
- Safe to update UI anytime
- No risk of breaking logic

### 4. No Cross-Module Imports

```typescript
// ❌ NEVER
import { something } from '@/modules/issuer'  // in admin

// ✅ ALWAYS
import { Button } from '@/shared/ui/button'
import { useAuth } from '@/core/auth/useAuth'
```

**Why it matters:**
- Guarantees module independence
- Can upgrade modules safely

---

## 🛠️ Technology Stack

### Frontend
- **React 18.3.1** - UI library
- **TypeScript 5.2.2** - Type safety
- **Vite 5.0.8** - Build tool

### UI Framework
- **Tailwind CSS 3.3.6** - Styling
- **shadcn/ui** - Component library
- **Radix UI** - Accessible primitives
- **Lucide React** - Icons

### State Management
- **TanStack Query 5.28.0** - Server state
- **Zustand 4.4.1** - Client state
- **Context API** - Auth & theme

### Additional
- **React Router 6.20.0** - Routing
- **Axios 1.6.2** - HTTP client
- **React Hook Form 7.72.1** - Forms
- **Zod 4.3.6** - Validation
- **Sonner 1.3.1** - Toasts

---

## 📊 Module Structure

### Admin Module
**Purpose:** Platform governance and system oversight

**Features:**
- Dashboard - Platform metrics
- Organizations - Org management
- Users - User administration
- Reports - Analytics

### Issuer Module
**Purpose:** Credential creation and issuance

**Features:**
- Issue - Credential issuance
- Credentials - Manage issued credentials
- Credential Types - Define schemas
- Templates - Template management
- Requests - Request fulfillment
- Dashboard - Issuer metrics
- Reports - Issuance analytics

### Verifier Module
**Purpose:** Credential verification

**Features:**
- Verify - QR scanning & verification
- History - Verification history
- Bulk - Bulk verification
- API Access - API key management
- Dashboard - Verification metrics

---

## 🚀 Getting Started

### Installation
```bash
npm install
```

### Development
```bash
npm run dev
```

### Build
```bash
npm run build
```

### Preview
```bash
npm run preview
```

---

## 📝 Development Guidelines

### ❌ Don't Do This

1. **Shared business logic in shared**
   ```typescript
   // ❌ BAD
   shared/hooks/useOrganizations.ts  // Business logic
   ```

2. **API calls in UI components**
   ```typescript
   // ❌ BAD
   function OrganizationTable() {
     const data = await fetch('/api/orgs')
   }
   ```

3. **Cross-module imports**
   ```typescript
   // ❌ BAD
   import { issuerService } from '@/modules/issuer'  // in admin
   ```

4. **Huge files (300+ lines)**

### ✅ Always Do This

1. **Split by feature**
   ```
   features/organizations/
     ├── Page
     ├── Components
     ├── Hook
     ├── API
     └── Types
   ```

2. **Keep modules isolated**
   ```typescript
   // ✅ GOOD
   import { Button } from '@/shared/ui/button'
   import { useAuth } from '@/core/auth/useAuth'
   ```

3. **Use core for global logic**
   ```typescript
   // ✅ GOOD
   core/auth/authService.ts  // Global auth
   ```

4. **Use shared only for UI**
   ```typescript
   // ✅ GOOD
   shared/components/Table/DataTable.tsx  // Pure UI
   ```

---

## 🎯 Import Patterns

### Path Aliases

```typescript
// Core
import { useAuth } from '@/core/auth/useAuth'
import { baseClient } from '@/core/api/baseClient'

// Shared
import { Button } from '@/shared/ui/button'
import { DataTable } from '@/shared/components/Table/DataTable'

// Module features
import { useDashboard } from '@/modules/admin/features/dashboard'
import { useCredentials } from '@/modules/issuer/features/credentials'
import { useVerification } from '@/modules/verifier/features/verify'

// Integrations
import { createQrScanner } from '@/integrations/qr/scanner'
```

---

## 📈 Benefits

| Action | Impact |
|--------|--------|
| Fix admin bug | ONLY admin changes |
| Upgrade issuer UI | NO effect on verifier |
| Change API | Handled in core |
| Add new portal | Plug-and-play |

---

## 🎓 Key Takeaways

1. **Feature-Based** = Everything related in ONE place
2. **Core** = Stable, protected system logic
3. **Shared** = UI only, safe to change
4. **Modules** = Completely independent
5. **No Cross-Imports** = Guaranteed independence

---

## 📞 Support

For questions or issues, refer to:
- **README.md** - Project overview
- **PROJECT_SUMMARY.md** - Detailed summary
- This guide - Architecture details

---

**Last Updated:** April 16, 2026  
**Version:** 2.0.0  
**Status:** ✅ Production Ready
