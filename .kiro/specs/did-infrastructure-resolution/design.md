# Design Document: DID Infrastructure & Resolution

## Overview

The DID Infrastructure & Resolution system establishes a complete decentralized identifier (DID) ecosystem enabling cross-organizational trust through standardized DID document generation, publication, and resolution. This design implements support for multiple DID methods (did:web for DNS-based resolution, did:ion for blockchain-anchored identifiers), JSON-LD formatted DID documents with embedded public keys, and a caching layer for efficient resolution. The system enables issuers to publish verifiable DID documents, holders to manage their identities, and verifiers to resolve external issuer DIDs for signature verification—establishing the trust chain foundation for the credential ecosystem.

## Architecture

```mermaid
graph TD
    A[Issuer] -->|generate DID| B[DID Generation Service]
    B -->|create DID document| C[DID Document Store]
    C -->|publish to endpoint| D[DID Publication Service]
    D -->|host at stable URL| E[Web Server/DNS]
    
    F[Verifier] -->|resolve DID| G[DID Resolution Service]
    G -->|check cache| H[Redis Cache]
    H -->|cache miss| G
    G -->|fetch from endpoint| E
    E -->|return DID document| G
    G -->|verify signature| I[Signature Verification]
    I -->|extract public key| J[Key Management]
    
    K[Holder] -->|generate holder DID| B
    B -->|register DID| L[DID Registry]
    L -->|store metadata| M[(DID Database)]
    
    N[Key Rotation] -->|update DID document| C
    N -->|invalidate cache| H
```

## Components and Interfaces

### Component 1: DID Generation Service

**Purpose**: Generate DIDs for issuers and holders using supported DID methods (did:web, did:ion).

**Interface**:

```python
class DIDGenerationService:
    """
    Generates DIDs for issuers and holders.
    Supports did:web (DNS-based) and did:ion (blockchain-anchored) methods.
    """
    
    def generate_issuer_did(
        self,
        organization: Organization,
        method: str = "web",  # "web" or "ion"
        domain: str = None,
        key_algorithm: str = "Ed25519"
    ) -> DID:
        """
        Generate a DID for an issuer organization.
        
        Preconditions:
        - organization is valid and active
        - method is either "web" or "ion"
        - domain is provided for did:web method
        - key_algorithm is supported (Ed25519, secp256k1, RSA)
        
        Postconditions:
        - DID is created and stored
        - Initial keypair is generated and stored
        - DID document is created but not published
        - Returns DID instance with method and identifier
        """
    
    def generate_holder_did(
        self,
        wallet: Wallet,
        method: str = "key",  # "key" or "web"
        key_algorithm: str = "Ed25519"
    ) -> DID:
        """
        Generate a DID for a holder wallet.
        
        Preconditions:
        - wallet is valid and belongs to a holder user
        - method is either "key" or "web"
        - key_algorithm is supported
        
        Postconditions:
        - DID is created and stored
        - Initial keypair is generated
        - DID is marked as primary for wallet
        - Returns DID instance
        """
    
    def generate_keypair(
        self,
        algorithm: str = "Ed25519"
    ) -> tuple[str, str]:
        """
        Generate a cryptographic keypair.
        
        Preconditions:
        - algorithm is supported (Ed25519, secp256k1, RSA)
        
        Postconditions:
        - Returns (public_key, private_key) tuple
        - Keys are in PEM format
        - Private key is not stored (caller responsible for encryption)
        """
    
    def create_key_id(
        self,
        did: str,
        key_index: int = 0
    ) -> str:
        """
        Create a key ID for a DID key.
        
        Preconditions:
        - did is valid
        - key_index is non-negative integer
        
        Postconditions:
        - Returns key ID in format: {did}#{key_index}
        - Key ID is unique within DID
        """
```

### Component 2: DID Document Generation & Management

**Purpose**: Create, update, and manage DID documents in JSON-LD format with embedded public keys and service endpoints.

**Interface**:

```python
class DIDDocumentService:
    """
    Manages DID document generation, updates, and versioning.
    Handles JSON-LD formatting, key management, and service endpoints.
    """
    
    def create_did_document(
        self,
        did: DID,
        public_keys: list[DIDKey],
        service_endpoints: list[dict] = None,
        context: list[str] = None
    ) -> dict:
        """
        Create a DID document in JSON-LD format.
        
        Preconditions:
        - did is valid and has method set
        - public_keys is non-empty list of DIDKey instances
        - service_endpoints is optional list of endpoint definitions
        - context is optional list of JSON-LD context URIs
        
        Postconditions:
        - Returns DID document as dict
        - Document includes @context, id, publicKey, authentication, service
        - Document is valid JSON-LD
        - Document is immutable once published
        """
    
    def add_public_key(
        self,
        did: DID,
        public_key: str,
        algorithm: str,
        key_id: str = None,
        purpose: list[str] = None  # ["authentication", "assertionMethod", "keyAgreement"]
    ) -> DIDKey:
        """
        Add a public key to a DID document.
        
        Preconditions:
        - did is valid
        - public_key is valid PEM-formatted key
        - algorithm is supported
        - purpose is list of valid key purposes
        
        Postconditions:
        - DIDKey is created and stored
        - Key is added to DID document
        - If DID document is published, cache is invalidated
        - Returns DIDKey instance
        """
    
    def rotate_key(
        self,
        did: DID,
        old_key_id: str,
        new_public_key: str,
        algorithm: str
    ) -> tuple[DIDKey, DIDKey]:
        """
        Rotate a key in a DID document.
        
        Preconditions:
        - did is valid
        - old_key_id exists in DID
        - new_public_key is valid PEM-formatted key
        - algorithm is supported
        
        Postconditions:
        - Old key is marked as inactive
        - New key is created and marked as active
        - Key rotation is recorded with timestamp
        - DID document is updated
        - Cache is invalidated
        - Returns (old_key, new_key) tuple
        """
    
    def add_service_endpoint(
        self,
        did: DID,
        service_id: str,
        service_type: str,  # "CredentialDelivery", "CredentialStatus", "VerificationMethod"
        endpoint_url: str
    ) -> dict:
        """
        Add a service endpoint to a DID document.
        
        Preconditions:
        - did is valid
        - service_id is unique within DID
        - service_type is valid
        - endpoint_url is valid HTTPS URL
        
        Postconditions:
        - Service endpoint is added to DID document
        - Endpoint is recorded in database
        - Cache is invalidated if DID is published
        - Returns service endpoint dict
        """
    
    def get_did_document(
        self,
        did: DID,
        version: str = None
    ) -> dict:
        """
        Retrieve a DID document.
        
        Preconditions:
        - did is valid
        - version is optional semantic version
        
        Postconditions:
        - Returns DID document as dict
        - If version specified, returns that version
        - If no version, returns latest published version
        - Returns None if DID not published
        """
    
    def version_did_document(
        self,
        did: DID,
        version: str
    ) -> None:
        """
        Create a new version of a DID document.
        
        Preconditions:
        - did is valid
        - version follows semantic versioning
        - version is unique for DID
        
        Postconditions:
        - Current DID document is saved as version
        - Version metadata is recorded
        - Previous version remains accessible
        """
```

### Component 3: DID Publication Service

**Purpose**: Publish DID documents to stable, resolvable URLs for external resolution.

**Interface**:

```python
class DIDPublicationService:
    """
    Publishes DID documents to stable endpoints for resolution.
    Supports did:web (DNS-based) and did:ion (blockchain-anchored) publication.
    """
    
    def publish_did_document(
        self,
        did: DID,
        did_document: dict
    ) -> dict:
        """
        Publish a DID document to a stable endpoint.
        
        Preconditions:
        - did is valid
        - did_document is valid JSON-LD
        - DID method is "web" or "ion"
        
        Postconditions:
        - DID document is published to endpoint
        - Publication URL is recorded
        - DID is marked as published
        - Returns publication metadata including URL and timestamp
        """
    
    def get_publication_url(
        self,
        did: str
    ) -> str:
        """
        Get the publication URL for a DID.
        
        Preconditions:
        - did is valid and published
        
        Postconditions:
        - Returns HTTPS URL where DID document is hosted
        - URL follows W3C DID resolution specification
        """
    
    def update_published_document(
        self,
        did: DID,
        did_document: dict
    ) -> None:
        """
        Update a published DID document.
        
        Preconditions:
        - did is published
        - did_document is valid JSON-LD
        
        Postconditions:
        - Published document is updated
        - Previous version is archived
        - Cache is invalidated
        - Update timestamp is recorded
        """
    
    def unpublish_did(
        self,
        did: DID
    ) -> None:
        """
        Unpublish a DID document.
        
        Preconditions:
        - did is published
        
        Postconditions:
        - DID document is no longer publicly accessible
        - DID is marked as unpublished
        - Cache is invalidated
        """
```

### Component 4: DID Resolution Service

**Purpose**: Resolve DIDs to their documents with caching and external resolution support.

**Interface**:

```python
class DIDResolutionService:
    """
    Resolves DIDs to their documents.
    Supports local resolution (internal DIDs) and external resolution (HTTP).
    Implements caching with TTL for performance.
    """
    
    def resolve_did(
        self,
        did: str,
        use_cache: bool = True,
        cache_ttl: int = 3600
    ) -> dict | None:
        """
        Resolve a DID to its document.
        
        Preconditions:
        - did is valid DID string
        - use_cache is boolean
        - cache_ttl is positive integer (seconds)
        
        Postconditions:
        - Returns DID document as dict or None if not found
        - If use_cache=True, checks Redis cache first
        - If cache miss, fetches from source (local DB or HTTP)
        - Caches result with TTL
        - Handles resolution errors gracefully
        """
    
    def resolve_did_local(
        self,
        did: str
    ) -> dict | None:
        """
        Resolve a DID from local database.
        
        Preconditions:
        - did is valid DID string
        
        Postconditions:
        - Returns DID document from database or None
        - Does not use cache
        - Fast local lookup
        """
    
    def resolve_did_external(
        self,
        did: str,
        timeout: int = 5
    ) -> dict | None:
        """
        Resolve a DID from external HTTP endpoint.
        
        Preconditions:
        - did is valid DID string
        - timeout is positive integer (seconds)
        
        Postconditions:
        - Fetches DID document from publication URL
        - Verifies document signature if present
        - Returns DID document or None if resolution fails
        - Raises exception if signature verification fails
        """
    
    def get_public_key_from_did(
        self,
        did: str,
        key_id: str = None
    ) -> str | None:
        """
        Extract public key from resolved DID document.
        
        Preconditions:
        - did is valid and resolvable
        - key_id is optional specific key identifier
        
        Postconditions:
        - Returns public key in PEM format
        - If key_id specified, returns that key
        - If no key_id, returns first authentication key
        - Returns None if key not found
        """
    
    def invalidate_cache(
        self,
        did: str
    ) -> None:
        """
        Invalidate cached DID document.
        
        Preconditions:
        - did is valid
        
        Postconditions:
        - DID document is removed from cache
        - Next resolution will fetch fresh document
        """
    
    def get_cache_stats(self) -> dict:
        """
        Get cache statistics.
        
        Postconditions:
        - Returns dict with: hits, misses, size, ttl_average
        """
```

### Component 5: DID Registry & Metadata

**Purpose**: Store and manage DID metadata, ownership, and lifecycle information.

**Interface**:

```python
class DIDRegistryService:
    """
    Manages DID registry, metadata, and lifecycle.
    Tracks DID ownership, publication status, and key rotation history.
    """
    
    def register_did(
        self,
        did: DID,
        owner: User | Organization,
        metadata: dict = None
    ) -> None:
        """
        Register a DID in the registry.
        
        Preconditions:
        - did is valid
        - owner is User or Organization
        - metadata is optional dict
        
        Postconditions:
        - DID is registered with owner
        - Metadata is stored
        - Registration timestamp is recorded
        """
    
    def get_did_metadata(
        self,
        did: str
    ) -> dict:
        """
        Get metadata for a DID.
        
        Preconditions:
        - did is valid
        
        Postconditions:
        - Returns dict with: owner, created_at, published_at, method, status
        """
    
    def list_dids_for_owner(
        self,
        owner: User | Organization,
        method: str = None
    ) -> list[DID]:
        """
        List all DIDs owned by a user or organization.
        
        Preconditions:
        - owner is valid User or Organization
        - method is optional filter
        
        Postconditions:
        - Returns list of DID instances
        - Filtered by method if specified
        """
    
    def track_key_rotation(
        self,
        did: str,
        old_key_id: str,
        new_key_id: str,
        rotation_reason: str = None
    ) -> None:
        """
        Track key rotation event.
        
        Preconditions:
        - did is valid
        - old_key_id and new_key_id are valid
        - rotation_reason is optional string
        
        Postconditions:
        - Rotation event is recorded
        - Timestamp is recorded
        - Reason is stored if provided
        """
    
    def get_key_rotation_history(
        self,
        did: str
    ) -> list[dict]:
        """
        Get key rotation history for a DID.
        
        Preconditions:
        - did is valid
        
        Postconditions:
        - Returns list of rotation events
        - Each event includes: old_key_id, new_key_id, timestamp, reason
        - Ordered by timestamp descending
        """
```

## Data Models

### DID Document Structure (JSON-LD)

```json
{
  "@context": [
    "https://www.w3.org/ns/did/v1",
    "https://w3id.org/security/suites/ed25519-2020/v1"
  ],
  "id": "did:web:example.com:issuer:acme",
  "publicKey": [
    {
      "id": "did:web:example.com:issuer:acme#key-1",
      "type": "Ed25519VerificationKey2020",
      "controller": "did:web:example.com:issuer:acme",
      "publicKeyMultibase": "z6MkhaXgBZDvotzL8V6N7Fcm67tZ4WZ5qy2MzQvRM6qo93V"
    },
    {
      "id": "did:web:example.com:issuer:acme#key-2",
      "type": "Ed25519VerificationKey2020",
      "controller": "did:web:example.com:issuer:acme",
      "publicKeyMultibase": "z6MkhaXgBZDvotzL8V6N7Fcm67tZ4WZ5qy2MzQvRM6qo93V",
      "revoked": "2024-01-15T10:30:00Z"
    }
  ],
  "authentication": [
    "did:web:example.com:issuer:acme#key-1"
  ],
  "assertionMethod": [
    "did:web:example.com:issuer:acme#key-1"
  ],
  "service": [
    {
      "id": "did:web:example.com:issuer:acme#credential-delivery",
      "type": "CredentialDelivery",
      "serviceEndpoint": "https://example.com/credentials/deliver"
    },
    {
      "id": "did:web:example.com:issuer:acme#credential-status",
      "type": "CredentialStatus",
      "serviceEndpoint": "https://example.com/credentials/status"
    }
  ],
  "created": "2024-01-01T00:00:00Z",
  "updated": "2024-01-15T10:30:00Z"
}
```

### DID Database Models

```python
class DIDDocument(models.Model):
    """
    Stores DID documents with versioning.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    did = models.OneToOneField(DID, on_delete=models.CASCADE, related_name="document")
    
    # Document content
    document_json = models.JSONField(help_text="JSON-LD DID document")
    
    # Versioning
    version = models.CharField(max_length=50, default="1.0.0")
    previous_version = models.ForeignKey(
        'self',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="next_versions"
    )
    
    # Publication status
    is_published = models.BooleanField(default=False)
    published_at = models.DateTimeField(null=True, blank=True)
    publication_url = models.URLField(max_length=500, null=True, blank=True)
    
    # Metadata
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = "did_documents"
        ordering = ["-created_at"]


class DIDServiceEndpoint(models.Model):
    """
    Service endpoints in DID documents.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    did_document = models.ForeignKey(
        DIDDocument,
        on_delete=models.CASCADE,
        related_name="service_endpoints"
    )
    
    service_id = models.CharField(max_length=255)
    service_type = models.CharField(max_length=255)
    endpoint_url = models.URLField(max_length=500)
    
    created_at = models.DateTimeField(default=timezone.now)
    
    class Meta:
        db_table = "did_service_endpoints"
        unique_together = [["did_document", "service_id"]]


class KeyRotationEvent(models.Model):
    """
    Tracks key rotation history.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    did = models.ForeignKey(DID, on_delete=models.CASCADE, related_name="key_rotations")
    
    old_key_id = models.CharField(max_length=255)
    new_key_id = models.CharField(max_length=255)
    reason = models.TextField(blank=True)
    
    rotated_at = models.DateTimeField(default=timezone.now)
    
    class Meta:
        db_table = "key_rotation_events"
        ordering = ["-rotated_at"]
```

