# Duplicate Code Report — All Layers

## Summary
Comprehensive scan found **28 distinct duplicate class names** across the backend. Below is the full analysis with fixes applied and remaining items.

## Legend
- ✅ **Fixed** — Conflict resolved (renamed or consolidated)
- ⏳ **Needs attention** — Should be fixed, lower priority
- 🏗️ **Architecture** — Part of larger refactor needed

## View/Controller Duplicates (Most Impactful)

| Duplicate Class | Files | Status | Action Taken |
|---|---|---|---|
| `VerificationRequestListCreateView` | `verification/views/request_views.py:15` + `verification_request_views.py:35` | ✅ **Fixed** | `__init__.py` now imports only from `request_views.py` |
| `VerificationRequestDetailView` | `verification/views/request_views.py:66` + `verification_request_views.py:174` | ✅ **Fixed** | Same as above |
| `IssuerCredentialStatsView` | `credentials/views/credential_views.py:244` + `issuer_template_views.py:204` | ✅ **Fixed** | Renamed in `credential_views.py` to `LegacyIssuerCredentialStatsView` |
| `IssuerCredentialListView` | `credentials/views/credential_views.py:123` + `issuer_template_views.py:160` | ⏳ Needs review | Two different implementations; `issuer_template_views.py` uses service layer |
| `RegistrationStatusView` | `identity/views/registration_views.py:7` + `organizations/views/registration/submission.py:136` | ⏳ Needs review | Different apps, different purposes |
| `UserDetailView` | `identity/views/auth.py:177` + `identity/views/users.py:40` | ⏳ Needs review | Both in identity app, should be consolidated |
| `VerifierProfileViewSet` | `verification/views/verifier_views.py:26` + `organizations/views/verifier_views.py:23` | ⏳ Needs review | Different apps, overlapping functionality |

## Serializer Duplicates

| Duplicate Class | Files | Status |
|---|---|---|
| `OrganizationMemberSerializer` | `organizations/serializers/base_serializers.py:43` + `admin_org_serializers.py:29` | ⏳ Consolidate |
| `OrganizationTypeSerializer` | `organizations/serializers/base_serializers.py:8` + `admin_portal/serializers.py:218` | ⏳ Consolidate |
| `HolderCredentialDownloadSerializer` | `credentials/serializers/holder_credential_serializers.py:145` + `credential_serializer.py:58` | ⏳ Consolidate |
| `IssuerInfoSerializer` | `verification/serializers/credential_verification_serializers.py:28` + `credentials/serializers/holder_credential_serializers.py:11` | ⏳ Consolidate |
| `DIDKeySerializer` | `dids/serializers.py:11` + `identity/serializers/wallet_serializers.py:8` | 🏗️ Part of DID consolidation |
| `DIDSerializer` | `dids/serializers.py:50` + `identity/serializers/wallet_serializers.py:16` | 🏗️ Part of DID consolidation |

## Verification App Serializer Duplicates
These are exact copies in `verification/serializers.py` (legacy flat file) vs `verification/serializers/verifier.py` (new structured):

| Class | Status |
|---|---|
| `VerifierProfileSerializer` | ⏳ Keep both, different contexts |
| `VerificationHistorySerializer` | ⏳ Keep both |
| `VerificationHistoryDetailSerializer` | ⏳ Keep both |
| `VerificationHistoryFilterSerializer` | ⏳ Keep both |
| `VerifierDashboardSerializer` | ⏳ Keep both |
| `PublicVerificationPageSerializer` | ⏳ Keep both |

## Model Duplicates (Architecture)

| Duplicate | Files | Status |
|---|---|---|
| `DID` | `dids/models.py:15` + `identity/models.py:132` | 🏗️ **Major** — Dual DID models need consolidation |
| `DIDKey` | `dids/models.py:124` + `identity/models.py:162` | 🏗️ Same as above |
| `Presentation` | `verification/models/presentation.py:9` + `credentials/models/presentations.py:16` | 🏗️ Different contexts, verify need |

## Service Duplicates

| Duplicate | Files | Status |
|---|---|---|
| `DIDGenerationService` | 3 copies: `common/did_service.py`, `dids/services.py`, `dids/did_service.py` | 🏗️ Consolidate DID services |
| `DIDDocumentService` | Same 3 files | 🏗️ Same |
| `DIDPublicationService` | Same 3 files | 🏗️ Same |
| `DIDResolutionService` | Same 3 files | 🏗️ Same |
| `VerifierService` | `verification/services/verifier_service.py:16` + `organizations/services/verifier_service.py:14` | ⏳ Different apps, check overlap |
| `IsAdmin` | `identity/permissions.py:7` + `admin_portal/permissions.py:8` | ⏳ Consolidate permission classes |

## Django Migration `Migration` Class
All migration files use the same base class name `Migration` — this is **normal Django behavior** and not a duplicate issue.

## Priority Fix Recommendations

1. **🔴 HIGH**: Consolidate `identity.DID` + `dids.DID` models (affects everything)
2. **🔴 HIGH**: Consolidate DID services (3 copies → 1)
3. **🟡 MEDIUM**: Consolidate `OrganizationMemberSerializer` + `OrganizationTypeSerializer`
4. **🟡 MEDIUM**: Consolidate `UserDetailView` in `identity/views/`
5. **🟢 LOW**: Delete orphaned `verification_request_views.py` (207 lines)
6. **🟢 LOW**: Clean up `organizations/urls.py` unused `re_path` import