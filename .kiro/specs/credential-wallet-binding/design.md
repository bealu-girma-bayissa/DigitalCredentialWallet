
# Design Document: Credential Model & Lifecycle - Explicit Wallet Binding

## Overview

Currently, credentials are stored as immutable signed JWTs with DID links, but ownership is inferred from the DID alone. This creates ambiguity during device recovery and makes it difficult to deterministically answer "which wallet owns this credential?" This design adds an explicit foreign key from Credential to Wallet, making ownership deterministic regardless of how the holder authenticates or recovers their device. The binding is established at issuance time and preserved through device recovery flows.

## Architecture

```mermaid
graph TD
    A[Holder App] -->|authenticate| B[Device Service]
    B -->|resolve wallet| C[Wallet Model]
    C -->|owns credentials| D[Credential Model]
    D -->|binds to| E[Wallet FK]
    
    F[Issuance Service] -->|create credential| D
    D -->|explicit binding| E
    
    G[Device Recovery] -->|preserve wallet| C
    C -->|credentials follow| D
    
    H[Verification Engine] -->|validate ownership| I[Wallet Ownership Check]
    I -->|query credentials| D
```

## Components and Interfaces

### Component 1: Credential Model (Schema Change)

**Purpose**: Add explicit wallet ownership binding to the Credential record.

**Current State**:
```python
class Credential(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    holder_did = models.CharField(max_length=500, db_index=True)
    issuer_did = models.CharField(max_length=500, blank=True)
    organization = models.ForeignKey("organizations.Organization", ...)
    issued_by_user = models.ForeignKey(settings.AUTH_USER_MODEL, ...)
    credential_type = models.ForeignKey(CredentialType, ...)
    credential_jwt = models.TextField()
    status = models.CharField(max_length=20, choices=Status.choices)
    issued_at = models.DateTimeField(default=timezone.now)
    expires_at = models.DateTimeField(null=True, blank=True)
```

**New Field**:
```python
wallet = models.ForeignKey(
    "identity.Wallet",
    on_delete=models.CASCADE,
    related_name="credentials",
    null=True,  # Temporarily nullable for migration
    blank=True,
    db_index=True,
    help_text="Explicit wallet ownership binding"
)
```

**Responsibilities**:
- Store explicit wallet ownership
- Maintain immutability of signed JWT (existing constraint)
- Support efficient queries by wallet + status
- Cascade delete when wallet is deleted (credentials belong to wallet)

### Component 2: Issuance Service (Flow Update)

**Purpose**: Bind credentials to wallet at creation time.

**Interface**:
```python
def issue_credential(
    self,
    issuer,
    holder,  # User object
    organization,
    credential_type,
    credential_data: dict[str, Any],
    credential_option=None,
    expires_at=None,
    request_id=None,
) -> Credential:
    """
    Validate claims, sign credential, and save Credential + claim indexes.
    NOW: Also binds credential to holder's active wallet.
    """
```

**Key Changes**:
1. Resolve holder's active wallet (same logic as DID resolution)
2. Pass wallet to Credential.objects.create()
3. Validate wallet ownership matches holder_did

**Preconditions**:
- `holder` is a User with at least one active Wallet
- `holder.national_id_verified` is True
- Wallet has an active DID

**Postconditions**:
- Credential.wallet is set to holder's active wallet
- Credential.holder_did matches a DID in that wallet
- Credential is queryable by wallet_id

### Component 3: Credential Query Patterns

**Purpose**: Provide efficient query patterns for wallet-scoped credential access.

**Query Patterns**:

```python
# Pattern 1: Get all active credentials for a wallet
credentials = Credential.objects.filter(
    wallet_id=wallet_id,
    status=Credential.Status.ACTIVE
).order_by('-issued_at')

# Pattern 2: Get credentials by wallet + type
credentials = Credential.objects.filter(
    wallet_id=wallet_id,
    credential_type_id=type_id,
    status=Credential.Status.ACTIVE
)

# Pattern 3: Get credentials by wallet + DID (for verification)
credentials = Credential.objects.filter(
    wallet_id=wallet_id,
    holder_did=holder_did,
    status=Credential.Status.ACTIVE
)

# Pattern 4: Count credentials by wallet
count = Credential.objects.filter(
    wallet_id=wallet_id,
    status=Credential.Status.ACTIVE
).count()
```