## Correctness Properties

### Property 1: DID Document Integrity

**Statement**: A published DID document cannot be modified without invalidating the cache and creating a new version.

**Formal Specification**:
```
∀ did_doc ∈ DIDDocument where did_doc.is_published = true:
  did_doc.document_json is immutable ∧
  any_modification → version_increment ∧
  cache_invalidation
```

### Property 2: Key Resolution Consistency

**Statement**: Resolving a DID always returns the same public key for a given key_id, unless key rotation has occurred.

**Formal Specification**:
```
∀ did ∈ DID, key_id ∈ KeyID:
  resolve_did(did) = doc1 ∧
  resolve_did(did) = doc2 ∧
  ¬key_rotation_between(doc1, doc2)
  ⟹ get_public_key(doc1, key_id) = get_public_key(doc2, key_id)
```

### Property 3: Cache Coherence

**Statement**: Cached DID documents are invalidated when the source document is updated.

**Formal Specification**:
```
∀ did ∈ DID:
  update_did_document(did, new_doc) ⟹
  cache_entry(did) is invalidated ∧
  next_resolve_did(did) fetches fresh document
```

### Property 4: Key Rotation Tracking

**Statement**: Every key rotation is recorded with timestamp and reason, creating an auditable history.

**Formal Specification**:
```
∀ did ∈ DID, old_key ∈ DIDKey, new_key ∈ DIDKey:
  rotate_key(did, old_key, new_key) ⟹
  ∃ event ∈ KeyRotationEvent where
    event.did = did ∧
    event.old_key_id = old_key.id ∧
    event.new_key_id = new_key.id ∧
    event.rotated_at = now()
```

### Property 5: External DID Resolution

**Statement**: External DIDs can be resolved via HTTP with signature verification, establishing trust in resolved documents.

**Formal Specification**:
```
∀ did ∈ ExternalDID:
  resolve_did_external(did) ⟹
  fetch_from_publication_url(did) ∧
  verify_document_signature(document) ∧
  return_document ∨ raise_verification_error
```

## Error Handling

### Error Scenario 1: DID Not Found

**Condition**: Attempt to resolve a DID that doesn't exist locally or externally.

**Response**: Resolution service returns None or raises `DIDNotResolvedException`.

**Recovery**: Caller must handle None return or catch exception and retry with different DID.

### Error Scenario 2: Invalid DID Format

**Condition**: DID string doesn't match W3C DID specification format.

**Response**: Service raises `InvalidDIDFormatException` with details.

**Recovery**: Validate DID format before resolution attempt.

### Error Scenario 3: External Resolution Timeout

**Condition**: HTTP request to external DID endpoint times out.

**Response**: Service raises `DIDResolutionTimeoutException` after timeout period.

**Recovery**: Retry with longer timeout or use cached version if available.

### Error Scenario 4: Signature Verification Failed

**Condition**: Resolved DID document signature doesn't verify against claimed issuer.

**Response**: Service raises `DIDSignatureVerificationException`.

**Recovery**: Reject document and do not cache; log security event.

### Error Scenario 5: Key Not Found in DID Document

**Condition**: Requested key_id doesn't exist in resolved DID document.

