---
title: "Digital Verifiable Credential Wallet"
author: "Your Name(s)"
date: "Presentation Date"
toc: true
numbersections: true
---

# Abstract

This project presents a mobile Digital Verifiable Credential Wallet developed using React Native and Expo Go. The implementation focuses on credential display, wallet status, local secure storage services, and Swagger/OpenAPI-driven mock backend integration for frontend-backend parallel development.

---

# 1. Project Overview

- Built as an Expo Router application with a tab-based interface.
- Core tabs: Home, Wallet, Credentials, Explore, Settings.
- Includes reusable UI components.
- Uses static UI data and API-driven wallet data.
- Provides service layers for storage and credential handling.
- Supports mock backend via OpenAPI + Prism.

---

# 2. Problem Statement

- Physical credentials are difficult to manage securely.
- Lack of centralized mobile identity wallets.
- Credential lifecycle visibility is limited.
- Frontend teams depend heavily on backend readiness.
- Need for API-contract-based development.

---

# 3. Objectives

## 3.1 General Objective

Build a usable mobile VC wallet interface.

## 3.2 Specific Objectives

- Provide structured credential browsing.
- Implement reusable UI patterns.
- Introduce service layer abstraction.
- Connect production-style API path `/credentials/holder/`.
- Enable Swagger/OpenAPI mock backend execution.

---

# 4. Technologies Used

- React 19
- React Native 0.81.5
- Expo 54 + Expo Router 6
- TypeScript (strict mode)
- expo-secure-store
- Prism CLI + OpenAPI 3.0.3
- openapi-typescript
- ESLint

---

# 5. System Architecture

## 5.1 Presentation Layer
Screen components under `src/screens`.

## 5.2 Reusable UI Layer
Shared components under `src/components`.

## 5.3 Service Layer
- storageService
- credentialService
- API client modules

## 5.4 API Contract Layer
Defined in `api/system.yaml`.

## 5.5 Mock Backend
Prism server running on port 4010.

---

# 6. Folder Structure

- `app/` – Expo Router layout
- `src/screens/` – Feature screens
- `src/components/` – Reusable UI components
- `src/services/` – Business logic & API client
- `src/types/` – TypeScript models
- `api/` – OpenAPI specification

---

# 7. Key Components

- Button (variants + loading state)
- Badge (semantic tone mapping)
- QuickActionCard
- ActivityItem
- CredentialCard
- WalletScreen (API-integrated screen)

---

# 8. Application Flow

1. User opens tab-based interface.
2. Wallet screen calls `getHolderCredentials()`.
3. API base URL resolved from environment.
4. Credentials mapped to UI rows.
5. Local persistence handled via services.
6. Add/Scan screens currently scaffolded.

---

# 9. Security Considerations

- expo-secure-store for mobile persistence.
- Platform branching storage logic.
- BearerAuth defined in OpenAPI.
- API error handling implemented.
- Conceptual biometric and revoke UI features.

---

# 10. State Management

- React hooks (useState, useEffect, useMemo, useCallback).
- Screen-level state management.
- Service classes centralize logic.
- No active global store yet.
- Zustand dependency unused.

---

# 11. API & Mock Integration

- OpenAPI 3.0.3 spec in `api/system.yaml`.
- Prism mock server (`npm run mock:api`).
- API client abstraction.
- Wallet screen consumes `/credentials/holder/`.
- Other screens still static.

---

# 12. Implementation Challenges

- Partial API integration.
- Service-to-UI wiring incomplete.
- Navigation types mismatch.
- Unused dependencies.
- No automated tests.

---

# 13. Future Improvements

- Full Add/Scan integration.
- Authenticated API calls.
- OpenAPI type generation integration.
- Global state/query management.
- QR scanning functionality.
- Automated testing.
- Dependency cleanup.

---

# 14. Conclusion

The project establishes a solid frontend foundation for a Verifiable Credential Wallet. With modular architecture, secure local storage, and contract-first API integration, it demonstrates strong engineering structure. With full integration and testing, it can evolve into a deployable academic-grade system.

---

# References

World Wide Web Consortium (W3C). (2022). *Verifiable Credentials Data Model 2.0*.  
Expo Documentation. (2024). *Expo Router & SecureStore*.  
OpenAPI Initiative. (2023). *OpenAPI Specification 3.0.3*.  