e# Requirements: Credential Model & Lifecycle - Explicit Wallet Binding

## Functional Requirements

### FR1: Schema Extension - Credential Wallet Binding

**Requirement**: Add an explicit foreign key from Credential to Wallet model.

**Acceptance Criteria**:
- [ ] Credential model has a `wallet` field that references Wallet model
- [ ] The field uses CASCADE delete (credentials deleted when wallet is deleted)
- [ ] The field is indexed for query performance
- [ ] The field is NOT NULL after migration (nullable during transition)
- [ ] Existing code compiles and tests pass after schema change

**Rationale**: Explicit binding makes ownership deterministic and queryable.

---

### FR2: Issuance Flow - Wallet Binding at Creation

**Requirement**: When a credential is issued, it must be bound to the holder's active wallet.

**Acceptance Criteria**:
- [ ] IssuanceService resolves holder's active wallet before creating credential
- [ ] Credential.wallet is set to the resolved wallet at creation time
- [ ] Issuance fails if holder has no active wallet
- [ ] Issuance fails if holder's wallet has no active DID
- [ ] Credential.holder_did matches a DID in the bound wallet
- [ ] Issuance is atomic: credential and wallet binding succeed or fail together
- [ ] Existing issuance tests pass with wallet binding

**Rationale**: Binding at issuance ensures all new credentials have wallet ownership.

---

### FR3: Credential Query Patterns - Wallet-Scoped Access

**Requirement**: Provide efficient query patterns to retrieve credentials by wallet.

**Acceptance Criteria**:
- [ ] Query by wallet_id returns all credentials for that wallet
- [ ] Query by wallet_id + status returns filtered credentials
- [ ] Query by wallet_id + credential_type returns filtered credentials
- [ ] Queries use indexes and execute in O(log n) time
- [ ] Query results are consistent with holder_did-based queries (for active wallets)
- [ ] Holder app can fetch credentials by wallet_id efficiently

**Rationale**: Wallet-scoped queries enable device recovery and credential listing.

---

### FR4: Device Recovery - Wallet Preservation

**Requirement**: Device recovery must preserve credential-wallet bindings.

**Acceptance Criteria**:
- [ ] Device recovery resolves holder's active wallet
- [ ] Credentials are queried by wallet_id (not holder_did)
- [ ] Credentials remain accessible after device recovery
- [ ] Device recovery does not modify credential.wallet_id
- [ ] Device recovery works even if holder's DID changes
- [ ] Existing device recovery tests pass with wallet binding

**Rationale**: Wallet is the stable identity across device recovery; DIDs may change.

---

### FR5: Verification Engine - Wallet Ownership Validation

**Requirement**: Verification engine must validate wallet ownership before accepting presentations.

**Acceptance Criteria**:
- [ ] Verification checks that credential.wallet is set
- [ ] Verification checks that credential.wallet.is_active is True
- [ ] Verification fails if wallet is inactive
- [ ] Verification fails if credential has no wallet binding
- [ ] Verification result includes wallet_id for audit trail
- [ ] Verification is deterministic: same presentation always succeeds or fails
- [ ] Existing verification tests pass with wallet ownership check

**Rationale**: Wallet ownership is the source of truth for credential validity.

---

### FR6: Migration - Backfill Existing Credentials

**Requirement**: Existing credentials must be backfilled with wallet bindings.

**Acceptance Criteria**:
- [ ] Migration resolves wallet for each existing credential via holder_did → DID → Wallet
- [ ] Migration processes credentials in batches to avoid memory issues
- [ ] Migration logs any credentials that cannot be resolved (orphaned DIDs)
- [ ] Migration is idempotent: running twice produces same result
- [ ] Migration completes in reasonable time (< 5 minutes for 1M credentials)
- [ ] All credentials have wallet_id set after migration
- [ ] Existing credentials remain queryable after migration

**Rationale**: Backfill ensures all credentials have wallet binding, enabling new query patterns.

---

### FR7: Migration - Column Constraint Enforcement

**Requirement**: After backfill, the wallet field must be NOT NULL.

**Acceptance Criteria**:
- [ ] Migration adds NOT NULL constraint to wallet field
- [ ] Constraint is enforced at database level
- [ ] New credentials cannot be created without wallet_id
- [ ] Existing code cannot bypass wallet binding requirement

**Rationale**: NOT NULL constraint prevents accidental creation of unbound credentials.

---

## Non-Functional Requirements

### NFR1: Query Performance

**Requirement**: Wallet-scoped credential queries must be efficient.

**Acceptance Criteria**:
- [ ] Query by wallet_id executes in < 100ms for 1M credentials
- [ ] Query by wallet_id + status executes in < 100ms
- [ ] Query by wallet_id + type executes in < 100ms
- [ ] Indexes are created on (wallet, status) and (wallet, type, status)
- [ ] No full table scans for wallet-scoped queries

**Rationale**: Holder app must fetch credentials quickly for responsive UI.

---

### NFR2: Migration Performance

**Requirement**: Backfill migration must complete in reasonable time.

