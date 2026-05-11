# Implementation Tasks: Credential Model & Lifecycle - Explicit Wallet Binding

## Phase 1: Schema Migration & Data Preparation

### 1.1 Create Django Migration - Add Wallet Field

**Task**: Create a Django migration that adds the `wallet` field to the Credential model.

**Subtasks**:
- [ ] 1.1.1 Create migration file `0003_credential_add_wallet.py`
- [ ] 1.1.2 Add wallet ForeignKey field (nullable, indexed)
- [ ] 1.1.3 Run migration on dev database
- [ ] 1.1.4 Verify schema change in database
- [ ] 1.1.5 Update Credential model class definition

**Acceptance Criteria**:
- Migration file exists and is syntactically correct
- wallet field is added to credentials table
- wallet field is indexed
- wallet field is nullable (for transition period)
- Existing tests pass after migration

---

### 1.2 Create Django Migration - Backfill Wallet Bindings

**Task**: Create a data migration that backfills wallet_id for existing credentials.

**Subtasks**:
- [ ] 1.2.1 Create migration file `0004_credential_backfill_wallet.py`
- [ ] 1.2.2 Implement backfill logic: holder_did → DID → Wallet resolution
- [ ] 1.2.3 Add batch processing (1000 credentials per batch)
- [ ] 1.2.4 Add logging for unresolved credentials
- [ ] 1.2.5 Test migration on dev database with sample data
- [ ] 1.2.6 Verify all credentials have wallet_id after migration
- [ ] 1.2.7 Document any orphaned credentials found

**Acceptance Criteria**:
- Migration file exists and is syntactically correct
- All credentials with valid holder_did are assigned wallet_id
- Unresolved credentials are logged
- Migration completes in < 1 minute on dev database
- No data corruption or duplicate assignments

---

### 1.3 Create Django Migration - Make Wallet Field NOT NULL

**Task**: Create a migration that enforces NOT NULL constraint on wallet field.

**Subtasks**:
- [ ] 1.3.1 Create migration file `0005_credential_wallet_not_null.py`
- [ ] 1.3.2 Add NOT NULL constraint to wallet field
- [ ] 1.3.3 Run migration on dev database
- [ ] 1.3.4 Verify constraint is enforced
- [ ] 1.3.5 Test that new credentials require wallet_id

**Acceptance Criteria**:
- Migration file exists and is syntactically correct
- wallet field is NOT NULL in database
- Constraint is enforced at database level
- Existing tests pass after migration

---

## Phase 2: Issuance Service Updates

### 2.1 Update IssuanceService - Resolve Holder Wallet

**Task**: Update IssuanceService to resolve holder's active wallet before creating credential.

**Subtasks**:
- [ ] 2.1.1 Add method `_resolve_holder_wallet(holder)` to IssuanceService
- [ ] 2.1.2 Implement wallet resolution logic (similar to DID resolution)
- [ ] 2.1.3 Validate wallet has active DID
- [ ] 2.1.4 Handle case where holder has no active wallet (raise error)
- [ ] 2.1.5 Add unit tests for wallet resolution
- [ ] 2.1.6 Test error handling for missing wallet

**Acceptance Criteria**:
- Method exists and is called during issuance
- Wallet is resolved correctly for valid holders
- Error is raised if holder has no active wallet
- Error is raised if wallet has no active DID
- Unit tests pass

---

### 2.2 Update IssuanceService - Bind Credential to Wallet

**Task**: Update IssuanceService.issue_credential() to bind credential to wallet.

**Subtasks**:
- [ ] 2.2.1 Call `_resolve_holder_wallet()` in `issue_credential()`
- [ ] 2.2.2 Pass wallet to `Credential.objects.create(wallet=wallet)`
- [ ] 2.2.3 Validate credential.holder_did matches a DID in wallet
- [ ] 2.2.4 Ensure binding is atomic with credential creation
- [ ] 2.2.5 Update existing tests to verify wallet binding
- [ ] 2.2.6 Add integration tests for issuance with wallet binding

**Acceptance Criteria**:
- Credential.wallet is set during issuance
- Credential.holder_did matches a DID in the wallet
- Issuance is atomic (credential and binding succeed/fail together)
- Existing issuance tests pass
- New tests verify wallet binding

---

### 2.3 Update IssuanceService - Handle Request-Based Issuance

**Task**: Ensure request-based issuance also binds credentials to wallet.

**Subtasks**:
- [ ] 2.3.1 Verify wallet resolution works for request-based issuance
- [ ] 2.3.2 Test issuance from CredentialRequest with wallet binding
- [ ] 2.3.3 Verify idempotency: re-issuing same request returns same credential
- [ ] 2.3.4 Add tests for request-based issuance with wallet binding