**Index Strategy**:
```python
class Meta:
    indexes = [
        models.Index(fields=["wallet", "status"]),
        models.Index(fields=["wallet", "credential_type", "status"]),
        models.Index(fields=["holder_did", "status"]),  # Keep for verification
        models.Index(fields=["issuer_did", "status"]),  # Keep for issuer queries
    ]
```

### Component 4: Device Recovery Flow

**Purpose**: Preserve credential-wallet bindings during device recovery.

**Current Recovery Flow**:
1. User authenticates with national ID + OTP
2. New device is registered
3. Holder's DIDs are synced to new device
4. Credentials are queried by holder_did

**Updated Recovery Flow**:
1. User authenticates with national ID + OTP
2. New device is registered
3. Holder's active Wallet is resolved
4. Credentials are queried by wallet_id (not holder_did)
5. Credentials are synced to new device with wallet context

**Key Insight**: Wallet is the stable identity across device recovery. DIDs may change, but wallet ownership is deterministic.

### Component 5: Verification Engine (Ownership Validation)

**Purpose**: Validate wallet ownership before accepting credential presentations.

**Verification Flow**:

```python
def verify_presentation(presentation_jwt, verifier_org):
    """
    Verify a presentation and validate wallet ownership.
    """
    # Step 1: Decode and validate JWT signature
    payload = decode_jwt(presentation_jwt)
    holder_did = payload['holder']
    
    # Step 2: Find credential in database
    credential = Credential.objects.get(
        holder_did=holder_did,
        credential_uuid=payload['credential_uuid']
    )
    
    # Step 3: NEW - Validate wallet ownership
    if not credential.wallet:
        raise VerificationError("Credential has no wallet binding")
    
    wallet = credential.wallet
    if not wallet.is_active:
        raise VerificationError("Credential wallet is inactive")
    
    # Step 4: Validate credential status and expiry
    if credential.status != Credential.Status.ACTIVE:
        raise VerificationError(f"Credential is {credential.status}")
    
    if credential.expires_at and credential.expires_at < timezone.now():
        raise VerificationError("Credential has expired")
    
    # Step 5: Return verified claims
    return {
        'credential_id': credential.id,
        'wallet_id': credential.wallet_id,
        'holder_did': credential.holder_did,
        'verified_claims': extract_claims(payload)
    }
```

**Preconditions**:
- `presentation_jwt` is a valid JWT
- `credential` exists in database
- `credential.wallet` is set (enforced by migration)

**Postconditions**:
- Verification succeeds only if wallet is active
- Verification result includes wallet_id for audit trail
- Ownership is deterministic regardless of DID changes

## Data Models

### Credential (Updated)

```python
class Credential(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    credential_uuid = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    
    # SSI Metadata
    holder_did = models.CharField(max_length=500, db_index=True)
    issuer_did = models.CharField(max_length=500, blank=True)
    
    # NEW: Explicit wallet binding
    wallet = models.ForeignKey(
        "identity.Wallet",
        on_delete=models.CASCADE,
        related_name="credentials",
        null=False,  # After migration, this becomes NOT NULL
        db_index=True,
        help_text="Explicit wallet ownership binding"
    )
    
    # Internal relations
    organization = models.ForeignKey(
        "organizations.Organization",
        on_delete=models.PROTECT,
        related_name="issued_credentials",
    )
    issued_by_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="issued_credentials",
    )
    credential_type = models.ForeignKey(
        CredentialType, on_delete=models.PROTECT, related_name="credentials"
    )
    schema_version = models.PositiveIntegerField(default=1)
    
    # The Payload
    credential_jwt = models.TextField(help_text="Signed VC payload")
    render_metadata = models.JSONField(default=dict, blank=True)
    
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.ACTIVE
    )
    issued_at = models.DateTimeField(default=timezone.now)
    expires_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = "credentials"
        indexes = [
            models.Index(fields=["wallet", "status"]),
            models.Index(fields=["wallet", "credential_type", "status"]),
            models.Index(fields=["holder_did", "status"]),
            models.Index(fields=["issuer_did", "status"]),
        ]
```

### Wallet (No Changes Required)

```python
class Wallet(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="wallets")
    wallet_name = models.CharField(max_length=255)
    device_id = models.CharField(max_length=255, blank=True, null=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
```

