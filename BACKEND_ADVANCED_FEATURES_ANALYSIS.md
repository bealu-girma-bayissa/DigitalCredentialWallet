# Advanced Features & Edge Cases Not Exposed via Frontend

**Purpose:** Document sophisticated backend features that aren't exposed in any frontend UI

---

## PART 1: AUTHENTICATION & AUTHORIZATION ADVANCED FEATURES

### 1.1 Device-Based Authentication

**Status:** 🔴 **COMPLETELY UNUSED**

**Backend Implementation:**
- Endpoint: `POST /api/auth/device/`
- File: [/backend2/identity/views/auth_views.py](file:///backend2/identity/views/) (search for `device_auth_view`)
- Expected Payload: Device ID, Device Name, Device Token

**Advanced Capabilities:**
- Multi-device registration per user
- Device session management
- Device-based login without password
- Device trust levels

**Why Not Exposed:**
- No UI in frontend or holderapp
- Would require device fingerprinting logic
- Adds complexity for mobile authentication

**Recommendation:** 
- IF: Mobile app needs device-based auth → Implement UI in holderapp
- ELSE: Remove or archive as future feature

---

### 1.2 DID-Based Authentication (Challenge-Response)

**Status:** 🔴 **COMPLETELY UNUSED**

**Backend Implementation:**
- Endpoints:
  - `POST /api/auth/mobile/challenge/` - Request auth challenge
  - `POST /api/auth/mobile/verify/` - Verify challenge response
- Files: [/backend2/identity/views](file:///backend2/identity/views/) (search for `did_auth_*`)

**Advanced Capabilities:**
- Cryptographic challenge-response authentication
- DID-based identity verification
- Private key signing proof
- No password required

**Current Flow:**
1. User requests challenge
2. Backend generates random challenge
3. User signs with private key
4. User sends signature as proof
5. Backend verifies signature

**Why Not Exposed:**
- Complex cryptographic operations not exposed in UI
- Would require wallet integration
- No frontend support for key management

**Use Cases If Enabled:**
- Decentralized authentication
- Self-sovereign identity verification
- Zero-knowledge proof authentication

**Recommendation:** 
- Archive as experimental feature
- Document for future W3C compliance
- Enable only if DID-centric flow planned

---

### 1.3 National ID Integration

**Status:** 🔴 **COMPLETELY UNUSED**

**Backend Implementation:**
- Endpoints:
  - `POST /api/nid/initiate/` - Start NID verification
  - `POST /api/nid/verify/` - Verify OTP from NID provider
- Files: [/backend2/identity/views](file:///backend2/identity/views/) (search for `nid_*`)

**Advanced Capabilities:**
- Government-issued ID verification
- OTP-based verification flow
- ID data extraction
- One-time registration via NID

**Configuration Required:**
- NID provider API credentials
- OTP validation logic
- ID document parsing
- Rate limiting for OTP attempts

**Why Not Exposed:**
- Requires NID provider integration (government system)
- Country-specific implementation
- Additional compliance requirements

**Recommendation:**
- Keep as backend-ready feature
- Implement frontend UI when NID provider available
- Document as future requirement

---

## PART 2: CREDENTIAL MANAGEMENT ADVANCED FEATURES

### 2.1 Bulk Credential Upload & Validation

**Status:** 🟡 **PARTIALLY IMPLEMENTED, UNCLEAR FRONTEND USAGE**

**Backend Implementation:**
- Endpoints:
  - `POST /api/credentials/issuer/bulk/validate/` - Validate bulk upload
  - `POST /api/credentials/issuer/bulk/upload/` - Execute bulk upload
- Files: [/backend2/credentials/views/issuer_template_views.py](file:///backend2/credentials/views/)

**Advanced Capabilities:**
```
Validation:
  - CSV/JSON format validation
  - Data type checking
  - Required field validation
  - Template field matching
  - Constraint checking (dates, numbers, etc.)
  - Duplicate detection

Upload Process:
  - Batch processing
  - Error reporting per row
  - Partial success handling
  - Rollback on total failure
  - Async job creation (possibly)
```

**Expected Payload Format:**
```json
{
  "template_id": "uuid",
  "file_type": "csv|json",
  "data": [
    {
      "field1": "value1",
      "field2": "value2"
    }
  ]
}
```

**Frontend Status:**
- API file exists: [templates.api.ts](frontend/src/modules/issuer/features/templates/templates.api.ts)
- Methods: `validateBulk()`, `uploadBulk()` (search for these)
- UI Component: Unknown if UI exists

**Edge Cases Handled:**
- Empty files
- Malformed data
- Missing required fields
- Type mismatches
- Constraint violations
- Encoding issues

**Recommendation:**
- Verify if frontend UI uses bulk endpoints
- If yes: Document the workflow
- If no: Implement UI for this critical feature

---

### 2.2 Credential Status List Management

**Status:** 🟡 **BACKEND READY, FRONTEND USAGE UNCLEAR**

**Backend Implementation:**
- Model: [/backend2/credentials/models/status_list.py](file:///backend2/credentials/models/status_list.py)
- Purpose: Efficient revocation checking without checking every credential individually
- Based on: W3C Status List specification

**Advanced Features:**
```
1. Bitfield Compression:
   - Thousands of credentials in one status list
   - Constant-time lookup
   - Efficient storage

2. Pagination:
   - Split into chunks for scalability
   - Merkle tree structure possible

3. Revocation Groups:
   - Group credentials by revocation date
   - Efficient indexing
```

**Current Usage:**
- Likely used in verification flow (internal)
- Not exposed to issuer for manual management
- Not exposed to verifier for custom queries

**Missing Frontend Features:**
- Dashboard showing revocation statistics
- Bulk revocation operations
- Status list history/audit trail
- Custom status list creation

**Recommendation:**
- Add analytics dashboard for revocations
- If needed, expose status list details to issuer

---

### 2.3 Credential Render Metadata

**Status:** 🟡 **PARTIALLY USED, ADVANCED FEATURES NOT EXPOSED**

**Backend Implementation:**
- Field: `Credential.render_metadata` (JSONField)
- File: [/backend2/credentials/models/credentials.py](file:///backend2/credentials/models/credentials.py#L115-L118)

**Stored Metadata:**
```json
{
  "display_name": "Bachelor's Degree",
  "issuer_display_name": "State University",
  "color_scheme": {
    "primary": "#0066cc",
    "secondary": "#ffffff"
  },
  "icon_url": "https://...",
  "certificate_type": "diploma|badge|document",
  "custom_fields": {
    "field_label": "Custom Label",
    "field_description": "Field Description"
  }
}
```

**Advanced Features Not Exposed:**
- Custom color schemes per credential type
- Custom icon management
- Field-level display configuration
- Certificate-specific rendering rules
- Localization support

**Frontend Status:**
- Basic rendering implemented
- Advanced metadata ignored

**Recommendation:**
- Document the metadata structure
- If needed, add issuer UI for metadata editing

---

## PART 3: VERIFICATION ADVANCED FEATURES

### 3.1 Bulk Verification Operations

**Status:** 🟡 **BACKEND READY, UNCLEAR IF USED**

**Backend Implementation:**
- Endpoints:
  - `POST /api/verification/bulk/` - Submit bulk verification job
  - `GET /api/verification/bulk/<job_id>/` - Get job status
  - `GET /api/verification/bulk/<job_id>/results/` - Get results
- Files: [/backend2/verification/views/bulk_views.py](file:///backend2/verification/views/)

**Advanced Capabilities:**
```
Job Management:
  - Asynchronous processing
  - Progress tracking
  - Result aggregation
  - Error handling per item

Processing Features:
  - Batch verification
  - Concurrent processing
  - Database optimization
  - Rate limiting
  - Timeout handling
```

**Expected Workflow:**
```
1. Submit bulk job with array of credentials
2. Get job ID
3. Poll for job status
4. Retrieve results when complete
5. Download detailed report
```

**Recommended for:**
- Issuers verifying credential usage
- Verifiers checking multiple credentials
- Audit trails
- Reporting

**Frontend Status:**
- API file exists: [bulk.api.ts](frontend/src/modules/verifier/features/bulk/bulk.api.ts)
- Unknown if UI uses it

**Recommendation:**
- Verify actual frontend usage
- Document or implement UI

---

### 3.2 Advanced Verification Analytics

**Status:** 🟡 **BACKEND READY, ONLY PARTIALLY EXPOSED**

**Backend Implementation:**
- Endpoints:
  - `GET /api/verification/analytics/summary/` - ✓ **USED**
  - `GET /api/verification/analytics/trends/` - ❌ **NOT USED**

**Features Exposed:**
- Total verification count
- By organization statistics
- By verification method breakdown

**Features NOT Exposed:**
```
Trends Analysis:
  - Daily/weekly/monthly trends
  - Growth rate calculations
  - Anomaly detection
  - Prediction models
  - Seasonal patterns

Detailed Analytics:
  - By credential type
  - By verifier organization
  - By holder geography
  - By verification method
  - Success vs failure rates
  - Average verification time

Advanced Metrics:
  - Confidence scores
  - Trust scores
  - Verification velocity
  - Holder retention
```

**Trend Data Example (Not Exposed):**
```json
{
  "period": "week",
  "data": [
    {
      "date": "2026-05-12",
      "verifications": 145,
      "unique_holders": 89,
      "success_rate": 0.98,
      "avg_time_ms": 234
    }
  ],
  "forecast": {
    "next_week": 165,
    "confidence": 0.85
  }
}
```

**Recommendation:**
- If analytics dashboard needed: Implement UI for trends
- Otherwise: Archive as feature

---

### 3.3 Verifier History Search & Filtering

**Status:** 🟡 **PARTIALLY IMPLEMENTED, ADVANCED FILTERS NOT USED**

**Backend Implementation:**
- Endpoint: `GET /api/verification/verifier/history/search/` - ❌ **NOT CALLED**
- File: [/backend2/verification/views/verification_request_views.py](file:///backend2/verification/views/)

**Advanced Query Capabilities (Not Exposed):**
```
Filters:
  - Date range filtering
  - Credential type filtering
  - Status filtering
  - Holder ID filtering
  - Verification method filtering

Sorting:
  - By date
  - By status
  - By credential type
  - By verification count

Advanced Options:
  - Full-text search
  - Regex patterns
  - Aggregation queries
  - Statistical summary
  - Export to CSV/JSON
```

**Frontend Status:**
- Basic list works: `GET /api/verification/verifier/history/list/`
- Search/detail endpoints not used

**Recommendation:**
- Simplify: Remove search endpoint if not needed
- Or: Implement advanced search UI

---

## PART 4: ADMIN PORTAL ADVANCED FEATURES

### 4.1 Organization Management (NOT IN UI)

**Status:** 🔴 **COMPLETELY UNUSED BY FRONTEND**

**Backend Implementation:**
- Endpoints:
  - `GET /api/admin/organizations/pending-list/`
  - `GET /api/admin/organizations/verifier-list/`
  - `GET /api/admin/organizations/issuer-list/`
  - `GET /api/admin/organizations/<id>/detail/`
  - `POST /api/admin/organizations/<id>/approve/`
  - `POST /api/admin/organizations/<id>/reject/`
  - `GET/POST /api/admin/organizations/<id>/members/`
  - `GET/PATCH/DELETE /api/admin/organizations/<id>/members/<user_id>/`

**Features:**
```
Pending Approvals:
  - List pending organizations
  - View application details
  - Approve with notes
  - Reject with reason

Organization Details:
  - Full metadata viewing
  - Status tracking
  - Trust level management

Member Management:
  - Add members to organization
  - Assign roles
  - Remove members
  - Audit member history
```

**Why Not Exposed:**
- Admin UI uses different endpoints (organizations/admin/organizations/...)
- Potential duplication of functionality
- Different permission model

**Recommendation:**
- Consolidate endpoints
- Remove duplication
- Clarify which admin endpoints are "canonical"

---

### 4.2 User Suspension & Reactivation

**Status:** 🔴 **COMPLETELY UNUSED**

**Backend Implementation:**
- Endpoints:
  - `POST /api/admin/users/<id>/suspend/` - Suspend user account
  - `POST /api/admin/users/<id>/reactivate/` - Reactivate user
- Files: [/backend2/admin_portal/views.py](file:///backend2/admin_portal/views.py)

**Advanced Features:**
- User account suspension
- Credential invalidation on suspension
- Audit trail of suspensions
- Notification to user
- Grace period before full deactivation

**Why Not Exposed:**
- No admin UI for user management
- Potential for abuse if exposed

**Recommendation:**
- Document as admin feature
- Implement safe UI with warnings
- Or remove if not needed

---

### 4.3 Report Export Functionality

**Status:** 🟡 **BACKEND READY, FRONTEND STATUS UNCLEAR**

**Backend Implementation:**
- Endpoint: `POST /api/admin/reports/<type>/export/`
- Supported Report Types:
  - overview
  - issuers
  - credentials
  - verifications
  - users
- Files: [/backend2/admin_portal/reports_views.py](file:///backend2/admin_portal/reports_views.py)

**Export Capabilities:**
```
Formats:
  - CSV
  - Excel (XLSX)
  - PDF
  - JSON

Options:
  - Custom date range
  - Filtered data
  - Aggregation level
  - Column selection
  - Sorting preferences
```

**Expected Payload:**
```json
{
  "format": "csv|xlsx|pdf|json",
  "date_from": "2026-01-01",
  "date_to": "2026-05-12",
  "filters": {
    "organization_id": "uuid",
    "status": "active"
  },
  "include_summary": true
}
```

**Frontend Status:**
- API file exists: [reports.api.ts](frontend/src/modules/admin/features/reports/reports.api.ts)
- Actual usage needs verification

**Recommendation:**
- Verify if UI exists
- If yes: Test export functionality
- If no: Implement export UI

---

### 4.4 Admin 2FA Management

**Status:** 🟡 **BACKEND READY, LIKELY UNUSED**

**Backend Implementation:**
- Endpoints:
  - `POST /api/admin/2fa/enable/` - Enable 2FA
  - `POST /api/admin/2fa/verify/` - Verify 2FA code
  - `POST /api/admin/2fa/disable/` - Disable 2FA
- Files: [/backend2/admin_portal/settings_views.py](file:///backend2/admin_portal/settings_views.py)

**Advanced Features:**
```
2FA Methods:
  - Time-based OTP (TOTP)
  - Email verification
  - SMS verification (if configured)

Backup Codes:
  - Generate backup codes
  - One-time use tracking
  - Regeneration capability

Session Management:
  - Remember device option
  - Device fingerprinting
  - Session revocation
```

**Frontend Status:**
- API file exists: [settings.api.ts](frontend/src/modules/admin/features/settings/settings.api.ts)
- Actual 2FA UI implementation unclear

**Recommendation:**
- Implement comprehensive 2FA UI
- Test all 2FA flows
- Document recovery procedures

---

## PART 5: AUDIT & LOGGING ADVANCED FEATURES

### 5.1 Credential-Level Audit Logs

**Status:** 🔴 **COMPLETELY UNUSED BY FRONTEND**

**Backend Implementation:**
- Endpoint: `GET /api/audit-logs/logs/credentials/<credential_id>/`
- File: [/backend2/audit/urls.py](file:///backend2/audit/urls.py#L4)
- Model: [/backend2/audit/models/log.py](file:///backend2/audit/models/)

**Features:**
```
For Each Credential:
  - Creation log
  - Verification attempts
  - Revocation record
  - Status changes
  - Sharing events
  - Access logs (who viewed)
  - Export logs
  - Modification history
```

**Why Not Exposed:**
- No credential audit viewer in issuer/holder UI
- Privacy concerns (who viewed my credential?)
- Complex permission model needed

**Potential Use Cases:**
- Compliance/audit trail
- Forensics investigation
- Credential usage statistics
- Fraud detection

**Recommendation:**
- Implement in issuer portal for issued credentials
- Implement in holder portal for received credentials
- Add privacy controls

---

### 5.2 User-Level Audit Logs

**Status:** 🟡 **PARTIALLY USED**

**Backend Implementation:**
- Endpoint: `GET /api/audit-logs/logs/users/<user_id>/` - ❌ **NOT CALLED**
- Alternative: `GET /api/audit-logs/logs/` with user filter

**Tracked Events:**
```
Authentication:
  - Login attempts (success/failure)
  - Logout events
  - Password changes
  - 2FA activities

Authorization:
  - Role changes
  - Permission modifications
  - Delegation events

Data Modifications:
  - Credential issuance
  - Credential revocation
  - Template modifications
  - Settings changes
  - Sharing events
```

**Recommendation:**
- Implement user-specific audit viewer
- Add filtering and search
- Export audit trail

---

## PART 6: EDGE CASES & CONDITIONAL LOGIC NOT TESTED

### 6.1 Credential Expiration Handling

**Status:** 🟡 **IMPLEMENTED, EDGE CASES UNCLEAR**

**Edge Cases Not Clearly Tested:**
```
1. Credential expires during verification
   - What if: Verification request submitted, credential expires before verification complete?
   - Current handling: Unknown

2. Expired credential sharing
   - What if: Issuer tries to share expired credential?
   - Current handling: Unknown

3. Bulk operations on expired credentials
   - What if: Bulk verification of mixed expired/active credentials?
   - Current handling: Unknown

4. Status list updates for expiry
   - What if: Status list not updated before expiry?
   - Current handling: Unknown

5. Revocation after expiry
   - What if: Admin revokes already-expired credential?
   - Current handling: Unknown (probably idempotent, but not clear)
```

---

### 6.2 Concurrent Modification Scenarios

**Status:** 🟡 **UNCLEAR**

**Edge Cases:**
```
1. Template field modification during issuance
   - What if: Field added while bulk issuance in progress?
   - Current handling: Unknown

2. Organization status change during verification
   - What if: Verifier organization suspended during verification?
   - Current handling: Unknown

3. Credential revocation during presentation
   - What if: Credential revoked while holder is creating presentation?
   - Current handling: Unknown

4. Race condition on bulk operations
   - What if: Two bulk jobs submitted simultaneously?
   - Current handling: Unknown
```

---

### 6.3 Resource Limit Edge Cases

**Status:** 🟡 **UNCLEAR**

**Edge Cases:**
```
1. Maximum credentials per holder
   - Tested?: No UI limit found
   - Backend limit?: Unknown

2. Maximum verifications per credential
   - Tested?: No UI limit found
   - Backend limit?: Unknown

3. Maximum template fields
   - Tested?: No validation in UI
   - Backend limit?: Unknown

4. Maximum bulk job size
   - Tested?: No in frontend
   - Backend limit?: Probably exists but not documented

5. Storage limits for credentials
   - Tested?: No UI warning found
   - Backend limit?: Probably exists but not documented
```

---

## PART 7: RECOMMENDATIONS SUMMARY

| Feature | Status | Priority | Recommendation |
|---------|--------|----------|---|
| Device Authentication | ❌ Unused | Low | Remove or implement in holderapp |
| DID Auth Challenge | ❌ Unused | Low | Archive as experimental |
| National ID Integration | ❌ Unused | Medium | Keep for future, integrate when provider available |
| Bulk Credential Upload | 🟡 Unclear | High | Clarify and implement UI if needed |
| Credential Status Lists | 🟡 Partial | Low | Document current usage |
| Bulk Verification | 🟡 Unclear | High | Clarify and implement UI if needed |
| Verification Trends Analytics | ❌ Unused | Low | Implement if analytics dashboard needed |
| Admin Organization Management | ❌ Unused | Medium | Consolidate with main admin endpoints |
| User Suspension | ❌ Unused | Medium | Document or implement safe UI |
| Report Export | 🟡 Unclear | Medium | Verify and test |
| Admin 2FA | 🟡 Unclear | Medium | Implement comprehensive UI |
| Credential Audit Logs | ❌ Unused | Medium | Add to issuer/holder portals |
| Edge Case Testing | ❌ Untested | High | Create comprehensive test suite |

---

**END OF ANALYSIS**

This document provides a detailed inventory of advanced features, edge cases, and unused functionality that could enhance or simplify the system.

For comprehensive endpoint mapping, see: `BACKEND_COMPLETE_INVENTORY.md`
For detailed cross-references, see: `BACKEND_ENDPOINTS_DETAILED_CROSSREF.md`
