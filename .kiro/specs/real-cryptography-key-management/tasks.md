# Implementation Tasks: Real Cryptography & Key Management

## Phase 1: Key Generation Service (Backend)

### Task 1.1: Create KeyGenerationService class
- **Requirement**: FR1, FR2, FR3, FR4
- **File**: `backend2/common/crypto_utils.py` (replace placeholder)
- **Subtasks**:
  - [ ] Import cryptography library (Ed25519PrivateKey)
  - [ ] Implement generate_ed25519_keypair() method
  - [ ] Implement generate_issuer_keypair() method
  - [ ] Implement generate_holder_keypair() method
  - [ ] Implement generate_recovery_seed() method
  - [ ] Implement derive_keypair_from_seed() method
  - [ ] Add docstrings with preconditions/postconditions
  - [ ] Add error handling for invalid inputs
  - [ ] Add logging for key generation events
  - [ ] Write unit tests (>95% coverage)

### Task 1.2: Create StoredKey model
- **Requirement**: DR1
- **File**: `backend2/common/models.py` (new file or existing)
- **Subtasks**:
  - [ ] Define StoredKey Django model
  - [ ] Add fields: key_id, key_type, owner_user, owner_organization
  - [ ] Add fields: encrypted_private_key, public_key
  - [ ] Add fields: is_active, rotated_at, purpose, metadata
  - [ ] Add fields: created_at, created_by
  - [ ] Add database indexes on (owner_user, is_active), (owner_organization, is_active), (key_id)
  - [ ] Add Meta class with db_table and ordering
  - [ ] Create migration file
  - [ ] Write model tests

### Task 1.3: Create KeyStorageService class
- **Requirement**: FR5, FR6, FR7, FR8
- **File**: `backend2/common/key_storage.py` (new file)
- **Subtasks**:
  - [ ] Import Django encryption utilities (Fernet)
  - [ ] Implement store_private_key() method
  - [ ] Implement retrieve_private_key() method
  - [ ] Implement delete_private_key() method
  - [ ] Implement rotate_private_key() method
  - [ ] Implement list_keys_for_owner() method
  - [ ] Implement get_active_key() method
  - [ ] Add encryption/decryption using Django SECRET_KEY
  - [ ] Add error handling for decryption failures
  - [ ] Add logging for all operations
  - [ ] Write unit tests (>95% coverage)

## Phase 2: Signature Service (Backend)

### Task 2.1: Create SignatureService class
- **Requirement**: FR9, FR10, FR11, FR12, FR13, FR14, FR15
- **File**: `backend2/common/signature_service.py` (new file)
- **Subtasks**:
  - [ ] Import PyJWT library
  - [ ] Import cryptography library (Ed25519)
  - [ ] Implement sign_credential() method
  - [ ] Implement sign_presentation() method
  - [ ] Implement verify_credential_signature() method
  - [ ] Implement verify_presentation_signature() method
  - [ ] Implement extract_jwt_payload() method
  - [ ] Implement get_jwt_header() method
  - [ ] Add JWT header construction (alg, kid, typ)
  - [ ] Add JWT payload construction (iss, iat, exp, nonce)
  - [ ] Add nonce validation logic
  - [ ] Add error handling for invalid JWTs
  - [ ] Add logging for all operations
  - [ ] Write unit tests (>95% coverage)

### Task 2.2: Create SignatureAuditLog model
- **Requirement**: DR2, NFR3
- **File**: `backend2/audit/models/signature_audit.py` (new file)
- **Subtasks**:
  - [ ] Define SignatureAuditLog Django model
  - [ ] Add fields: operation, key_id, key_type, subject_type, subject_id
  - [ ] Add fields: success, error_message, actor, ip_address, user_agent
  - [ ] Add fields: created_at
  - [ ] Add database indexes on (key_id, created_at), (subject_id, created_at)
  - [ ] Add Meta class with db_table and ordering
  - [ ] Create migration file
  - [ ] Write model tests

### Task 2.3: Integrate SignatureService with audit logging
- **Requirement**: NFR3
- **File**: `backend2/common/signature_service.py`
- **Subtasks**:
  - [ ] Import SignatureAuditLog model
  - [ ] Add audit logging to sign_credential()
  - [ ] Add audit logging to sign_presentation()
  - [ ] Add audit logging to verify_credential_signature()
  - [ ] Add audit logging to verify_presentation_signature()
  - [ ] Log operation, key_id, subject_id, success, timestamp, actor
  - [ ] Handle audit logging errors gracefully
  - [ ] Write integration tests

