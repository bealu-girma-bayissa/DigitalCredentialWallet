# Requirements: DID Infrastructure & Resolution

## Functional Requirements

### FR1: DID Generation for Issuers

**Description**: The system shall generate DIDs for issuer organizations using supported DID methods (did:web, did:ion).

**Acceptance Criteria**:
- 1.1 Issuer can generate a did:web DID by providing organization and domain
- 1.2 Issuer can generate a did:ion DID by providing organization
- 1.3 Generated DID follows W3C DID specification format
- 1.4 Initial keypair (Ed25519, secp256k1, or RSA) is generated and stored
- 1.5 DID is stored in database with method and identifier
- 1.6 DID is marked as unpublished until explicitly published

### FR2: DID Generation for Holders

**Description**: The system shall generate DIDs for holder wallets using did:key or did:web methods.

**Acceptance Criteria**:
- 2.1 Holder can generate a did:key DID for their wallet
- 2.2 Holder can generate a did:web DID for their wallet
- 2.3 Generated DID is associated with wallet and marked as primary
- 2.4 Initial keypair is generated and stored securely
- 2.5 DID is stored in database with method and identifier

### FR3: DID Document Generation

**Description**: The system shall generate JSON-LD formatted DID documents with embedded public keys and service endpoints.

**Acceptance Criteria**:
- 3.1 DID document includes @context, id, publicKey, authentication, assertionMethod
- 3.2 DID document follows W3C DID specification format
- 3.3 Public keys are embedded with key ID, type, controller, and public key material
- 3.4 Service endpoints can be added (CredentialDelivery, CredentialStatus, VerificationMethod)
- 3.5 DID document includes created and updated timestamps
- 3.6 DID document is stored in database with version tracking

### FR4: Key Management in DID Documents

**Description**: The system shall manage cryptographic keys within DID documents with support for multiple keys and key rotation.

**Acceptance Criteria**:
- 4.1 Multiple public keys can be added to a single DID document
- 4.2 Each key has unique key ID in format {did}#{key_index}
- 4.3 Keys can be marked with purposes (authentication, assertionMethod, keyAgreement)
- 4.4 Keys can be rotated by marking old key as inactive and adding new key
- 4.5 Key rotation is tracked with timestamp and reason
- 4.6 Key rotation history is auditable

### FR5: DID Document Publication

**Description**: The system shall publish DID documents to stable, resolvable URLs for external resolution.

**Acceptance Criteria**:
- 5.1 Issuer can publish DID document to stable HTTPS endpoint
- 5.2 did:web DIDs are published at /.well-known/did.json endpoint
- 5.3 did:ion DIDs are anchored on blockchain
- 5.4 Publication URL is recorded and retrievable
- 5.5 Published DID documents are immutable (new versions create new documents)
- 5.6 Previous versions of DID documents are archived

### FR6: DID Resolution - Local

**Description**: The system shall resolve internal DIDs from the local database.

**Acceptance Criteria**:
- 6.1 Internal DIDs can be resolved to their documents from database
- 6.2 Resolution returns complete DID document in JSON-LD format
- 6.3 Resolution includes all public keys and service endpoints
- 6.4 Resolution completes in <10ms for typical DIDs
- 6.5 Resolution returns None if DID not found

### FR7: DID Resolution - External

**Description**: The system shall resolve external DIDs via HTTP with signature verification.

**Acceptance Criteria**:
- 7.1 External DIDs can be resolved by fetching from publication URL
- 7.2 HTTP request includes proper headers and timeout handling
- 7.3 Resolved document signature is verified against claimed issuer
- 7.4 Resolution fails if signature verification fails
- 7.5 Resolution completes in <500ms including timeout
- 7.6 Resolution returns None if DID not found or unreachable

### FR8: DID Resolution Caching

**Description**: The system shall cache resolved DID documents in Redis with configurable TTL.

**Acceptance Criteria**:
- 8.1 Resolved DID documents are cached in Redis
- 8.2 Cache TTL is configurable (default 3600 seconds)
- 8.3 Cache is checked before fetching from source
- 8.4 Cache hit rate is tracked and reported
- 8.5 Cache can be manually invalidated for specific DIDs
- 8.6 Cache is automatically invalidated when DID document is updated

