# Phase 2: Issuer Onboarding & Branding System — Complete Specification

## Overview

This is the complete specification for implementing the Issuer Onboarding & Branding system (Phase 2A-2C), which enables organizations to register as issuers, create branded credential templates, and issue credentials to holders.

## What's Included

### 1. Requirements Document
**File**: `.kiro/specs/issuer-onboarding-branding/requirements.md`

Comprehensive requirements covering:
- Phase 2A: Issuer Onboarding & Branding
- Phase 2B: Template Management
- Phase 2C: Credential Issuance
- Data models and API endpoints
- Frontend and backend components
- Security and validation rules

### 2. Design Document
**File**: `.kiro/specs/issuer-onboarding-branding/design.md`

Detailed design including:
- Architecture overview
- Database schema
- API endpoint specifications
- Frontend and backend structure
- Service layer design
- Data flow diagrams
- Security and performance considerations

### 3. Implementation Tasks
**File**: `.kiro/specs/issuer-onboarding-branding/tasks.md`

16 implementation tasks organized by phase:
- Phase 2A: 5 tasks (13 hours)
- Phase 2B: 4 tasks (14 hours)
- Phase 2C: 6 tasks (19 hours)
- Integration & Testing: 2 tasks (8 hours)
- **Total**: 16 tasks, ~50 hours

### 4. Implementation Guide
**File**: `.kiro/specs/issuer-onboarding-branding/IMPLEMENTATION_GUIDE.md`