**Acceptance Criteria**:
- Request-based issuance binds credential to wallet
- Idempotency is preserved
- Tests pass

---

## Phase 3: Query Pattern Implementation

### 3.1 Add Credential Query Manager Methods

**Task**: Add custom manager methods to Credential model for wallet-scoped queries.

**Subtasks**:
- [ ] 3.1.1 Create custom QuerySet class with wallet-scoped methods
- [ ] 3.1.2 Add method `by_wallet(wallet_id)` - get all credentials for wallet
- [ ] 3.1.3 Add method `by_wallet_and_status(wallet_id, status)` - filtered by status
- [ ] 3.1.4 Add method `by_wallet_and_type(wallet_id, type_id)` - filtered by type
- [ ] 3.1.5 Add method `count_by_wallet(wallet_id)` - count credentials
- [ ] 3.1.6 Add unit tests for each query method
- [ ] 3.1.7 Verify queries use indexes and are efficient

**Acceptance Criteria**:
- Query methods exist and are callable
- Queries return correct results
- Queries use indexes (verified with EXPLAIN PLAN)
- Unit tests pass

---

### 3.2 Update Credential Model - Add Indexes

**Task**: Add database indexes for wallet-scoped queries.

**Subtasks**:
- [ ] 3.2.1 Add index on (wallet, status)
- [ ] 3.2.2 Add index on (wallet, credential_type, status)
- [ ] 3.2.3 Create migration for new indexes
- [ ] 3.2.4 Run migration on dev database
- [ ] 3.2.5 Verify indexes are created in database
- [ ] 3.2.6 Test query performance with indexes

**Acceptance Criteria**:
- Indexes are created in database
- Queries use indexes (verified with EXPLAIN PLAN)
- Query performance is acceptable (< 100ms)

---

### 3.3 Update Holder App - Fetch Credentials by Wallet

**Task**: Update holder app to fetch credentials by wallet_id instead of holder_did.

**Subtasks**:
- [ ] 3.3.1 Update credential list API endpoint to accept wallet_id parameter
- [ ] 3.3.2 Update credential list query to use wallet-scoped query
- [ ] 3.3.3 Update holder app to pass wallet_id to API
- [ ] 3.3.4 Test credential fetching in holder app
- [ ] 3.3.5 Verify credentials are displayed correctly

**Acceptance Criteria**:
- API endpoint accepts wallet_id parameter
- Credentials are fetched by wallet_id
- Holder app displays credentials correctly
- Tests pass

---

## Phase 4: Device Recovery Updates

### 4.1 Update Device Recovery Flow - Preserve Wallet

**Task**: Update device recovery to preserve credential-wallet bindings.

**Subtasks**:
- [ ] 4.1.1 Review current device recovery flow in device_service.py
- [ ] 4.1.2 Update recovery to resolve holder's active wallet
- [ ] 4.1.3 Update recovery to query credentials by wallet_id
- [ ] 4.1.4 Ensure credentials are synced with wallet context
- [ ] 4.1.5 Test device recovery with wallet binding
- [ ] 4.1.6 Verify credentials remain accessible after recovery

**Acceptance Criteria**:
- Device recovery resolves holder's active wallet
- Credentials are queried by wallet_id
- Credentials remain accessible after recovery
- Tests pass

---

### 4.2 Update Device Recovery - Handle DID Changes

**Task**: Ensure device recovery works even if holder's DID changes.

**Subtasks**:
- [ ] 4.2.1 Test device recovery with DID rotation
- [ ] 4.2.2 Verify credentials are accessible with new DID
- [ ] 4.2.3 Verify wallet binding is preserved across DID changes
- [ ] 4.2.4 Add tests for DID rotation during recovery

**Acceptance Criteria**:
- Device recovery works with DID changes
- Credentials remain accessible with new DID
- Wallet binding is preserved
- Tests pass

---

## Phase 5: Verification Engine Updates

### 5.1 Update Verification Engine - Validate Wallet Ownership

**Task**: Update verification engine to check wallet ownership before accepting presentations.

**Subtasks**:
- [ ] 5.1.1 Locate verification engine code (likely in verification/services/)
- [ ] 5.1.2 Add wallet ownership validation step
- [ ] 5.1.3 Check credential.wallet is set
- [ ] 5.1.4 Check credential.wallet.is_active is True
- [ ] 5.1.5 Fail verification if wallet is inactive
- [ ] 5.1.6 Include wallet_id in verification result
- [ ] 5.1.7 Add unit tests for wallet ownership validation
- [ ] 5.1.8 Add integration tests for verification with wallet binding

**Acceptance Criteria**:
- Verification checks wallet ownership
- Verification fails if wallet is inactive
- Verification result includes wallet_id
- Tests pass

---