## Error Handling

### Error Scenario 1: Credential Without Wallet Binding

**Condition**: Credential exists but wallet field is NULL (legacy data before migration)
**Response**: Verification fails with "Credential has no wallet binding"
**Recovery**: Run backfill migration to assign wallet based on holder_did → DID → Wallet resolution

### Error Scenario 2: Wallet Becomes Inactive

**Condition**: Credential's wallet is marked inactive (e.g., user deleted account)
**Response**: Verification fails with "Credential wallet is inactive"
**Recovery**: User must restore wallet or re-issue credential to new wallet

### Error Scenario 3: Holder Has Multiple Wallets

**Condition**: Holder has multiple active wallets (edge case)
**Response**: Issuance binds to primary wallet (is_primary=True or first created)
**Recovery**: Explicit wallet selection in issuance API if needed

### Error Scenario 4: DID Mismatch After Recovery

**Condition**: Holder recovers device, gets new DID, but credential still has old DID
**Response**: Verification succeeds because wallet_id is the source of truth (not DID)
**Recovery**: No action needed; wallet binding makes DID changes transparent

## Testing Strategy

### Unit Testing Approach

**Test Cases**:
1. Credential creation binds to correct wallet
2. Credential query by wallet_id returns correct results
3. Credential immutability is preserved (JWT cannot be modified)
4. Wallet cascade delete removes credentials
5. Verification validates wallet ownership
6. Verification fails if wallet is inactive

**Coverage Goals**: 100% of new wallet binding logic

### Property-Based Testing Approach

**Property Test Library**: `hypothesis` (Python)

**Properties**:

1. **Credential Ownership Determinism**
   - For any credential C and wallet W, if C.wallet_id == W.id, then C is owned by W
   - Ownership is deterministic regardless of DID changes
   - Ownership is deterministic regardless of device recovery

2. **Wallet Cascade Integrity**
   - If wallet W is deleted, all credentials with wallet_id == W.id are deleted
   - No orphaned credentials exist after wallet deletion

3. **Query Consistency**
   - Query by wallet_id returns same results as query by holder_did (for active wallets)
   - Query by wallet_id + status is consistent with overall credential status

4. **Verification Determinism**
   - Verification result is deterministic: same presentation always succeeds or fails
   - Verification succeeds iff credential.wallet.is_active == True

### Integration Testing Approach

**Scenarios**:
1. End-to-end issuance: Credential is created and bound to wallet
2. End-to-end device recovery: Credentials are accessible after device recovery
3. End-to-end verification: Presentation is verified with wallet ownership check
4. Migration: Existing credentials are backfilled with wallet bindings
5. Wallet deletion: Credentials are cascade deleted

## Performance Considerations

### Query Performance

**Index Strategy**:
- `(wallet, status)`: Fast credential listing by wallet
- `(wallet, credential_type, status)`: Fast filtering by type
- `(holder_did, status)`: Preserve for verification lookups
- `(issuer_did, status)`: Preserve for issuer queries

**Expected Query Times**:
- Get credentials by wallet: O(log n) with index
- Verify credential ownership: O(1) with wallet_id lookup
- Backfill migration: O(n) with batch processing

### Storage Impact

**New Column**: `wallet_id` (UUID, ~16 bytes)
**Estimated Size**: ~16 bytes × number of credentials
**Example**: 1M credentials = ~16 MB additional storage

### Migration Performance

**Backfill Strategy**:
1. Batch process credentials in chunks (e.g., 1000 at a time)
2. For each credential, resolve wallet via holder_did → DID → Wallet
3. Update credential.wallet_id
4. Log any credentials that cannot be resolved (orphaned DIDs)

**Estimated Time**: ~1-5 seconds per 10k credentials (depends on database size)

## Security Considerations

### Ownership Validation

**Threat**: Holder claims ownership of credential they don't own
**Mitigation**: Wallet binding is set at issuance time by issuer, not by holder
**Verification**: Verification engine checks wallet_id before accepting presentation

### Wallet Compromise

**Threat**: Attacker gains access to wallet and can present credentials
**Mitigation**: Wallet is tied to User account; User authentication is required
**Verification**: Device authentication validates proof-of-possession before credential access

### DID Rotation