## Phase 3: Credential Signing Integration (Backend)

### Task 3.1: Update IssuanceService to sign credentials
- **Requirement**: IR2
- **File**: `backend2/credentials/services/issuance_service.py`
- **Subtasks**:
  - [ ] Import SignatureService
  - [ ] Update issue_credential() to call sign_credential()
  - [ ] Store signed JWT in credential.jwt field
  - [ ] Verify credential signature before storage
  - [ ] Make signing atomic with credential creation
  - [ ] Add error handling for signing failures
  - [ ] Add logging for signing events
  - [ ] Update existing tests to verify signatures
  - [ ] Write new tests for signing integration

### Task 3.2: Update Credential model to store JWT
- **Requirement**: IR2
- **File**: `backend2/credentials/models/credentials.py`
- **Subtasks**:
  - [ ] Add jwt field to Credential model (TextField)
  - [ ] Add issuer_public_key field (TextField)
  - [ ] Add signature_verified field (BooleanField)
  - [ ] Add signature_verified_at field (DateTimeField)
  - [ ] Create migration file
  - [ ] Update model tests

### Task 3.3: Create CredentialSigningService
- **Requirement**: IR2
- **File**: `backend2/credentials/services/credential_signing.py` (new file)
- **Subtasks**:
  - [ ] Implement sign_and_store_credential() method
  - [ ] Implement verify_stored_credential() method
  - [ ] Integrate with DID resolution for public key retrieval
  - [ ] Add error handling for signing/verification failures
  - [ ] Add logging for all operations
  - [ ] Write unit tests (>95% coverage)

## Phase 4: Presentation Signing Integration (Backend)

### Task 4.1: Create PresentationSigningService
- **Requirement**: IR3
- **File**: `backend2/credentials/services/presentation_signing.py` (new file)
- **Subtasks**:
  - [ ] Implement sign_presentation() method
  - [ ] Implement verify_presentation() method
  - [ ] Add nonce validation logic
  - [ ] Integrate with DID resolution for public key retrieval
  - [ ] Add error handling for signing/verification failures
  - [ ] Add logging for all operations
  - [ ] Write unit tests (>95% coverage)

### Task 4.2: Update VerificationEngine to verify presentations
- **Requirement**: IR3
- **File**: `backend2/credentials/services/verification_service.py`
- **Subtasks**:
  - [ ] Import PresentationSigningService
  - [ ] Update verification flow to call verify_presentation()
  - [ ] Verify presentation signature before processing
  - [ ] Verify nonce matches verification request
  - [ ] Add presentation signature verification to verification result
  - [ ] Add error handling for verification failures
  - [ ] Add logging for verification events
  - [ ] Update existing tests to verify presentations
  - [ ] Write new tests for presentation verification

### Task 4.3: Update VerificationRequest model for nonce
- **Requirement**: FR13
- **File**: `backend2/credentials/models/requests.py`
- **Subtasks**:
  - [ ] Add nonce field to VerificationRequest model (CharField)
  - [ ] Add nonce_generated_at field (DateTimeField)
  - [ ] Add nonce_used_at field (DateTimeField, nullable)
  - [ ] Create migration file
  - [ ] Update model tests

## Phase 5: Mobile Integration (Holder App)

### Task 5.1: Generate holder keypair during wallet registration
- **Requirement**: FR3, IR4
- **File**: `holderapp/src/services/auth/walletSetup.ts`
- **Subtasks**:
  - [ ] Import cryptography library (react-native-crypto or similar)
  - [ ] Generate Ed25519 keypair during wallet registration
  - [ ] Store private key in secure enclave (SecureStore)
  - [ ] Store public key in wallet metadata
  - [ ] Generate recovery seed
  - [ ] Display recovery seed to user
  - [ ] Verify recovery seed backup
  - [ ] Add error handling for key generation failures
  - [ ] Add logging for key generation events
  - [ ] Write unit tests

