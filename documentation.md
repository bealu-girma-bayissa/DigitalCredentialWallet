---
title: "Digital Verifiable Credential Wallet"
author: "Project Team"
date: "2026-03-03"
toc: true
numbersections: true
---

# Abstract

This project is a mobile Digital Verifiable Credential (VC) Wallet built with React Native, Expo, and Expo Router. The latest update introduces a full UI redesign with a reusable design system, atmospheric background styling, improved card hierarchy, animated content reveal, and Android-safe floating tab positioning. The app keeps API-contract-first development through OpenAPI + Prism while improving visual quality and maintainability.

---

# 1. Project Overview

- Built as an Expo Router app with five main tabs: Home, Wallet, Credentials, Explore, Settings.
- Uses reusable shared components and centralized design tokens.
- Combines static UI data and API-driven wallet data.
- Includes service abstractions for credential/API/storage logic.
- Supports frontend-backend parallel development via OpenAPI mock server.

---

# 2. Current Problem Domain

- Physical credentials are hard to verify, share, and store safely.
- Users need a mobile-first identity wallet with clear credential status.
- Teams need backend contract stability before full backend readiness.
- Basic UI can reduce usability and trust in security-focused applications.

---

# 3. Objectives

## 3.1 General Objective

Deliver a usable and visually polished VC wallet with maintainable architecture.

## 3.2 Specific Objectives

- Provide clear credential and wallet status views.
- Maintain reusable, token-driven UI patterns.
- Keep API integration modular and mock-friendly.
- Improve readability, touch ergonomics, and cross-platform consistency.
- Ensure floating navigation works correctly on Android devices.

---

# 4. Technology Stack

- React 19
- React Native 0.81.5
- Expo 54
- Expo Router 6
- TypeScript
- react-native-safe-area-context
- react-native-reanimated (available; lightweight animation usage)
- expo-secure-store
- OpenAPI 3.0.3 + Prism CLI
- ESLint

---

# 5. Architecture

## 5.1 Routing Layer

- `app/(tabs)/_layout.tsx` defines tab navigation behavior and floating tab styling.

## 5.2 Presentation Layer

- `src/screens/*` contains tab screen implementations and feature flows.

## 5.3 Shared UI Layer

- `src/components/common/*` contains reusable primitives (`Button`, `Badge`, `Card`, `ScreenBackground`, `FadeInSection`).
- `src/components/home/*` and `src/components/credentials/*` contain domain-specific reusable cards/items.

## 5.4 Design System Layer

- `src/constants/design.ts` is the primary theme source (palette, spacing, radius, typography, shadows).
- `src/constants/colors.ts`, `spacing.ts`, `typography.ts` map and expose token values.

## 5.5 Service/API Layer

- `src/services/api/*` handles API client and wallet endpoint logic.
- OpenAPI contract lives in `api/system.yaml`.

---

# 6. Major UI Redesign (Latest Update)

## 6.1 Visual Direction

Implemented direction: **Aurora Slate**

- Cool blue + teal accents.
- Frosted, elevated card surfaces.
- Atmospheric soft background layers.
- Strong text contrast and readable typography hierarchy.

## 6.2 New Reusable Primitives

- `ScreenBackground`: adds layered atmospheric shapes while keeping performance light.
- `FadeInSection`: small entrance animation for content blocks.

## 6.3 Shared Component Refresh

- Buttons: improved variants, press feedback, and primary depth.
- Badges: semantic tone mapping with stronger visual consistency.
- Cards: consistent radius, border, and elevation.
- QuickAction/Activity/Credential cards updated for hierarchy and spacing.

## 6.4 Screen Updates

Updated screens:

- `HomeScreen`
- `WalletScreen`
- `CredentialsScreen`
- `ExploreScreen`
- `SettingsScreen`

Each now uses:

- tokenized typography/spacing/colors
- background wrapper
- improved section structure
- staggered entrance animations

---

# 7. Navigation and Device-Specific Fixes

## 7.1 Floating Tab Bar (Android-safe)

- Tab bar is positioned as floating with border, surface styling, and shadow.
- Bottom offset is platform-aware and raised for Android (Samsung M33 target).

## 7.2 Settings Screen Fix

- `SettingsScreen` root container changed to `ScrollView` to prevent clipping/overlap with raised floating tab bar.
- Improves usability on smaller and mid-size Android screens.

---

# 8. API and Mock Integration

- OpenAPI spec: `api/system.yaml`
- Mock server: `npm run mock:api`
- Wallet endpoint consumed in `WalletScreen` via `getHolderCredentials()`.
- Error states are surfaced in UI (API failure, empty results).

---

# 9. Security Notes

- Local persistence handled through secure storage abstractions.
- OpenAPI includes bearer-auth-ready structure.
- Settings exposes biometric toggle in UI (conceptual state currently local).

---

# 10. State Management

- Screen-level state with React hooks (`useState`, `useEffect`, `useMemo`, `useCallback`).
- No active global store usage for current scope.
- Zustand dependency exists but is not yet central to runtime flows.

---

# 11. Folder Structure (Relevant)

- `app/` – Expo Router entry/layout
- `src/screens/` – Tab screens and feature UI
- `src/components/common/` – shared primitives
- `src/components/home/`, `src/components/credentials/` – feature components
- `src/constants/` – design system tokens
- `src/services/` – API/storage/business services
- `api/` – OpenAPI contract

---

# 12. Known Gaps

- Some non-tab screens still need full redesign parity.
- Test coverage is not yet implemented.
- One minor lint warning remains in navigation type definitions.

---

# 13. Next Steps

- Extend redesigned theme to Add/Scan/Detail flows.
- Add snapshot/UI tests for visual regression safety.
- Integrate generated OpenAPI types into more API modules.
- Optionally introduce data fetching/cache layer.

---

# 14. Conclusion

The VC Wallet now has a stronger visual identity and a cleaner UI architecture while preserving existing functionality and API integration patterns. The new tokenized design system and shared primitives make future UI iteration faster, more consistent, and easier to maintain across Android and iOS.

---

# References

- W3C. *Verifiable Credentials Data Model 2.0*.
- Expo Documentation (Expo Router, Secure Store).
- OpenAPI Specification 3.0.3.