### FR9: Public Key Extraction

**Description**: The system shall extract public keys from resolved DID documents for signature verification.

**Acceptance Criteria**:
- 9.1 Public key can be extracted by key_id from DID document
- 9.2 If no key_id specified, first authentication key is returned
- 9.3 Public key is returned in PEM format
- 9.4 Extraction returns None if key not found
- 9.5 Extraction completes in <50ms

### FR10: Service Endpoint Management

**Description**: The system shall manage service endpoints in DID documents for credential delivery and status.

**Acceptance Criteria**:
- 10.1 Service endpoints can be added to DID documents
- 10.2 Service endpoints include id, type, and serviceEndpoint URL
- 10.3 Multiple service endpoints can be added to single DID
- 10.4 Service endpoints are validated (HTTPS URLs only)
- 10.5 Service endpoints can be updated or removed
- 10.6 Service endpoint changes invalidate cache

### FR11: DID Registry & Metadata

**Description**: The system shall maintain a registry of DIDs with ownership and lifecycle metadata.

**Acceptance Criteria**:
- 11.1 DIDs are registered with owner (User or Organization)
- 11.2 DID metadata includes created_at, published_at, method, status
- 11.3 DIDs can be listed by owner
- 11.4 DIDs can be filtered by method
- 11.5 DID status transitions are tracked (created → published → deprecated)

### FR12: Key Rotation Tracking

**Description**: The system shall track and audit all key rotation events.

**Acceptance Criteria**:
- 12.1 Key rotation events are recorded with old_key_id, new_key_id, timestamp
- 12.2 Rotation reason can be recorded (optional)
- 12.3 Rotation history is retrievable for audit purposes
- 12.4 Rotation history is ordered by timestamp descending
- 12.5 Rotation events are immutable once recorded

### FR13: DID Document Versioning

**Description**: The system shall support versioning of DID documents with semantic versioning.

**Acceptance Criteria**:
- 13.1 DID documents follow semantic versioning (e.g., 1.0.0, 1.1.0, 2.0.0)
- 13.2 Each version is unique for a DID
- 13.3 Previous versions are archived and retrievable
- 13.4 Version history is tracked with timestamps
- 13.5 Latest published version is used for resolution by default

### FR14: External Issuer DID Resolution

**Description**: The system shall support resolving DIDs from external issuers for cross-organizational trust.

**Acceptance Criteria**:
- 14.1 External issuer DIDs can be resolved via HTTP
- 14.2 Resolved documents are cached for performance
- 14.3 Public keys from external DIDs can be extracted for verification
- 14.4 Signature verification is performed on external documents
- 14.5 Resolution failures are handled gracefully

### FR15: Holder DID Registration

**Description**: The system shall support holder DID generation and registration.

**Acceptance Criteria**:
- 15.1 Holders can generate DIDs for their wallets
- 15.2 Holder DIDs are registered in the system
- 15.3 Holder DIDs can be marked as primary
- 15.4 Multiple DIDs can be associated with single wallet
- 15.5 Holder DIDs support key rotation

## Non-Functional Requirements

### NFR1: Performance

**Description**: DID resolution and key extraction shall meet performance targets.

**Acceptance Criteria**:
- 1.1 Local DID resolution completes in <10ms
- 1.2 External DID resolution completes in <500ms
- 1.3 Public key extraction completes in <50ms
- 1.4 Cache hit rate is >80% for typical usage patterns
- 1.5 Batch resolution of 100 DIDs completes in <5 seconds

### NFR2: Scalability

**Description**: The system shall scale to support large numbers of DIDs and resolutions.

**Acceptance Criteria**:
- 2.1 System supports >1 million DIDs
- 2.2 System supports >10,000 resolutions per second
- 2.3 Cache can store >100,000 DID documents
- 2.4 Database queries are optimized with appropriate indexes

### NFR3: Availability

**Description**: DID resolution service shall be highly available.

