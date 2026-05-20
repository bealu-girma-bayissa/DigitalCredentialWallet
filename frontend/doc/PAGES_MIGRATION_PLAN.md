# 📄 Pages Directory - Migration Plan

## 🎯 Current Situation

The `src/pages/` directory currently contains **page wrapper components** that are imported in `src/app/App.tsx` for routing.

### Current Structure
```
src/pages/
├── admin/           # Admin page wrappers
├── issuer/          # Issuer page wrappers  
├── verifier/        # Verifier page wrappers
├── HomePage.tsx
├── LoginPage.tsx
├── RegisterPage.tsx
├── UnauthorizedPage.tsx
└── NotFoundPage.tsx
```

### Purpose
These pages act as **thin wrappers** that import and render components from the old module structure:

```typescript
// Example: src/pages/admin/DashboardPage.tsx
import Dashboard from './modules/Dashboard'

export function AdminDashboardPage() {
  return <Dashboard />
}
```

## ⚠️ Why We Can't Delete It Yet

1. **App.tsx Dependencies** - All routes in `src/app/App.tsx` import from `@/pages/`
2. **Missing Feature Pages** - Feature folders don't have page components yet
3. **Breaking Change** - Deleting would break the entire application

## ✅ Proper Migration Path

### Phase 1: Move Pages to Features (REQUIRED FIRST)

For each module, move page components to their feature folders:

#### Admin Module
```
src/modules/admin/features/
├── dashboard/
│   └── DashboardPage.tsx      # Move from src/pages/admin/
├── organizations/
│   └── OrganizationsPage.tsx  # Move from src/pages/admin/
├── users/
│   └── UsersPage.tsx          # Move from src/pages/admin/
└── reports/
    └── ReportsPage.tsx        # Move from src/pages/admin/
```

#### Issuer Module
```
src/modules/issuer/features/
├── dashboard/
│   └── DashboardPage.tsx      # Move from src/pages/issuer/
├── issue/
│   └── IssuePage.tsx          # Move from src/pages/issuer/
├── credentials/
│   └── CredentialsPage.tsx    # Move from src/pages/issuer/
└── templates/
    └── TemplatesPage.tsx      # Move from src/pages/issuer/
```

#### Verifier Module
```
src/modules/verifier/features/
├── dashboard/
│   └── DashboardPage.tsx      # Move from src/pages/verifier/
├── verify/
│   └── VerifyPage.tsx         # Move from src/pages/verifier/
├── history/
│   └── HistoryPage.tsx        # Move from src/pages/verifier/
└── bulk/
    └── BulkPage.tsx           # Move from src/pages/verifier/
```

### Phase 2: Update App.tsx Imports

Change imports from `@/pages/` to feature-based imports:

```typescript
// ❌ OLD
const AdminDashboard = lazy(() => import('@/pages/admin/DashboardPage'));

// ✅ NEW
const AdminDashboard = lazy(() => import('@/modules/admin/features/dashboard/DashboardPage'));
```

### Phase 3: Keep Public Pages

Move public pages to a dedicated location:

```
src/app/pages/
├── HomePage.tsx
├── LoginPage.tsx
├── RegisterPage.tsx
├── UnauthorizedPage.tsx
└── NotFoundPage.tsx
```

### Phase 4: Delete Old Pages Directory

Only after completing phases 1-3:

```bash
rm -rf src/pages/admin
rm -rf src/pages/issuer
rm -rf src/pages/verifier
```

## 🔄 Alternative: Keep Pages as Route Wrappers

If you want to keep a thin routing layer, you can:

1. **Keep** `src/pages/` as a routing directory
2. **Update** page files to import from features:

```typescript
// src/pages/admin/DashboardPage.tsx
export { DashboardPage as AdminDashboardPage } from '@/modules/admin/features/dashboard';
```

This provides:
- ✅ Clean separation between routing and features
- ✅ Easy to change routes without touching features
- ✅ Centralized route definitions

## 📊 Current Status

- ❌ **Cannot delete yet** - App.tsx depends on it
- ⏳ **Migration needed** - Pages must be moved to features first
- 🎯 **Goal** - Feature-based page components

## 🚀 Recommended Action

**Option 1: Full Migration (Recommended)**
1. Create page components in each feature folder
2. Update App.tsx to import from features
3. Delete src/pages/

**Option 2: Keep as Route Layer**
1. Keep src/pages/ as thin wrappers
2. Update to re-export from features
3. Provides routing abstraction

## ⚠️ Important Notes

- **DO NOT** delete `src/pages/` until migration is complete
- **TEST** each route after updating imports
- **VERIFY** all pages load correctly
- **UPDATE** documentation after migration

---

**Status:** ⏳ Migration Required  
**Risk Level:** 🔴 High (Breaking Change)  
**Recommendation:** Complete migration before deletion