Step-by-step implementation guide with:
- Prerequisites and installation
- Implementation order
- Key implementation details
- Common patterns
- Error handling
- Performance optimization
- Deployment checklist
- Troubleshooting

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Issuer Portal                             │
├─────────────────────────────────────────────────────────────┤
│  Profile  │  Signatories  │  Templates  │  Issuance  │ Bulk │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                    API Layer                                 │
├─────────────────────────────────────────────────────────────┤
│  /issuer/profile/  │  /issuer/signatories/  │  /issuer/...  │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                    Service Layer                             │
├─────────────────────────────────────────────────────────────┤
│  IssuerProfileService  │  SignatoryService  │  TemplateService
│  IssuanceService       │  BulkIssuanceService
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                    Data Layer                                │
├─────────────────────────────────────────────────────────────┤
│  Organization  │  Signatory  │  CredentialTemplate  │  ...  │
└─────────────────────────────────────────────────────────────┘
```

## Key Features

### Phase 2A: Issuer Onboarding & Branding
- ✅ Issuer registration and profile management
- ✅ Logo and seal upload
- ✅ Brand color customization
- ✅ Multiple signatories support
- ✅ Admin approval workflow
- ✅ Unique issuer ID generation
- ✅ Status tracking (pending/approved/revoked)

### Phase 2B: Template Management
- ✅ Template creation from scratch or presets
- ✅ Multiple template types (certificate, academic, award, etc.)
- ✅ Layout customization (portrait, landscape, card)
- ✅ Background image and preset support
- ✅ Font and border style selection
- ✅ Dynamic variable support ({{holder_name}}, {{grade}}, etc.)
- ✅ Custom field definition
- ✅ Template preview with sample data
- ✅ Template editing and deactivation

### Phase 2C: Credential Issuance
- ✅ Single credential issuance
- ✅ Bulk credential issuance via CSV
- ✅ Automatic holder account creation
- ✅ PDF generation with branding
- ✅ QR code generation
- ✅ Email notifications
- ✅ Credential revocation
- ✅ Credential expiry management
- ✅ Bulk job progress tracking
- ✅ Error reporting

## Data Models

### Organization (Extended)
```
- issuer_id (UUID, unique)
- logo_url (URLField)
- seal_url (URLField)
- brand_color (CharField)
- status (CharField: pending/approved/revoked)
- approval_date (DateTimeField)
- approved_by (ForeignKey to User)
```

### Signatory (New)
```
- id (UUID)
- organization (ForeignKey)
- name (CharField)
- title (CharField)
- signature_url (URLField)
- is_primary (BooleanField)
```

### CredentialTemplate (New)
```
- id (UUID)
- organization (ForeignKey)
- name (CharField)
- template_type (CharField)
- orientation (CharField)
- background_image_url (URLField)
- font_style (CharField)
- border_style (CharField)
- accent_color (CharField)
- title (CharField)
- body_text (TextField)
- logo_position (JSONField)
- seal_position (JSONField)
- qr_code_position (JSONField)
- signature_position (JSONField)
```

### TemplateField (New)
```
- id (UUID)
- template (ForeignKey)
- field_name (CharField)
- label (CharField)
- field_type (CharField: text/number/date/dropdown)
- is_required (BooleanField)
- position (JSONField)
```

### BulkIssuanceJob (New)
```
- id (UUID)
- organization (ForeignKey)
- template (ForeignKey)
- status (CharField: pending/processing/completed/failed)
- total_rows (PositiveIntegerField)
- success_count (PositiveIntegerField)
- failed_count (PositiveIntegerField)
- error_report (JSONField)
```

## API Endpoints

### Issuer Profile (7 endpoints)
- `GET /issuer/profile/`
- `PATCH /issuer/profile/`
- `POST /issuer/signatories/`
- `GET /issuer/signatories/`
- `PATCH /issuer/signatories/{id}/`
- `DELETE /issuer/signatories/{id}/`
- `POST /issuer/signatories/{id}/set-primary/`

### Templates (10 endpoints)
- `POST /issuer/templates/`
- `GET /issuer/templates/`
- `GET /issuer/templates/{id}/`
- `PATCH /issuer/templates/{id}/`
- `DELETE /issuer/templates/{id}/`
- `POST /issuer/templates/{id}/preview/`
- `GET /issuer/templates/types/`
- `GET /issuer/templates/fonts/`
- `GET /issuer/templates/presets/`

### Credential Issuance (10 endpoints)
- `POST /issuer/credentials/issue/`
- `POST /issuer/credentials/issue/preview/`
- `POST /issuer/credentials/bulk/upload/`
- `POST /issuer/credentials/bulk/validate/`
- `GET /issuer/credentials/bulk/{job_id}/`
- `GET /issuer/credentials/`
- `GET /issuer/credentials/{id}/`
- `POST /issuer/credentials/{id}/revoke/`
- `POST /issuer/credentials/{id}/expire/`
- `GET /issuer/credentials/{id}/pdf/`

**Total**: 27 API endpoints

## Frontend Components

### Pages (6 pages)
- `ProfilePage` — Issuer profile management
- `TemplatesPage` — Template list and management
- `TemplateBuilderPage` — Visual template editor
- `IssuancePage` — Single credential issuance
- `BulkIssuancePage` — Bulk credential issuance
- `CredentialsPage` — View issued credentials

### Components (12 components)
- `ProfileForm` — Edit profile
- `SignatoryForm` — Add/edit signatory
- `SignatoryList` — List signatories
- `TemplateBuilder` — Visual editor
- `TemplatePreview` — Preview template
- `TemplateList` — List templates
- `TemplateForm` — Create/edit template
- `CredentialForm` — Issue credential
- `CredentialPreview` — Preview credential
- `BulkUploadForm` — Upload CSV
- `BulkProgress` — Monitor progress
- `CredentialList` — List credentials

### Hooks (5 hooks)
- `useIssuerProfile()` — Profile management
- `useSignatories()` — Signatory management
- `useTemplates()` — Template management
- `useCredentialIssuance()` — Credential issuance
- `useBulkIssuance()` — Bulk issuance

## Backend Services

### Services (5 services)
- `IssuerProfileService` — Profile management
- `SignatoryService` — Signatory management
- `TemplateService` — Template management
- `IssuanceService` — Credential issuance
- `BulkIssuanceService` — Bulk issuance

## Implementation Timeline

### Phase 2A: Issuer Onboarding & Branding (13 hours)
- Task 2A.1: Extend Organization Model (2h)
- Task 2A.2: Create Signatory Model (2h)
- Task 2A.3: Create SignatoryService (2h)
- Task 2A.4: Create Issuer Profile API (3h)
- Task 2A.5: Create Frontend Profile Page (4h)

### Phase 2B: Template Management (14 hours)
- Task 2B.1: Create CredentialTemplate Model (2h)
- Task 2B.2: Create TemplateService (3h)
- Task 2B.3: Create Template API (3h)
- Task 2B.4: Create Frontend Template Builder (6h)

### Phase 2C: Credential Issuance (19 hours)
- Task 2C.1: Create BulkIssuanceJob Model (1h)
- Task 2C.2: Create IssuanceService (4h)
- Task 2C.3: Create BulkIssuanceService (4h)
- Task 2C.4: Create Issuance API (3h)
- Task 2C.5: Create Frontend Issuance Page (5h)
- Task 2C.6: Create Frontend Credentials Page (3h)

### Integration & Testing (8 hours)
- Task 2D.1: Integration Tests (4h)
- Task 2D.2: E2E Tests (4h)

**Total**: ~50 hours

## Success Criteria

✅ Issuer can register and get approved by admin
✅ Issuer can upload logo, seal, and signatories
✅ Issuer can create customizable credential templates
✅ Issuer can issue single credentials to holders
✅ Issuer can issue credentials in bulk via CSV
✅ Issuer can revoke and expire credentials
✅ Holders receive credentials with issuer branding
✅ Credentials can be verified with issuer details
✅ All credentials carry issuer logo, seal, signatory, and ID
✅ System auto-creates holder accounts for new emails
✅ Bulk issuance shows progress and error reporting

## Getting Started

1. **Read Requirements**: Start with `requirements.md` to understand all features
2. **Review Design**: Check `design.md` for architecture and data models
3. **Plan Implementation**: Use `tasks.md` to plan your work
4. **Follow Guide**: Use `IMPLEMENTATION_GUIDE.md` for step-by-step instructions
5. **Start Coding**: Begin with Phase 2A tasks

## File Structure

```
.kiro/specs/issuer-onboarding-branding/
├── requirements.md              # Complete requirements
├── design.md                    # Architecture and design
├── tasks.md                     # Implementation tasks
├── IMPLEMENTATION_GUIDE.md      # Step-by-step guide
└── .config.kiro                 # Spec configuration
```

## Next Steps

1. Review this specification
2. Discuss with team
3. Plan sprint schedule
4. Start Phase 2A implementation
5. Follow implementation guide
6. Execute tasks in order
7. Test thoroughly
8. Deploy to production

## Questions?

Refer to the specific documents:
- **What to build?** → `requirements.md`
- **How to build it?** → `design.md`
- **What tasks?** → `tasks.md`
- **How to implement?** → `IMPLEMENTATION_GUIDE.md`

---

**Specification Version**: 1.0.0
**Created**: May 11, 2026
**Status**: Ready for Implementation
