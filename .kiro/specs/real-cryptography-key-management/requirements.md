# Requirements: Real Cryptography & Key Management

## Functional Requirements

### FR1: Ed25519 Key Generation

**Requirement**: The system must generate Ed25519 keypairs for issuers and holders.

**Acceptance Criteria**:
- [ ] KeyGenerationService.generate_ed25519_keypair() generates valid Ed25519 keypairs
- [ ] Generated public keys are 32 bytes
- [ ] Generated private keys are 64 bytes (seed + public key)
- [ ] Keys are in PEM format
- [ ] Key generation uses cryptographically secure random (os.urandom)
- [ ] Key generation completes in <100ms

**Rationale**: Ed25519 is the standard for modern credential systems. It provides 128-bit security level with small key sizes and fast operations.

### FR2: Issuer Key Generation

**Requirement**: Issuers must have a keypair for signing credentials.

**Acceptance Criteria**:
- [ ] KeyGenerationService.generate_issuer_keypair() generates keypair for organization
- [ ] Private key is immediately encrypted and stored
- [ ] Public key is returned for DID document
- [ ] Keypair generation is logged with organization ID
- [ ] Only accredited issuers can generate keys

**Rationale**: Issuers need a stable signing key that persists across credential issuances.

### FR3: Holder Key Generation

**Requirement**: Holders must have a keypair for signing presentations.

**Acceptance Criteria**:
- [ ] KeyGenerationService.generate_holder_keypair() generates keypair for wallet
- [ ] Private key is encrypted and stored securely
- [ ] Public key is used for DID document
- [ ] Keypair generation is logged with wallet ID
- [ ] Keypair is generated during wallet registration

**Rationale**: Holders need a signing key to prove ownership of presentations.

### FR4: Recovery Seed Generation

**Requirement**: Holders must be able to backup and recover their keypair.

**Acceptance Criteria**:
- [ ] KeyGenerationService.generate_recovery_seed() generates 32-byte seed
- [ ] Seed can be converted to BIP-39 mnemonic
- [ ] Keypair can be derived deterministically from seed
- [ ] Same seed always produces same keypair
- [ ] Seed is cryptographically secure random

**Rationale**: Device loss is inevitable. Recovery seeds allow holders to restore their wallet on a new device.

### FR5: Private Key Encryption at Rest

**Requirement**: Private keys must be encrypted when stored in database.

**Acceptance Criteria**:
- [ ] KeyStorageService.store_private_key() encrypts private key before storage
- [ ] Encryption uses Django's Fernet encryption
- [ ] Encrypted key is stored in database
- [ ] Decryption requires Django SECRET_KEY
- [ ] Encryption/decryption completes in <10ms
- [ ] Encrypted keys cannot be read without decryption

**Rationale**: Database breaches are possible. Encryption at rest prevents private key exposure.

### FR6: Private Key Retrieval

**Requirement**: Authorized users/organizations can retrieve their private keys.

**Acceptance Criteria**:
- [ ] KeyStorageService.retrieve_private_key() decrypts and returns private key
- [ ] Retrieval is restricted to key owner
- [ ] Retrieval is logged with timestamp and actor
- [ ] Returns None if key not found or access denied
- [ ] Decryption fails gracefully if key is corrupted

**Rationale**: Issuers need to retrieve their signing key to sign credentials.

### FR7: Private Key Deletion

**Requirement**: Private keys can be securely deleted.

**Acceptance Criteria**:
- [ ] KeyStorageService.delete_private_key() securely deletes key
- [ ] Deletion is restricted to key owner
- [ ] Deletion is logged with timestamp and reason
- [ ] Deleted key cannot be recovered
- [ ] Deletion uses secure overwrite (zeros memory)

**Rationale**: Key compromise requires immediate deletion to prevent further damage.

### FR8: Key Rotation

**Requirement**: Keys can be rotated to new keys.

**Acceptance Criteria**:
- [ ] KeyStorageService.rotate_private_key() marks old key inactive and stores new key
- [ ] Old key is marked with rotation timestamp
- [ ] New key is marked as active
- [ ] Rotation is logged with timestamp
- [ ] Old key is securely deleted after grace period (30 days)
- [ ] Credentials signed with old key remain verifiable

**Rationale**: Regular key rotation reduces impact of key compromise.

### FR9: Credential Signing

**Requirement**: Credentials must be signed with issuer's private key.

**Acceptance Criteria**:
- [ ] SignatureService.sign_credential() creates signed JWT
- [ ] JWT header includes: alg="EdDSA", kid=key_id, typ="JWT"
- [ ] JWT payload includes: credential claims + iss, iat, exp
- [ ] JWT signature is Ed25519 signature
- [ ] Signing completes in <50ms
- [ ] Signing is logged with key_id and timestamp

**Rationale**: Signed credentials prove issuer authenticity and prevent tampering.

### FR10: Presentation Signing

