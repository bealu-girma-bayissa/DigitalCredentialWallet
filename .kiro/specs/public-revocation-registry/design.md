# Design Document: Public Revocation Registry

## Overview

The Public Revocation Registry implements a bitstring status list system for publishing credential revocation status. Instead of verifiers calling the issuer's API to check revocation, each issuer publishes a bitstring status list at a stable URL. Each credential is assigned a position in the bitstring. When a credential is revoked, its bit is flipped. Verifiers fetch the status list and check the bit at the credential's position. This design eliminates the need for real-time issuer API calls during verification, enabling offline verification and reducing issuer infrastructure load.

## Architecture

```mermaid
graph TD
    A[Issuer] -->|revoke credential| B[Revocation Service]
    B -->|update bitstring| C[Status List Generator]
    C -->|sign status list| D[Signature Service]
    D -->|publish to URL| E[Status List Publisher]
    E -->|host at stable URL| F[Web Server]
    
    G[Verifier] -->|fetch status list| H[Status List Fetcher]
    H -->|check cache| I[Redis Cache]
    I -->|cache miss| H
    H -->|fetch from URL| F
    F -->|return status list| H
    H -->|verify signature| J[Signature Verification]
    J -->|extract bit| K[Bit Reader]
    K -->|check revocation status| L[Revocation Status]
    
    M[Holder] -->|verify credential| N[Credential Verification]
    N -->|check revocation| L
```

## Components and Interfaces

### Component 1: Status List Generation Service

**Purpose**: Generate and manage bitstring status lists for credentials.

**Interface**:

```python
class StatusListGenerationService:
    """
    Generates and manages bitstring status lists.
    Each credential is assigned a position in the bitstring.
    """
    
    def create_status_list(
        self,
        issuer: Organization,
        credential_type: str,
        max_credentials: int = 1000000
    ) -> StatusList:
        """
        Create a new status list for an issuer and credential type.
        
        Preconditions:
        - issuer is valid Organization
        - credential_type is valid credential type ID
        - max_credentials is positive integer
        
        Postconditions:
        - StatusList is created with empty bitstring
        - Bitstring size is calculated from max_credentials
        - Status list is stored in database
        - Returns StatusList instance
        """
    
    def allocate_credential_position(
        self,
        status_list: StatusList,
        credential: Credential
    ) -> int:
        """
        Allocate a position in the status list for a credential.
        
        Preconditions:
        - status_list is valid StatusList
        - credential is valid Credential
        - status_list has available positions
        
        Postconditions:
        - Credential is assigned a position in status list
        - Position is recorded in database
        - Position is unique within status list
        - Returns position as integer
        """
    
    def get_credential_position(
        self,
        credential: Credential
    ) -> int | None:
        """
        Get the position of a credential in its status list.
        
        Preconditions:
        - credential is valid Credential
        
        Postconditions:
        - Returns position as integer
        - Returns None if credential not in status list
        """
    
    def set_credential_revoked(
        self,
        credential: Credential,
        revoked: bool = True
    ) -> None:
        """
        Set credential revocation status in bitstring.
        
        Preconditions:
        - credential is valid Credential
        - credential has position in status list
        - revoked is boolean
        
        Postconditions:
        - Bit at credential position is set to revoked value
        - Status list is marked as modified
        - Modification timestamp is recorded
        """
    
    def get_credential_revocation_status(
        self,
        credential: Credential
    ) -> bool:
        """
        Get revocation status of a credential from bitstring.
        
        Preconditions:
        - credential is valid Credential
        - credential has position in status list
        
        Postconditions:
        - Returns True if credential is revoked
        - Returns False if credential is not revoked
        """
    
    def generate_bitstring(
        self,
        status_list: StatusList
    ) -> str:
        """
        Generate bitstring from status list data.
        
        Preconditions:
        - status_list is valid StatusList
        
        Postconditions:
        - Returns bitstring as base64-encoded string
        - Bitstring represents all credential revocation statuses
        - Bitstring is compressed using gzip
        """
    
    def parse_bitstring(
        self,
        bitstring: str
    ) -> list[bool]:
        """
        Parse bitstring to get individual bits.
        
        Preconditions:
        - bitstring is valid base64-encoded string
        
        Postconditions:
        - Returns list of boolean values
        - Each boolean represents revocation status of credential at that position
        """
    
    def get_bit_at_position(
        self,
        bitstring: str,
        position: int
    ) -> bool:
        """
        Get bit value at specific position in bitstring.
        
        Preconditions:
        - bitstring is valid base64-encoded string
        - position is non-negative integer
        - position is within bitstring bounds
        
        Postconditions:
        - Returns True if bit is set (revoked)
        - Returns False if bit is not set (not revoked)
        """
```