### 5.2 Update Verification Engine - Handle Legacy Credentials

**Task**: Ensure verification engine handles credentials without wallet binding (during transition).

**Subtasks**:
- [ ] 5.2.1 Add fallback logic for credentials with NULL wallet
- [ ] 5.2.2 Resolve wallet from holder_did if wallet is NULL
- [ ] 5.2.3 Log warning if wallet resolution is needed
- [ ] 5.2.4 Test verification with legacy credentials
- [ ] 5.2.5 Verify fallback logic works correctly

**Acceptance Criteria**:
- Verification works with legacy credentials
- Wallet is resolved from holder_did if needed
- Warnings are logged
- Tests pass

---

### 5.3 Update Verification Result - Include Wallet Context

**Task**: Update VerificationResult model to include wallet context.

**Subtasks**:
- [ ] 5.3.1 Add wallet_id field to VerificationResult (optional, for audit trail)
- [ ] 5.3.2 Update verification engine to set wallet_id in result
- [ ] 5.3.3 Update verification result serializer
- [ ] 5.3.4 Test verification result includes wallet context
- [ ] 5.3.5 Update verifier app to display wallet context if needed

**Acceptance Criteria**:
- VerificationResult includes wallet_id
- Verification engine sets wallet_id
- Tests pass

---

## Phase 6: Testing & Validation

### 6.1 Unit Tests - Credential Model

**Task**: Write unit tests for Credential model with wallet binding.

**Subtasks**:
- [ ] 6.1.1 Test credential creation with wallet binding
- [ ] 6.1.2 Test credential immutability is preserved
- [ ] 6.1.3 Test wallet cascade delete
- [ ] 6.1.4 Test query methods (by_wallet, by_wallet_and_status, etc.)
- [ ] 6.1.5 Test error handling (missing wallet, inactive wallet)
- [ ] 6.1.6 Achieve 100% code coverage for wallet binding logic

**Acceptance Criteria**:
- All tests pass
- Code coverage >= 95%

---

### 6.2 Integration Tests - Issuance to Verification

**Task**: Write end-to-end integration tests for issuance, storage, and verification.

**Subtasks**:
- [ ] 6.2.1 Test end-to-end issuance with wallet binding
- [ ] 6.2.2 Test credential is queryable by wallet_id after issuance
- [ ] 6.2.3 Test verification validates wallet ownership
- [ ] 6.2.4 Test verification fails if wallet is inactive
- [ ] 6.2.5 Test device recovery preserves credentials
- [ ] 6.2.6 Test DID rotation doesn't affect credential accessibility

**Acceptance Criteria**:
- All integration tests pass
- End-to-end flows work correctly

---

### 6.3 Property-Based Tests - Correctness Properties

**Task**: Write property-based tests to verify correctness properties.

**Subtasks**:
- [ ] 6.3.1 Write property test: Ownership Determinism
- [ ] 6.3.2 Write property test: Wallet Cascade Integrity
- [ ] 6.3.3 Write property test: Query Consistency
- [ ] 6.3.4 Write property test: Verification Determinism
- [ ] 6.3.5 Write property test: Recovery Transparency
- [ ] 6.3.6 Run property tests with hypothesis library
- [ ] 6.3.7 Verify all properties hold

**Acceptance Criteria**:
- All property tests pass
- Properties are verified with 1000+ test cases

---

### 6.4 Performance Tests - Query & Migration

**Task**: Write performance tests to verify query and migration performance.

**Subtasks**:
- [ ] 6.4.1 Write performance test: Query by wallet_id (< 100ms)
- [ ] 6.4.2 Write performance test: Query by wallet + status (< 100ms)
- [ ] 6.4.3 Write performance test: Query by wallet + type (< 100ms)
- [ ] 6.4.4 Write performance test: Migration performance (< 5 min for 1M)
- [ ] 6.4.5 Run performance tests on dev database
- [ ] 6.4.6 Verify performance meets requirements

**Acceptance Criteria**:
- All performance tests pass
- Query performance < 100ms
- Migration performance < 5 minutes for 1M credentials

---

### 6.5 Migration Testing - Backfill Validation

**Task**: Test backfill migration on realistic data.

**Subtasks**:
- [ ] 6.5.1 Create test database with 10k+ credentials
- [ ] 6.5.2 Run backfill migration
- [ ] 6.5.3 Verify all credentials have wallet_id
- [ ] 6.5.4 Verify no data corruption
- [ ] 6.5.5 Verify migration is idempotent
- [ ] 6.5.6 Test rollback scenario

**Acceptance Criteria**:
- Migration completes successfully
- All credentials have wallet_id
- No data corruption
- Migration is idempotent

---

## Phase 7: Documentation & Deployment

### 7.1 Update API Documentation