**Response**: Service returns None or raises `KeyNotFoundInDIDException`.

**Recovery**: Caller must handle missing key or request different key_id.

### Error Scenario 6: Publication URL Invalid

**Condition**: DID publication URL is malformed or unreachable.

**Response**: Publication service raises `InvalidPublicationURLException`.

**Recovery**: Verify URL format and network connectivity before publishing.

## Testing Strategy

### Unit Testing Approach

**Scope**: Individual DID generation, document creation, key management, resolution logic.

**Key Test Cases**:
- Generate issuer DID with did:web method
- Generate holder DID with did:key method
- Create DID document with multiple keys
- Add public key to DID document
- Rotate key and verify old key marked inactive
- Add service endpoint to DID document
- Resolve DID from local database
- Extract public key from DID document
- Invalidate cache and verify fresh fetch
- Track key rotation event

**Coverage Goals**: >95% line coverage for all services.

### Property-Based Testing Approach

**Property Test Library**: `hypothesis` (Python)

**Properties to Test**:

1. **DID Resolution Idempotence**: Resolving the same DID multiple times returns identical documents (when no updates occur).
   ```python
   @given(did=st.text(min_size=10))
   def test_resolution_idempotence(did):
       result1 = resolve_did(did)
       result2 = resolve_did(did)
       assert result1 == result2
   ```

2. **Key Rotation Immutability**: Once a key is rotated, the old key cannot be used for new signatures.
   ```python
   @given(did=..., old_key=..., new_key=...)
   def test_key_rotation_immutability(did, old_key, new_key):
       rotate_key(did, old_key, new_key)
       assert old_key.is_active == False
       assert new_key.is_active == True
   ```

3. **Cache Invalidation Consistency**: After updating a DID document, cache is invalidated and next resolution fetches fresh data.
   ```python
   @given(did=..., new_doc=...)
   def test_cache_invalidation(did, new_doc):
       update_did_document(did, new_doc)
       invalidate_cache(did)
       cached = get_from_cache(did)
       assert cached is None
   ```

### Integration Testing Approach

**Scope**: End-to-end flows: DID generation → document creation → publication → resolution → key rotation.

**Key Test Scenarios**:
- Generate issuer DID, create document, publish, resolve externally
- Generate holder DID, add keys, resolve locally
- Publish DID document, verify cache hit on second resolution
- Rotate key, verify old key marked inactive, verify new key active
- Resolve external issuer DID, extract public key, verify signature
- Update published DID document, verify cache invalidation
- Track key rotation history, verify audit trail

## Performance Considerations

**DID Resolution Caching**: Published DIDs should be cached in Redis with configurable TTL (default 3600s) to minimize HTTP requests.

**Local Resolution**: Internal DIDs should resolve from database in <10ms.

**External Resolution**: External DIDs should resolve via HTTP in <500ms (including timeout).

**Key Extraction**: Extracting public key from resolved document should complete in <50ms.

**Batch Resolution**: Support batch resolution of multiple DIDs in single request for efficiency.

**Cache Eviction**: Implement LRU eviction policy when cache reaches size limit.

## Security Considerations

**DID Document Signing**: Published DID documents should be cryptographically signed to prevent tampering.

**HTTPS Only**: All external DID resolution must use HTTPS with certificate validation.

**Key Storage**: Private keys must be encrypted at rest using Django's encryption utilities.

**Access Control**: DID generation and publication restricted to authorized issuers and administrators.

**Signature Verification**: All external DID documents must have signatures verified before use.

**Key Rotation Audit**: All key rotations must be logged with timestamp and reason for audit trail.

**Cache Poisoning Prevention**: Validate all cached documents before use; implement cache TTL to prevent stale data.

## Dependencies

- **W3C DID Specification**: Standard for DID format and resolution
- **JSON-LD**: Linked data format for DID documents
- **cryptography** (Python library): Cryptographic operations
- **requests** (Python library): HTTP client for external resolution
- **redis** (Python library): Caching layer
- **Django ORM**: Database models and queries
- **Django REST Framework**: API serialization