### Component 2: Status List Publication Service

**Purpose**: Publish status lists to stable URLs for external access.

**Interface**:

```python
class StatusListPublicationService:
    """
    Publishes status lists to stable endpoints.
    Handles signing, versioning, and caching.
    """
    
    def publish_status_list(
        self,
        status_list: StatusList
    ) -> dict:
        """
        Publish a status list to a stable URL.
        
        Preconditions:
        - status_list is valid StatusList
        - status_list has been modified
        
        Postconditions:
        - Status list is signed with issuer's private key
        - Signed status list is published to stable URL
        - Publication URL is recorded
        - Publication timestamp is recorded
        - Returns publication metadata including URL and timestamp
        """
    
    def get_publication_url(
        self,
        status_list: StatusList
    ) -> str:
        """
        Get the publication URL for a status list.
        
        Preconditions:
        - status_list is valid and published
        
        Postconditions:
        - Returns HTTPS URL where status list is hosted
        - URL is stable and permanent
        """
    
    def update_published_status_list(
        self,
        status_list: StatusList
    ) -> None:
        """
        Update a published status list.
        
        Preconditions:
        - status_list is published
        - status_list has been modified
        
        Postconditions:
        - Published status list is updated
        - Previous version is archived
        - Cache is invalidated
        - Update timestamp is recorded
        """
    
    def unpublish_status_list(
        self,
        status_list: StatusList
    ) -> None:
        """
        Unpublish a status list.
        
        Preconditions:
        - status_list is published
        
        Postconditions:
        - Status list is no longer publicly accessible
        - Status list is marked as unpublished
        - Cache is invalidated
        """
    
    def get_status_list_version(
        self,
        status_list: StatusList,
        version: str = None
    ) -> dict:
        """
        Get a specific version of a published status list.
        
        Preconditions:
        - status_list is published
        - version is optional semantic version
        
        Postconditions:
        - Returns status list data as dict
        - If version specified, returns that version
        - If no version, returns latest version
        """
```

### Component 3: Status List Fetching & Caching Service

**Purpose**: Fetch and cache status lists for efficient verification.

**Interface**:

```python
class StatusListFetchingService:
    """
    Fetches and caches status lists.
    Implements caching with TTL and signature verification.
    """
    
    def fetch_status_list(
        self,
        issuer_did: str,
        credential_type: str,
        use_cache: bool = True,
        cache_ttl: int = 3600
    ) -> dict | None:
        """
        Fetch a status list for an issuer and credential type.
        
        Preconditions:
        - issuer_did is valid DID string
        - credential_type is valid credential type ID
        - use_cache is boolean
        - cache_ttl is positive integer (seconds)
        
        Postconditions:
        - Returns status list data as dict or None if not found
        - If use_cache=True, checks Redis cache first
        - If cache miss, fetches from publication URL
        - Verifies status list signature
        - Caches result with TTL
        - Handles fetch errors gracefully
        """
    
    def fetch_status_list_from_url(
        self,
        url: str,
        timeout: int = 5
    ) -> dict | None:
        """
        Fetch a status list from a URL.
        
        Preconditions:
        - url is valid HTTPS URL
        - timeout is positive integer (seconds)
        
        Postconditions:
        - Fetches status list from URL
        - Verifies status list signature
        - Returns status list data or None if fetch fails
        - Raises exception if signature verification fails
        """
    
    def verify_status_list_signature(
        self,
        status_list_data: dict,
        issuer_public_key: str
    ) -> bool:
        """
        Verify a status list signature.
        
        Preconditions:
        - status_list_data is dict with status list
        - issuer_public_key is valid Ed25519 public key
        
        Postconditions:
        - Returns True if signature is valid
        - Returns False if signature is invalid
        - Raises exception if signature format is invalid
        """
    
    def invalidate_cache(
        self,
        issuer_did: str,
        credential_type: str
    ) -> None:
        """
        Invalidate cached status list.
        
        Preconditions:
        - issuer_did is valid DID string
        - credential_type is valid credential type ID
        
        Postconditions:
        - Status list is removed from cache
        - Next fetch will retrieve fresh status list
        """
    
    def get_cache_stats(self) -> dict:
        """
        Get cache statistics.
        
        Postconditions:
        - Returns dict with: hits, misses, size, ttl_average
        """
```

### Component 4: Revocation Status Checking Service

**Purpose**: Check credential revocation status using status lists.

**Interface**:

```python
class RevocationStatusCheckingService:
    """
    Checks credential revocation status using status lists.
    Handles both online and offline verification.
    """
    
    def check_credential_revocation(
        self,
        credential: Credential,
        use_cache: bool = True
    ) -> bool:
        """
        Check if a credential is revoked.
        
        Preconditions:
        - credential is valid Credential
        - credential has issuer_did and credential_type
        - use_cache is boolean
        
        Postconditions:
        - Returns True if credential is revoked
        - Returns False if credential is not revoked
        - Fetches status list if needed
        - Uses cache if available
        - Handles offline scenarios gracefully
        """
    
    def check_credential_revocation_offline(
        self,
        credential: Credential,
        cached_status_list: dict
    ) -> bool:
        """
        Check credential revocation using cached status list.
        
        Preconditions:
        - credential is valid Credential
        - cached_status_list is dict with status list data
        
        Postconditions:
        - Returns True if credential is revoked
        - Returns False if credential is not revoked
        - Does not make network requests
        """
    
    def get_revocation_status_details(
        self,
        credential: Credential
    ) -> dict:
        """
        Get detailed revocation status information.
        
        Preconditions:
        - credential is valid Credential
        
        Postconditions:
        - Returns dict with: is_revoked, checked_at, status_list_version, cache_used
        """
```

### Component 5: Revocation Event Publishing Service

**Purpose**: Publish revocation events for real-time notification.

**Interface**:

```python
class RevocationEventPublishingService:
    """
    Publishes revocation events for real-time notification.
    Integrates with webhook and event streaming systems.
    """
    
    def publish_revocation_event(
        self,
        credential: Credential,
        reason: str = None
    ) -> None:
        """
        Publish a revocation event.
        
        Preconditions:
        - credential is valid Credential
        - credential is being revoked
        - reason is optional string
        
        Postconditions:
        - Revocation event is published to event stream
        - Webhooks are triggered for subscribers
        - Event is logged in audit trail
        - Holders are notified via push notification
        """
    
    def subscribe_to_revocation_events(
        self,
        issuer_did: str,
        webhook_url: str
    ) -> str:
        """
        Subscribe to revocation events for an issuer.
        
        Preconditions:
        - issuer_did is valid DID string
        - webhook_url is valid HTTPS URL
        
        Postconditions:
        - Subscription is created
        - Webhook is called for all future revocation events
        - Returns subscription ID
        """
    
    def unsubscribe_from_revocation_events(
        self,
        subscription_id: str
    ) -> None:
        """
        Unsubscribe from revocation events.
        
        Preconditions:
        - subscription_id is valid subscription ID
        
        Postconditions:
        - Subscription is deleted
        - Webhook is no longer called
        """
```

## Data Models

### Status List Model

```python
class StatusList(models.Model):
    """
    Stores status lists for credential revocation.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Ownership
    issuer = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name="status_lists")
    credential_type = models.CharField(max_length=255)
    
    # Bitstring data
    bitstring = models.BinaryField(help_text="Compressed bitstring")
    bitstring_size = models.IntegerField(help_text="Number of bits in bitstring")
    
    # Publication
    is_published = models.BooleanField(default=False)
    published_at = models.DateTimeField(null=True, blank=True)
    publication_url = models.URLField(max_length=500, null=True, blank=True)
    
    # Versioning
    version = models.CharField(max_length=50, default="1.0.0")
    previous_version = models.ForeignKey(
        'self',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="next_versions"
    )
    
    # Metadata
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = "status_lists"
        unique_together = [["issuer", "credential_type"]]
        ordering = ["-created_at"]


class CredentialStatusPosition(models.Model):
    """
    Maps credentials to their positions in status lists.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    credential = models.OneToOneField(
        Credential,
        on_delete=models.CASCADE,
        related_name="status_position"
    )
    status_list = models.ForeignKey(
        StatusList,
        on_delete=models.CASCADE,
        related_name="credential_positions"
    )
    
    position = models.IntegerField(help_text="Position in bitstring")
    
    created_at = models.DateTimeField(default=timezone.now)
    
    class Meta:
        db_table = "credential_status_positions"
        unique_together = [["status_list", "position"]]
        indexes = [
            models.Index(fields=["credential", "status_list"]),
        ]


class RevocationEvent(models.Model):
    """
    Records revocation events for audit trail.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    credential = models.ForeignKey(
        Credential,
        on_delete=models.CASCADE,
        related_name="revocation_events"
    )
    
    reason = models.TextField(blank=True)
    revoked_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    
    revoked_at = models.DateTimeField(default=timezone.now)
    
    class Meta:
        db_table = "revocation_events"
        ordering = ["-revoked_at"]
        indexes = [
            models.Index(fields=["credential", "revoked_at"]),
        ]


class RevocationEventSubscription(models.Model):
    """
    Stores webhook subscriptions for revocation events.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    issuer = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name="revocation_subscriptions")
    webhook_url = models.URLField(max_length=500)
    
    is_active = models.BooleanField(default=True)
    
    created_at = models.DateTimeField(default=timezone.now)
    
    class Meta:
        db_table = "revocation_event_subscriptions"
        unique_together = [["issuer", "webhook_url"]]
```

