# 📄 Purpose of `/src/pages` Directory

## 🎯 Current Purpose

The `/src/pages` directory serves as a **routing layer** and **page wrapper** for the application. It's a **temporary bridge** between the old structure and the new feature-based architecture.

---

## 📁 Current Structure

```
src/pages/
├── admin/                    # Admin portal pages
│   ├── DashboardPage.tsx
│   ├── OrganizationsPage.tsx
│   ├── UsersPage.tsx
│   └── ...
│
├── issuer/                   # Issuer portal pages
│   ├── DashboardPage.tsx
│   ├── IssueCredentialPage.tsx
│   ├── CredentialsPage.tsx
│   └── ...
│
├── verifier/                 # Verifier portal pages
│   ├── DashboardPage.tsx
│   ├── VerifyCredentialPage.tsx
│   ├── HistoryPage.tsx
│   └── ...
│
└── [Public Pages]            # Shared public pages
    ├── HomePage.tsx
    ├── LoginPage.tsx
    ├── RegisterPage.tsx
    ├── NotFoundPage.tsx
    └── UnauthorizedPage.tsx
```

---

## 🔍 What These Files Do

### Current Implementation

Most page files are **thin wrappers** that import from old module locations:

```typescript
// src/pages/admin/DashboardPage.tsx
import Dashboard from './modules/Dashboard'

export function AdminDashboardPage() {
  return <Dashboard />
}
```

**Purpose:**
1. **Named exports** for React Router lazy loading
2. **Compatibility layer** during migration
3. **Route mapping** in `src/app/App.tsx`

---

## 🎯 Why It Exists

### 1. **React Router Integration**

The `src/app/App.tsx` uses these pages for routing:

```typescript
// src/app/App.tsx
const AdminDashboard = lazy(() => 
  import('@/pages/admin/DashboardPage').then(m => ({ 
    default: m.AdminDashboardPage 
  }))
);

<Route path="dashboard" element={<AdminDashboard />} />
```

### 2. **Migration Bridge**

During the restructuring:
- ✅ New feature-based structure created in `src/modules/*/features/`
- 🚧 Old components still in `src/modules/*/components/`
- 🌉 Pages directory bridges the gap

### 3. **Lazy Loading**

Enables code splitting per route:
```typescript
const IssuerDashboard = lazy(() => import('@/pages/issuer/DashboardPage'))
```

---

## 🔄 Migration Status

### Current State: **TRANSITIONAL**

```
User Request
     ↓
React Router (src/app/App.tsx)
     ↓
Page Wrapper (src/pages/*/[Page].tsx)  ← YOU ARE HERE
     ↓
Old Component (src/modules/*/components/)
     ↓
Feature Logic (src/modules/*/features/)  ← TARGET
```

---

## 🎯 Future State: **DIRECT**

The pages should eventually be **removed** or **simplified** to directly use feature components:

### Option 1: Remove Pages Directory (Recommended)

```typescript
// src/app/App.tsx
const AdminDashboard = lazy(() => 
  import('@/modules/admin/features/dashboard/DashboardPage')
);
```

### Option 2: Keep as Thin Wrappers

```typescript
// src/pages/admin/DashboardPage.tsx
export { DashboardPage as AdminDashboardPage } from '@/modules/admin/features/dashboard';
```

---

## 📊 Current vs Target Architecture

### Current (Transitional)
```
src/
├── pages/                    ← Routing layer (temporary)
│   └── admin/
│       └── DashboardPage.tsx → imports from modules/admin/components/
│
└── modules/
    └── admin/
        ├── components/       ← Old structure (to be removed)
        │   └── Dashboard.tsx
        └── features/         ← New structure (target)
            └── dashboard/
                └── DashboardPage.tsx
```

### Target (Clean)
```
src/
├── app/
│   └── App.tsx              ← Routes directly to features
│
└── modules/
    └── admin/
        └── features/
            └── dashboard/
                └── DashboardPage.tsx  ← Direct import
```

---

## ✅ What Should Happen

### Phase 1: Move Page Components to Features ✅ (Partially Done)
```bash
# Move actual page components
src/modules/admin/components/Dashboard.tsx
  → src/modules/admin/features/dashboard/DashboardPage.tsx
```

### Phase 2: Update Page Wrappers (TODO)
```typescript
// src/pages/admin/DashboardPage.tsx
// Before:
import Dashboard from './modules/Dashboard'
export function AdminDashboardPage() {
  return <Dashboard />
}

// After:
export { DashboardPage as AdminDashboardPage } 
  from '@/modules/admin/features/dashboard';
```

### Phase 3: Update Router (TODO)
```typescript
// src/app/App.tsx
// Before:
const AdminDashboard = lazy(() => 
  import('@/pages/admin/DashboardPage').then(m => ({ 
    default: m.AdminDashboardPage 
  }))
);

// After:
const AdminDashboard = lazy(() => 
  import('@/modules/admin/features/dashboard/DashboardPage')
);
```

### Phase 4: Remove Pages Directory (Optional)
```bash
# Once all pages are moved and router is updated
rm -rf src/pages/admin src/pages/issuer src/pages/verifier
```

---

## 🚨 Important Notes

### Keep These Files:
- ✅ `src/pages/HomePage.tsx` - Public landing page
- ✅ `src/pages/LoginPage.tsx` - Public login page
- ✅ `src/pages/RegisterPage.tsx` - Public registration
- ✅ `src/pages/NotFoundPage.tsx` - 404 page
- ✅ `src/pages/UnauthorizedPage.tsx` - 403 page

### Can Be Removed (After Migration):
- 🔄 `src/pages/admin/*` - Move to features
- 🔄 `src/pages/issuer/*` - Move to features
- 🔄 `src/pages/verifier/*` - Move to features

---

## 📝 Summary

**Current Purpose:**
- 🌉 **Bridge** between old and new structure
- 🎯 **Routing layer** for React Router
- 📦 **Lazy loading** wrapper
- 🔄 **Compatibility** during migration

**Future:**
- ❌ Remove module-specific pages
- ✅ Keep public pages
- 🎯 Route directly to features
- 🧹 Cleaner architecture

---

**Status:** 🚧 Transitional  
**Action Required:** Move page components to features, update imports  
**Priority:** Medium (works as-is, but should be cleaned up)