### Task 5.2: Sign presentations on mobile
- **Requirement**: FR10, IR4
- **File**: `holderapp/src/services/credentials/presentationSigning.ts` (new file)
- **Subtasks**:
  - [ ] Implement sign_presentation() method
  - [ ] Retrieve private key from secure enclave
  - [ ] Create JWT with presentation payload
  - [ ] Include nonce in presentation
  - [ ] Add error handling for signing failures
  - [ ] Add logging for signing events
  - [ ] Write unit tests

### Task 5.3: Verify credential signatures on mobile
- **Requirement**: FR11, IR4
- **File**: `holderapp/src/services/credentials/credentialVerification.ts` (new file)
- **Subtasks**:
  - [ ] Implement verify_credential_signature() method
  - [ ] Retrieve issuer public key from credential
  - [ ] Verify JWT signature
  - [ ] Add error handling for verification failures
  - [ ] Add logging for verification events
  - [ ] Write unit tests

### Task 5.4: Implement recovery seed backup and restore
- **Requirement**: FR4, IR4
- **File**: `holderapp/src/services/auth/walletRecovery.ts` (new file)
- **Subtasks**:
  - [ ] Implement backup_recovery_seed() method
  - [ ] Implement restore_from_recovery_seed() method
  - [ ] Convert seed to BIP-39 mnemonic
  - [ ] Derive keypair from recovery seed
  - [ ] Verify recovered keypair matches original
  - [ ] Add error handling for recovery failures
  - [ ] Add logging for recovery events
  - [ ] Write unit tests

## Phase 6: Web Integration (Web Frontend)

### Task 6.1: Display credential signatures in credential detail
- **Requirement**: FR9
- **File**: `web/src/screens/Credentials/CredentialDetail.tsx`
- **Subtasks**:
  - [ ] Display credential JWT in credential detail
  - [ ] Display issuer signature status
  - [ ] Display signature verification timestamp
  - [ ] Add button to verify signature
  - [ ] Show verification result to user
  - [ ] Add error handling for verification failures
  - [ ] Write component tests

### Task 6.2: Display presentation signatures in verification result
- **Requirement**: FR10
- **File**: `web/src/screens/Verification/VerificationResult.tsx`
- **Subtasks**:
  - [ ] Display presentation JWT in verification result
  - [ ] Display holder signature status
  - [ ] Display nonce verification status
  - [ ] Display signature verification timestamp
  - [ ] Show verification result to user
  - [ ] Add error handling for verification failures
  - [ ] Write component tests

## Phase 7: Testing & Validation

### Task 7.1: Unit tests for KeyGenerationService
- **Requirement**: FR1-FR4, NFR1
- **File**: `backend2/tests/test_key_generation.py` (new file)
- **Subtasks**:
  - [ ] Test generate_ed25519_keypair()
  - [ ] Test generate_issuer_keypair()
  - [ ] Test generate_holder_keypair()
  - [ ] Test generate_recovery_seed()
  - [ ] Test derive_keypair_from_seed()
  - [ ] Test key format (PEM)
  - [ ] Test key sizes (32 bytes public, 64 bytes private)
  - [ ] Test deterministic derivation
  - [ ] Test error handling
  - [ ] Achieve >95% coverage

### Task 7.2: Unit tests for KeyStorageService
- **Requirement**: FR5-FR8, NFR1
- **File**: `backend2/tests/test_key_storage.py` (new file)
- **Subtasks**:
  - [ ] Test store_private_key()
  - [ ] Test retrieve_private_key()
  - [ ] Test delete_private_key()
  - [ ] Test rotate_private_key()
  - [ ] Test list_keys_for_owner()
  - [ ] Test get_active_key()
  - [ ] Test encryption/decryption
  - [ ] Test access control
  - [ ] Test error handling
  - [ ] Achieve >95% coverage

### Task 7.3: Unit tests for SignatureService
- **Requirement**: FR9-FR15, NFR1
- **File**: `backend2/tests/test_signature_service.py` (new file)
- **Subtasks**:
  - [ ] Test sign_credential()
  - [ ] Test sign_presentation()
  - [ ] Test verify_credential_signature()
  - [ ] Test verify_presentation_signature()
  - [ ] Test extract_jwt_payload()
  - [ ] Test get_jwt_header()
  - [ ] Test nonce validation
  - [ ] Test signature determinism
  - [ ] Test signature non-forgery
  - [ ] Test error handling
  - [ ] Achieve >95% coverage