**Requirement**: Presentations must be signed with holder's private key.

**Acceptance Criteria**:
- [ ] SignatureService.sign_presentation() creates signed JWT
- [ ] JWT header includes: alg="EdDSA", kid=key_id, typ="VP"
- [ ] JWT payload includes: presentation claims + iss, iat, nonce
- [ ] JWT signature is Ed25519 signature
- [ ] Nonce is included to prevent replay
- [ ] Signing completes in <50ms
- [ ] Signing is logged with key_id and timestamp

**Rationale**: Signed presentations prove holder ownership and prevent replay attacks.

### FR11: Credential Signature Verification

**Requirement**: Credential signatures must be verifiable using issuer's public key.

**Acceptance Criteria**:
- [ ] SignatureService.verify_credential_signature() verifies JWT signature
- [ ] Verification uses issuer's public key from DID document
- [ ] Returns True if signature is valid
- [ ] Returns False if signature is invalid
- [ ] Verification completes in <50ms
- [ ] Verification is logged with result and timestamp
- [ ] Invalid JWT format raises exception

**Rationale**: Signature verification proves credential authenticity and integrity.

### FR12: Presentation Signature Verification

**Requirement**: Presentation signatures must be verifiable using holder's public key.

**Acceptance Criteria**:
- [ ] SignatureService.verify_presentation_signature() verifies JWT signature
- [ ] Verification uses holder's public key from DID document
- [ ] Returns True if signature is valid
- [ ] Returns False if signature is invalid
- [ ] Verification completes in <50ms
- [ ] Verification is logged with result and timestamp
- [ ] Invalid JWT format raises exception

**Rationale**: Signature verification proves presentation authenticity and holder ownership.

### FR13: Nonce Validation

**Requirement**: Presentations must include and validate nonce to prevent replay.

**Acceptance Criteria**:
- [ ] Nonce is generated by verifier and included in verification request
- [ ] Nonce is included in presentation payload
- [ ] Nonce is verified during presentation verification
- [ ] Nonce mismatch causes verification to fail
- [ ] Nonce is unique per verification request
- [ ] Nonce validation prevents replay attacks

**Rationale**: Nonce validation prevents attackers from replaying old presentations.

### FR14: JWT Payload Extraction

**Requirement**: JWT payloads can be extracted and validated.

**Acceptance Criteria**:
- [ ] SignatureService.extract_jwt_payload() extracts payload from JWT
- [ ] Payload is returned as dict
- [ ] Optional signature verification before extraction
- [ ] Raises exception if JWT format is invalid
- [ ] Raises exception if signature verification fails
- [ ] Extraction completes in <10ms

**Rationale**: Payload extraction is needed for credential and presentation processing.

### FR15: JWT Header Extraction

**Requirement**: JWT headers can be extracted for key ID and algorithm verification.

**Acceptance Criteria**:
- [ ] SignatureService.get_jwt_header() extracts header from JWT
- [ ] Header is returned as dict
- [ ] Header includes: alg, kid, typ
- [ ] Raises exception if JWT format is invalid
- [ ] Extraction completes in <10ms

**Rationale**: Header extraction is needed to identify which key was used for signing.

## Non-Functional Requirements

### NFR1: Security

**Requirement**: All cryptographic operations must be secure against known attacks.

**Acceptance Criteria**:
- [ ] Ed25519 implementation uses standard library (cryptography package)
- [ ] Private keys never logged or exposed in error messages
- [ ] Encryption uses Django's Fernet (AES-128-CBC + HMAC)
- [ ] Random number generation uses os.urandom
- [ ] No hardcoded keys or secrets in code
- [ ] All signature operations logged for audit trail

**Rationale**: Cryptographic security is the foundation of the trust system.

### NFR2: Performance

**Requirement**: Cryptographic operations must complete quickly.

**Acceptance Criteria**:
- [ ] Key generation: <100ms
- [ ] Signing: <50ms
- [ ] Verification: <50ms
- [ ] Encryption/decryption: <10ms
- [ ] Batch operations supported for efficiency
- [ ] No blocking operations in request handlers

**Rationale**: Slow cryptography would degrade user experience.

### NFR3: Auditability

**Requirement**: All cryptographic operations must be logged for audit trail.

**Acceptance Criteria**:
- [ ] SignatureAuditLog records all signature operations
- [ ] Audit log includes: operation, key_id, subject_id, success, timestamp, actor
- [ ] Audit log is immutable (append-only)
- [ ] Audit log retention: 7 years
- [ ] Audit log queries support filtering by key_id, subject_id, timestamp

**Rationale**: Audit trail is required for compliance and forensics.

### NFR4: Backward Compatibility

**Requirement**: Old credentials signed with old keys must remain verifiable.