**Threat**: Holder rotates DID; old credentials become inaccessible
**Mitigation**: Wallet binding is independent of DID; credentials remain accessible
**Verification**: Verification engine uses wallet_id, not holder_did, as source of truth

### Migration Data Integrity

**Threat**: Backfill migration assigns credentials to wrong wallet
**Mitigation**: Validate holder_did → DID → Wallet chain before assignment
**Verification**: Log all assignments; audit trail shows which credentials were backfilled

## Dependencies

- Django ORM (existing)
- SQLite (dev) / PostgreSQL (prod) (existing)
- Wallet model (existing)
- DID model (existing)
- Credential model (existing)
- IssuanceService (existing, to be updated)
- VerificationEngine (existing, to be updated)
- Device recovery flow (existing, to be updated)

## Migration Strategy

### Phase 1: Add Column (Non-Breaking)

```python
# Migration: 0003_credential_add_wallet
class Migration(migrations.Migration):
    operations = [
        migrations.AddField(
            model_name='credential',
            name='wallet',
            field=models.ForeignKey(
                'identity.Wallet',
                on_delete=models.CASCADE,
                related_name='credentials',
                null=True,  # Nullable during migration
                blank=True,
                db_index=True,
            ),
        ),
    ]
```

### Phase 2: Backfill Existing Credentials

```python
# Migration: 0004_credential_backfill_wallet
def backfill_wallet(apps, schema_editor):
    """
    For each credential, resolve wallet via holder_did → DID → Wallet.
    """
    Credential = apps.get_model('credentials', 'Credential')
    DID = apps.get_model('identity', 'DID')
    
    unresolved = []
    for credential in Credential.objects.filter(wallet__isnull=True):
        try:
            did = DID.objects.get(did=credential.holder_did)
            credential.wallet = did.wallet
            credential.save()
        except DID.DoesNotExist:
            unresolved.append(credential.id)
    
    if unresolved:
        print(f"WARNING: {len(unresolved)} credentials could not be resolved")
        # Log to audit trail or raise error depending on policy
```

### Phase 3: Make Column NOT NULL

```python
# Migration: 0005_credential_wallet_not_null
class Migration(migrations.Migration):
    operations = [
        migrations.AlterField(
            model_name='credential',
            name='wallet',
            field=models.ForeignKey(
                'identity.Wallet',
                on_delete=models.CASCADE,
                related_name='credentials',
                null=False,  # Now required
                db_index=True,
            ),
        ),
    ]
```

## Correctness Properties

### Property 1: Ownership Determinism

**Statement**: For any credential C, there exists exactly one wallet W such that C.wallet_id == W.id.

**Formal**: ∀C ∈ Credential, ∃! W ∈ Wallet : C.wallet_id = W.id

**Verification**: 
- At issuance: wallet is resolved and assigned
- At verification: wallet_id is checked before accepting presentation
- At recovery: wallet is preserved across device changes

### Property 2: Wallet Cascade Integrity

**Statement**: If wallet W is deleted, all credentials with wallet_id == W.id are deleted.

**Formal**: ∀W ∈ Wallet, delete(W) ⟹ ∀C ∈ Credential : C.wallet_id = W.id ⟹ delete(C)

**Verification**: Django CASCADE constraint enforces this at database level

### Property 3: Query Consistency

**Statement**: For any wallet W and status S, the set of credentials returned by wallet-based query equals the set returned by DID-based query (for active wallets).

**Formal**: ∀W ∈ Wallet, ∀S ∈ Status : 
  {C : C.wallet_id = W.id ∧ C.status = S} = {C : C.holder_did ∈ W.dids ∧ C.status = S}

**Verification**: Backfill migration ensures all credentials have wallet binding; queries are equivalent

### Property 4: Verification Determinism

**Statement**: Verification of a presentation succeeds iff the credential's wallet is active.

**Formal**: ∀P ∈ Presentation, verify(P) = Success ⟺ P.credential.wallet.is_active = True

**Verification**: Verification engine checks wallet.is_active before returning success

### Property 5: Recovery Transparency

**Statement**: Device recovery does not affect credential accessibility; credentials remain queryable by wallet_id.

**Formal**: ∀D ∈ Device, recover(D) ⟹ ∀C ∈ Credential : query(C.wallet_id) returns C

**Verification**: Device recovery updates Device model, not Credential model; wallet_id is unchanged