### Task 7.4: Integration tests for credential signing
- **Requirement**: IR2
- **File**: `backend2/tests/test_credential_signing_integration.py` (new file)
- **Subtasks**:
  - [ ] Test end-to-end credential issuance with signing
  - [ ] Test credential signature verification
  - [ ] Test key rotation doesn't invalidate old credentials
  - [ ] Test batch credential signing
  - [ ] Test error handling for signing failures
  - [ ] Test audit logging

### Task 7.5: Integration tests for presentation signing
- **Requirement**: IR3
- **File**: `backend2/tests/test_presentation_signing_integration.py` (new file)
- **Subtasks**:
  - [ ] Test end-to-end presentation creation with signing
  - [ ] Test presentation signature verification
  - [ ] Test nonce validation prevents replay
  - [ ] Test batch presentation verification
  - [ ] Test error handling for verification failures
  - [ ] Test audit logging

### Task 7.6: Property-based tests
- **Requirement**: NFR1
- **File**: `backend2/tests/test_crypto_properties.py` (new file)
- **Subtasks**:
  - [ ] Test signature determinism property
  - [ ] Test signature verification correctness property
  - [ ] Test signature non-forgery property
  - [ ] Test key rotation atomicity property
  - [ ] Test encryption at rest property
  - [ ] Use hypothesis library for property generation

### Task 7.7: Performance tests
- **Requirement**: NFR2
- **File**: `backend2/tests/test_crypto_performance.py` (new file)
- **Subtasks**:
  - [ ] Test key generation completes in <100ms
  - [ ] Test signing completes in <50ms
  - [ ] Test verification completes in <50ms
  - [ ] Test encryption/decryption completes in <10ms
  - [ ] Test batch operations scale linearly
  - [ ] Measure and report performance metrics

### Task 7.8: Security tests
- **Requirement**: NFR1, CR1, CR2, CR3
- **File**: `backend2/tests/test_crypto_security.py` (new file)
- **Subtasks**:
  - [ ] Test private keys never logged
  - [ ] Test private keys never exposed in errors
  - [ ] Test encryption uses correct algorithm
  - [ ] Test random number generation is secure
  - [ ] Test no hardcoded secrets in code
  - [ ] Test audit trail is complete

## Phase 8: Documentation & Deployment

### Task 8.1: Create API documentation
- **Requirement**: All
- **File**: `docs/crypto-api.md` (new file)
- **Subtasks**:
  - [ ] Document KeyGenerationService API
  - [ ] Document KeyStorageService API
  - [ ] Document SignatureService API
  - [ ] Document error codes and handling
  - [ ] Document security considerations
  - [ ] Document performance characteristics
  - [ ] Add code examples

### Task 8.2: Create deployment guide
- **Requirement**: All
- **File**: `docs/crypto-deployment.md` (new file)
- **Subtasks**:
  - [ ] Document database migrations
  - [ ] Document environment variables
  - [ ] Document key rotation procedure
  - [ ] Document key backup procedure
  - [ ] Document key recovery procedure
  - [ ] Document rollback procedure
  - [ ] Document monitoring and alerting

### Task 8.3: Create security guide
- **Requirement**: NFR1, CR1, CR2, CR3
- **File**: `docs/crypto-security.md` (new file)
- **Subtasks**:
  - [ ] Document key generation security
  - [ ] Document key storage security
  - [ ] Document signature security
  - [ ] Document audit logging
  - [ ] Document compliance requirements
  - [ ] Document threat model
  - [ ] Document incident response

### Task 8.4: Update README
- **Requirement**: All
- **File**: `README.md`
- **Subtasks**:
  - [ ] Add section on cryptography
  - [ ] Add section on key management
  - [ ] Add section on signature verification
  - [ ] Add links to detailed documentation
  - [ ] Add security considerations

## Summary

**Total Tasks**: 8 phases, 40+ subtasks
**Estimated Effort**: 80-100 hours
**Priority**: CRITICAL (blocks all other features)
**Dependencies**: None (foundational)
**Blockers**: None

**Key Milestones**:
1. Phase 1-2 complete: Core cryptography services ready
2. Phase 3-4 complete: Credential and presentation signing integrated
3. Phase 5-6 complete: Mobile and web integration complete
4. Phase 7 complete: All tests passing, >95% coverage
5. Phase 8 complete: Documentation and deployment ready