**Task**: Update API documentation to reflect wallet binding.

**Subtasks**:
- [ ] 7.1.1 Document credential list endpoint with wallet_id parameter
- [ ] 7.1.2 Document wallet-scoped query patterns
- [ ] 7.1.3 Document verification result includes wallet_id
- [ ] 7.1.4 Add examples for wallet-scoped queries
- [ ] 7.1.5 Update API schema/OpenAPI spec

**Acceptance Criteria**:
- API documentation is updated
- Examples are clear and correct

---

### 7.2 Update Developer Documentation

**Task**: Update developer documentation for wallet binding.

**Subtasks**:
- [ ] 7.2.1 Document schema changes (wallet FK)
- [ ] 7.2.2 Document issuance flow with wallet binding
- [ ] 7.2.3 Document query patterns
- [ ] 7.2.4 Document device recovery flow
- [ ] 7.2.5 Document verification flow with wallet ownership check
- [ ] 7.2.6 Document migration strategy

**Acceptance Criteria**:
- Developer documentation is complete
- Examples are clear and correct

---

### 7.3 Create Deployment Guide

**Task**: Create deployment guide for wallet binding feature.

**Subtasks**:
- [ ] 7.3.1 Document pre-deployment checklist
- [ ] 7.3.2 Document migration steps (Phase 1, 2, 3)
- [ ] 7.3.3 Document rollback procedure
- [ ] 7.3.4 Document monitoring/alerting for migration
- [ ] 7.3.5 Document post-deployment validation
- [ ] 7.3.6 Create runbook for common issues

**Acceptance Criteria**:
- Deployment guide is complete
- Steps are clear and testable

---

### 7.4 Code Review & Merge

**Task**: Prepare code for review and merge to main branch.

**Subtasks**:
- [ ] 7.4.1 Ensure all tests pass
- [ ] 7.4.2 Ensure code coverage >= 95%
- [ ] 7.4.3 Ensure no linting errors
- [ ] 7.4.4 Create pull request with clear description
- [ ] 7.4.5 Address code review feedback
- [ ] 7.4.6 Merge to main branch

**Acceptance Criteria**:
- All tests pass
- Code coverage >= 95%
- No linting errors
- PR is approved and merged

---

## Summary

| Phase | Task | Subtasks | Status |
|-------|------|----------|--------|
| 1 | Schema Migration | 3 tasks, 15 subtasks | Not Started |
| 2 | Issuance Service | 3 tasks, 11 subtasks | Not Started |
| 3 | Query Patterns | 3 tasks, 16 subtasks | Not Started |
| 4 | Device Recovery | 2 tasks, 8 subtasks | Not Started |
| 5 | Verification Engine | 3 tasks, 15 subtasks | Not Started |
| 6 | Testing & Validation | 5 tasks, 27 subtasks | Not Started |
| 7 | Documentation | 4 tasks, 18 subtasks | Not Started |
| **Total** | **23 tasks** | **110 subtasks** | **Not Started** |

---

## Execution Order

1. **Phase 1**: Schema Migration & Data Preparation (foundation)
2. **Phase 2**: Issuance Service Updates (new credentials)
3. **Phase 3**: Query Pattern Implementation (credential access)
4. **Phase 4**: Device Recovery Updates (recovery flow)
5. **Phase 5**: Verification Engine Updates (verification flow)
6. **Phase 6**: Testing & Validation (quality assurance)
7. **Phase 7**: Documentation & Deployment (release)

---

## Risk Mitigation

### Risk: Migration Fails on Production Data

**Mitigation**:
- Test migration on realistic data (10k+ credentials)
- Implement batch processing to avoid memory issues
- Log all assignments for audit trail
- Create rollback procedure

### Risk: Query Performance Degrades

**Mitigation**:
- Add indexes before deploying code
- Run performance tests before deployment
- Monitor query performance in production
- Have rollback plan if performance is unacceptable

### Risk: Verification Breaks for Legacy Credentials

**Mitigation**:
- Implement fallback logic for NULL wallet
- Test verification with legacy credentials
- Gradual rollout: backfill first, then enforce NOT NULL

### Risk: Device Recovery Breaks

**Mitigation**:
- Test device recovery with wallet binding
- Test DID rotation during recovery
- Have rollback plan if recovery is broken

---

## Success Criteria

- [ ] All 110 subtasks are completed
- [ ] All tests pass (unit, integration, property-based, performance)
- [ ] Code coverage >= 95%
- [ ] Query performance < 100ms
- [ ] Migration performance < 5 minutes for 1M credentials
- [ ] No data corruption during migration
- [ ] Device recovery works with wallet binding
- [ ] Verification validates wallet ownership
- [ ] Documentation is complete
- [ ] Feature is deployed to production