**Acceptance Criteria**:
- [ ] Migration processes 10k credentials per second
- [ ] Migration uses batch processing to avoid memory issues
- [ ] Migration completes in < 5 minutes for 1M credentials
- [ ] Migration does not lock tables for extended periods
- [ ] Database remains responsive during migration

**Rationale**: Minimize downtime during deployment.

---

### NFR3: Storage Efficiency

**Requirement**: Wallet binding must not significantly increase storage.

**Acceptance Criteria**:
- [ ] wallet_id field uses UUID (16 bytes)
- [ ] Additional storage per credential: ~16 bytes
- [ ] Total storage increase for 1M credentials: ~16 MB
- [ ] No unnecessary data duplication

**Rationale**: Minimize database size growth.

---

### NFR4: Backward Compatibility

**Requirement**: Changes must not break existing code during transition.

**Acceptance Criteria**:
- [ ] wallet field is nullable during Phase 1 (add column)
- [ ] Existing code continues to work with nullable wallet
- [ ] Existing queries by holder_did continue to work
- [ ] Verification engine works with both old and new credentials during transition
- [ ] No breaking changes to API contracts

**Rationale**: Enable gradual rollout without downtime.

---

## Data Integrity Requirements

### DIR1: Ownership Determinism

**Requirement**: Credential ownership must be deterministic and unambiguous.

**Acceptance Criteria**:
- [ ] Each credential has exactly one wallet owner
- [ ] Ownership is determined by credential.wallet_id
- [ ] Ownership is independent of holder_did
- [ ] Ownership is independent of device state
- [ ] Ownership cannot be changed after issuance

**Rationale**: Deterministic ownership enables reliable verification and recovery.

---

### DIR2: Cascade Integrity

**Requirement**: Wallet deletion must cascade to credentials.

**Acceptance Criteria**:
- [ ] Deleting a wallet deletes all its credentials
- [ ] No orphaned credentials exist after wallet deletion
- [ ] Cascade is enforced at database level (ON DELETE CASCADE)
- [ ] Cascade is tested and verified

**Rationale**: Maintain referential integrity.

---

### DIR3: Query Consistency

**Requirement**: Wallet-based queries must be consistent with DID-based queries.

**Acceptance Criteria**:
- [ ] Query by wallet_id returns same credentials as query by holder_did (for active wallets)
- [ ] Query results are consistent across multiple executions
- [ ] No race conditions in query execution
- [ ] Consistency is maintained during concurrent updates

**Rationale**: Enable reliable credential discovery.

---

## Security Requirements

### SR1: Ownership Validation

**Requirement**: Verification engine must validate wallet ownership.

**Acceptance Criteria**:
- [ ] Verification checks credential.wallet is set
- [ ] Verification checks credential.wallet.is_active
- [ ] Verification fails if wallet is inactive
- [ ] Verification fails if credential has no wallet binding
- [ ] Verification cannot be bypassed

**Rationale**: Prevent unauthorized credential presentation.

---

### SR2: Wallet Compromise Mitigation

**Requirement**: Wallet compromise must not enable unauthorized credential access.

**Acceptance Criteria**:
- [ ] Wallet is tied to User account
- [ ] User authentication is required to access wallet
- [ ] Device authentication validates proof-of-possession
- [ ] Credentials cannot be accessed without valid wallet context

**Rationale**: Limit blast radius of wallet compromise.

---

### SR3: DID Rotation Transparency

**Requirement**: DID rotation must not affect credential accessibility.

**Acceptance Criteria**:
- [ ] Holder can rotate DID without losing credentials
- [ ] Credentials remain accessible after DID rotation
- [ ] Verification works with rotated DIDs
- [ ] Wallet binding is independent of DID changes

**Rationale**: Enable DID rotation without credential loss.

---

### SR4: Migration Data Integrity

**Requirement**: Backfill migration must not corrupt data.

**Acceptance Criteria**:
- [ ] Migration validates holder_did → DID → Wallet chain
- [ ] Migration logs all assignments for audit trail
- [ ] Migration fails safely if validation fails
- [ ] Migration can be rolled back if needed
- [ ] No credentials are assigned to wrong wallet

**Rationale**: Maintain data integrity during migration.

---

## Acceptance Criteria Summary

| Requirement | Status | Notes |
|-------------|--------|-------|
| Schema extension | Pending | Add wallet FK to Credential |
| Issuance binding | Pending | Resolve wallet at issuance |
| Query patterns | Pending | Implement wallet-scoped queries |
| Device recovery | Pending | Preserve wallet bindings |
| Verification validation | Pending | Check wallet ownership |
| Backfill migration | Pending | Assign wallet to existing credentials |
| Constraint enforcement | Pending | Make wallet NOT NULL |
| Query performance | Pending | < 100ms for wallet queries |
| Migration performance | Pending | < 5 minutes for 1M credentials |
| Ownership determinism | Pending | Each credential has one owner |
| Cascade integrity | Pending | Wallet deletion cascades |
| Query consistency | Pending | Wallet queries consistent |
| Ownership validation | Pending | Verification checks wallet |
| Wallet compromise mitigation | Pending | User auth required |
| DID rotation transparency | Pending | Credentials survive DID rotation |
| Migration data integrity | Pending | No data corruption |