**Acceptance Criteria**:
- 3.1 Service uptime is >99.9%
- 3.2 Cache failures do not prevent resolution (fallback to database)
- 3.3 External resolution timeouts do not block other operations
- 3.4 Graceful degradation when external DIDs are unreachable

### NFR4: Security

**Description**: DID infrastructure shall implement security best practices.

**Acceptance Criteria**:
- 4.1 Private keys are encrypted at rest
- 4.2 All external resolution uses HTTPS with certificate validation
- 4.3 DID documents are cryptographically signed
- 4.4 Signature verification is mandatory for external DIDs
- 4.5 Access control restricts DID generation to authorized users
- 4.6 Key rotation is audited with immutable logs

### NFR5: Reliability

**Description**: DID infrastructure shall be reliable and fault-tolerant.

**Acceptance Criteria**:
- 5.1 Failed external resolutions are retried with exponential backoff
- 5.2 Cache poisoning is prevented through TTL and validation
- 5.3 Database transactions ensure consistency
- 5.4 Errors are logged and monitored

### NFR6: Auditability

**Description**: All DID operations shall be auditable.

**Acceptance Criteria**:
- 6.1 DID generation is logged with user and timestamp
- 6.2 DID publication is logged with URL and timestamp
- 6.3 Key rotation is logged with old/new keys and reason
- 6.4 Resolution attempts are logged (especially failures)
- 6.5 Audit logs are immutable and tamper-evident

## Integration Requirements

### IR1: Credential Verification Integration

**Description**: DID resolution shall integrate with credential verification to enable signature verification.

**Acceptance Criteria**:
- 1.1 Verifier can resolve issuer DID to get public key
- 1.2 Public key is used to verify credential signature
- 1.3 Verification fails if issuer DID cannot be resolved
- 1.4 Verification fails if signature verification fails

### IR2: Credential Issuance Integration

**Description**: DID generation shall integrate with credential issuance.

**Acceptance Criteria**:
- 2.1 Issuer DID is included in issued credentials
- 2.2 Issuer DID is used to sign credentials
- 2.3 Issuer DID is published before credentials are issued
- 2.4 Credential includes reference to issuer DID document

### IR3: Holder Wallet Integration

**Description**: DID generation shall integrate with holder wallets.

**Acceptance Criteria**:
- 3.1 Holder can generate DID for wallet
- 3.2 Holder DID is used in credential presentations
- 3.3 Holder DID is used for authentication
- 3.4 Holder can manage multiple DIDs per wallet

### IR4: External Issuer Integration

**Description**: External issuer DIDs shall be resolvable for cross-organizational trust.

**Acceptance Criteria**:
- 4.1 External issuer DIDs can be resolved
- 4.2 External issuer public keys can be extracted
- 4.3 Credentials from external issuers can be verified
- 4.4 Trust chain is established through DID resolution

## Constraints

### C1: DID Method Support

The system shall support the following DID methods:
- did:web (DNS-based, for issuers)
- did:ion (blockchain-anchored, for issuers)
- did:key (embedded key, for holders)

### C2: JSON-LD Format

All DID documents shall be in JSON-LD format following W3C DID specification.

### C3: Cryptographic Algorithms

Supported algorithms:
- Ed25519 (recommended)
- secp256k1
- RSA (2048-bit minimum)

### C4: HTTPS Only

All external DID resolution shall use HTTPS with certificate validation.

### C5: Caching Layer

Redis shall be used for caching with configurable TTL.

### C6: Database

Django ORM shall be used for database operations.

## Assumptions

### A1: Network Connectivity

External DID resolution assumes stable network connectivity to issuer endpoints.

### A2: Issuer Availability

External issuer DIDs assume issuer endpoints are available and responsive.

### A3: Key Management

Private keys are managed securely outside the DID resolution system.

### A4: Time Synchronization

System assumes server clocks are synchronized for timestamp validation.

## Dependencies

- W3C DID Specification
- JSON-LD specification
- cryptography library (Python)
- requests library (Python)
- redis library (Python)
- Django ORM
- Django REST Framework