## Correctness Properties

### Property 1: Bitstring Consistency

**Statement**: The bitstring always accurately represents the revocation status of all credentials.

**Formal Specification**:
```
∀ credential ∈ Credential, status_list ∈ StatusList:
  credential.status_list = status_list ∧
  position = credential.status_position.position
  ⟹ get_bit_at_position(status_list.bitstring, position) = credential.is_revoked
```

### Property 2: Position Uniqueness

**Statement**: Each credential has a unique position in its status list.

**Formal Specification**:
```
∀ cred1, cred2 ∈ Credential, status_list ∈ StatusList:
  cred1.status_list = status_list ∧
  cred2.status_list = status_list ∧
  cred1 ≠ cred2
  ⟹ cred1.status_position.position ≠ cred2.status_position.position
```

### Property 3: Revocation Atomicity

**Statement**: Revoking a credential atomically updates the bitstring and records the event.

**Formal Specification**:
```
∀ credential ∈ Credential:
  revoke_credential(credential)
  ⟹ (credential.is_revoked = true ∧
     ∃ event ∈ RevocationEvent where event.credential = credential) ∨
    (credential.is_revoked = false ∧
     ¬∃ event ∈ RevocationEvent where event.credential = credential)
```

### Property 4: Cache Coherence

**Statement**: Cached status lists are invalidated when the source is updated.

**Formal Specification**:
```
∀ status_list ∈ StatusList:
  update_published_status_list(status_list) ⟹
  cache_entry(status_list) is invalidated ∧
  next_fetch_status_list(status_list) fetches fresh data
```

## Error Handling

### Error Scenario 1: Status List Not Found

**Condition**: Attempt to fetch a status list that doesn't exist.

**Response**: Service returns None or raises `StatusListNotFoundException`.

**Recovery**: Caller must handle None return or catch exception.

### Error Scenario 2: Invalid Bitstring Position

**Condition**: Attempt to allocate position beyond bitstring size.

**Response**: Service raises `InvalidBitstringPositionException`.

**Recovery**: Create new status list with larger size.

### Error Scenario 3: Signature Verification Failed

**Condition**: Status list signature doesn't verify against issuer's public key.

**Response**: Service raises `StatusListSignatureVerificationException`.

**Recovery**: Reject status list and do not cache; log security event.

### Error Scenario 4: Network Timeout

**Condition**: HTTP request to fetch status list times out.

**Response**: Service raises `StatusListFetchTimeoutException`.

**Recovery**: Use cached version if available; retry with longer timeout.

### Error Scenario 5: Bitstring Corruption

**Condition**: Bitstring cannot be decompressed or parsed.

**Response**: Service raises `BitstringCorruptionException`.

**Recovery**: Alert administrator; may need to regenerate status list.

## Testing Strategy

### Unit Testing Approach

**Scope**: Bitstring generation, position allocation, revocation status checking.

**Key Test Cases**:
- Create status list with specified size
- Allocate credential position
- Set credential revoked
- Get credential revocation status
- Generate and parse bitstring
- Get bit at position

**Coverage Goals**: >95% line coverage.

### Integration Testing Approach

**Scope**: End-to-end flows: credential issuance → revocation → status list publication → verification.

**Key Test Scenarios**:
- Issue credential and allocate position
- Revoke credential and update bitstring
- Publish status list
- Fetch and cache status list
- Verify credential revocation status
- Verify offline revocation checking

## Performance Considerations

**Bitstring Generation**: Should complete in <100ms for 1M credentials.

**Position Allocation**: Should complete in <10ms.

**Revocation Status Checking**: Should complete in <50ms (with cache).

**Status List Fetching**: Should complete in <500ms (including HTTP).

**Cache Hit Rate**: Target >90% for production deployments.

## Security Considerations

**Status List Signing**: All published status lists must be cryptographically signed.

**HTTPS Only**: All status list URLs must use HTTPS with certificate validation.

**Signature Verification**: All fetched status lists must have signatures verified.

**Cache Poisoning Prevention**: Validate all cached status lists before use.

**Revocation Event Logging**: All revocation events must be logged for audit trail.

**Webhook Security**: Webhook URLs must be HTTPS and validated before use.

## Dependencies

- **cryptography** (Python library): Signature verification
- **requests** (Python library): HTTP client for fetching
- **redis** (Python library): Caching layer
- **gzip**: Bitstring compression
- **base64**: Bitstring encoding
- **Django ORM**: Database models and queries