**Acceptance Criteria**:
- [ ] Key rotation doesn't invalidate old credentials
- [ ] Old public keys remain in DID document after rotation
- [ ] Old public keys marked as rotated but not removed
- [ ] Verification engine can verify credentials with old keys
- [ ] No breaking changes to JWT format

**Rationale**: Credentials have long lifespans. Key rotation must not invalidate them.

### NFR5: Scalability

**Requirement**: System must support high-volume signing and verification.

**Acceptance Criteria**:
- [ ] Support batch signing of 1000+ credentials
- [ ] Support batch verification of 1000+ presentations
- [ ] No database locks during signing/verification
- [ ] Signing/verification can be parallelized
- [ ] Key storage supports millions of keys

**Rationale**: National-scale system must handle high volume.

## Data Requirements

### DR1: Key Storage

**Requirement**: Private keys must be stored securely in database.

**Acceptance Criteria**:
- [ ] StoredKey model stores encrypted private key
- [ ] StoredKey model stores public key (unencrypted)
- [ ] StoredKey model tracks key status (active/inactive)
- [ ] StoredKey model tracks key rotation timestamp
- [ ] StoredKey model tracks key owner (user or organization)
- [ ] StoredKey model supports metadata (purpose, algorithm, etc.)

**Rationale**: Persistent key storage is needed for credential signing.

### DR2: Audit Logging

**Requirement**: All signature operations must be logged.

**Acceptance Criteria**:
- [ ] SignatureAuditLog model stores operation type
- [ ] SignatureAuditLog model stores key_id
- [ ] SignatureAuditLog model stores subject_id
- [ ] SignatureAuditLog model stores success/failure
- [ ] SignatureAuditLog model stores actor (user)
- [ ] SignatureAuditLog model stores timestamp
- [ ] SignatureAuditLog model stores IP address and user agent

**Rationale**: Audit trail is required for compliance and forensics.

## Integration Requirements

### IR1: DID Integration

**Requirement**: Public keys must be published in DID documents.

**Acceptance Criteria**:
- [ ] DID document includes public key from StoredKey
- [ ] DID document includes key_id for key identification
- [ ] DID document includes key purpose (authentication, assertionMethod)
- [ ] DID document is updated when key is rotated
- [ ] DID document is signed to prevent tampering

**Rationale**: DID documents are the source of truth for public keys.

### IR2: Credential Integration

**Requirement**: Credentials must be signed during issuance.

**Acceptance Criteria**:
- [ ] IssuanceService calls SignatureService.sign_credential()
- [ ] Signed JWT is stored in Credential.jwt field
- [ ] Credential includes issuer_did and issuer_public_key
- [ ] Credential signature is verified before storage
- [ ] Signing is atomic with credential creation

**Rationale**: Credentials must be signed at issuance time.

### IR3: Verification Integration

**Requirement**: Presentations must be signed and verified during verification.

**Acceptance Criteria**:
- [ ] Verification engine calls SignatureService.verify_presentation_signature()
- [ ] Presentation signature is verified before acceptance
- [ ] Nonce is verified to prevent replay
- [ ] Verification result includes signature verification status
- [ ] Verification is logged with result

**Rationale**: Presentations must be verified before accepting them.

### IR4: Mobile Integration

**Requirement**: Holder keys must be stored securely on mobile device.

**Acceptance Criteria**:
- [ ] Mobile app generates keypair during wallet registration
- [ ] Private key is stored in device secure enclave
- [ ] Private key is protected by biometric/PIN
- [ ] Presentation signing uses secure enclave
- [ ] Recovery seed is backed up securely

**Rationale**: Mobile security is critical for holder privacy.

## Compliance Requirements

### CR1: GDPR Compliance

**Requirement**: Key management must comply with GDPR.

**Acceptance Criteria**:
- [ ] Private keys are encrypted at rest
- [ ] Key deletion is permanent and unrecoverable
- [ ] Audit logs are retained for 7 years
- [ ] Key access is logged and auditable
- [ ] Data subject can request key deletion

**Rationale**: GDPR requires data protection and audit trails.

### CR2: NIST Compliance

**Requirement**: Cryptography must comply with NIST standards.

**Acceptance Criteria**:
- [ ] Ed25519 is NIST-approved (FIPS 186-5)
- [ ] Random number generation uses NIST-approved CSPRNG
- [ ] Encryption uses NIST-approved algorithms (AES)
- [ ] Key sizes meet NIST recommendations (256-bit for Ed25519)

**Rationale**: NIST standards ensure cryptographic security.

### CR3: W3C Compliance

**Requirement**: JWT format must comply with W3C standards.

**Acceptance Criteria**:
- [ ] JWT format follows RFC 7519
- [ ] JWT header includes required fields (alg, typ, kid)
- [ ] JWT payload includes required fields (iss, iat, exp)
- [ ] JWT signature uses Ed25519 (RFC 8037)
- [ ] DID document follows W3C DID specification

**Rationale**: W3C standards ensure interoperability.

