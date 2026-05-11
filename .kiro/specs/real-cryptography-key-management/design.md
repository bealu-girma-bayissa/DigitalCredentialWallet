# Design Document: Real Cryptography & Key Management

## Overview

This design replaces all placeholder cryptography with production-grade Ed25519 key generation, asymmetric signing, and signature verification. It implements secure key storage using Django's encryption utilities and optional KMS/HSM integration for enterprise deployments. The system ensures that credentials are cryptographically signed by issuers, presentations are signed by holders, and all signatures are verified using public keys resolved from DID documents—establishing the cryptographic foundation of the trust chain.

## Architecture

```mermaid
graph TD
    A[Issuer] -->|generate keypair| B[Key Generation Service]
    B -->|store encrypted| C[Key Storage Service]
    C -->|HSM/KMS| D[Hardware Security Module]
    
    E[Credential Payload] -->|sign with issuer key| F[Signature Service]
    F -->|retrieve key| C
    F -->|Ed25519 sign| G[Signed Credential JWT]
    
    H[Holder] -->|generate keypair| B
    H -->|store in secure enclave| I[Mobile Secure Storage]
    
    J[Presentation] -->|sign with holder key| F
    F -->|Ed25519 sign| K[Signed Presentation]
    
    L[Verifier] -->|resolve issuer DID| M[DID Resolution]
    M -->|extract public key| N[Public Key]
    N -->|verify signature| O[Signature Verification Service]
    O -->|Ed25519 verify| P[Verification Result]
    
    Q[Holder] -->|resolve issuer DID| M
    Q -->|verify credential signature| O
```

## Components and Interfaces

### Component 1: Key Generation Service

**Purpose**: Generate cryptographic keypairs using Ed25519 algorithm for issuers and holders.

**Interface**:

```python
class KeyGenerationService:
    """
    Generates Ed25519 keypairs for issuers and holders.
    Supports key generation for different purposes: signing, encryption, authentication.
    """
    
    def generate_ed25519_keypair(
        self,
        purpose: str = "signing"  # "signing", "encryption", "authentication"
    ) -> tuple[str, str]:
        """
        Generate an Ed25519 keypair.
        
        Preconditions:
        - purpose is one of: "signing", "encryption", "authentication"
        
        Postconditions:
        - Returns (public_key, private_key) tuple
        - Both keys in PEM format
        - Public key is 32 bytes (Ed25519)
        - Private key is 64 bytes (Ed25519 seed + public key)
        - Keys are cryptographically secure random
        """
    
    def generate_issuer_keypair(
        self,
        organization: Organization
    ) -> tuple[str, str]:
        """
        Generate a keypair for an issuer organization.
        
        Preconditions:
        - organization is valid and accredited
        
        Postconditions:
        - Returns (public_key, private_key) tuple
        - Private key is immediately encrypted and stored
        - Public key is returned for DID document
        - Keypair is recorded in audit log
        """
    
    def generate_holder_keypair(
        self,
        wallet: Wallet
    ) -> tuple[str, str]:
        """
        Generate a keypair for a holder wallet.
        
        Preconditions:
        - wallet is valid and belongs to a holder user
        
        Postconditions:
        - Returns (public_key, private_key) tuple
        - Private key is encrypted and stored in secure enclave (mobile) or KMS (backend)
        - Public key is used for DID document
        - Keypair is recorded in audit log
        """
    
    def derive_keypair_from_seed(
        self,
        seed: bytes,
        index: int = 0
    ) -> tuple[str, str]:
        """
        Derive a keypair from a seed (for recovery).
        
        Preconditions:
        - seed is 32 bytes (256 bits)
        - index is non-negative integer
        
        Postconditions:
        - Returns (public_key, private_key) tuple
        - Derivation is deterministic: same seed + index = same keypair
        - Follows BIP-32 hierarchical derivation
        """
    
    def generate_recovery_seed(self) -> bytes:
        """
        Generate a recovery seed for wallet backup.
        
        Postconditions:
        - Returns 32 bytes of cryptographically secure random data
        - Seed can be converted to BIP-39 mnemonic
        - Seed can be used to derive keypair deterministically
        """
```

### Component 2: Key Storage Service

**Purpose**: Securely store private keys with encryption at rest and optional HSM/KMS integration.

**Interface**:

```python
class KeyStorageService:
    """
    Manages secure storage of private keys.
    Supports encrypted storage in database and optional HSM/KMS backends.
    """
    
    def store_private_key(
        self,
        key_id: str,
        private_key: str,
        owner: User | Organization,
        key_type: str = "Ed25519",
        metadata: dict = None
    ) -> StoredKey:
        """
        Store a private key securely.
        
        Preconditions:
        - key_id is unique identifier
        - private_key is valid PEM-formatted key
        - owner is User or Organization
        - key_type is supported algorithm
        - metadata is optional dict
        
        Postconditions:
        - Private key is encrypted using Django's encryption
        - Encrypted key is stored in database
        - Metadata is stored unencrypted
        - Key access is logged
        - Returns StoredKey instance
        """
    
    def retrieve_private_key(
        self,
        key_id: str,
        owner: User | Organization
    ) -> str | None:
        """
        Retrieve a stored private key.
        
        Preconditions:
        - key_id is valid
        - owner is User or Organization
        - caller has permission to access key
        
        Postconditions:
        - Returns decrypted private key in PEM format
        - Access is logged with timestamp and caller
        - Returns None if key not found or access denied
        """
    
    def delete_private_key(
        self,
        key_id: str,
        owner: User | Organization
    ) -> None:
        """
        Delete a stored private key.
        
        Preconditions:
        - key_id is valid
        - owner is User or Organization
        - caller has permission to delete key
        
        Postconditions:
        - Private key is securely deleted from storage
        - Deletion is logged with timestamp and reason
        - Key cannot be recovered
        """
    
    def rotate_private_key(
        self,
        old_key_id: str,
        new_key_id: str,
        new_private_key: str,
        owner: User | Organization
    ) -> None:
        """
        Rotate a private key.
        
        Preconditions:
        - old_key_id and new_key_id are valid
        - new_private_key is valid PEM-formatted key
        - owner is User or Organization
        
        Postconditions:
        - Old key is marked as inactive
        - New key is stored and marked as active
        - Rotation is logged with timestamp
        - Old key is securely deleted after grace period
        """
    
    def list_keys_for_owner(
        self,
        owner: User | Organization,
        include_inactive: bool = False
    ) -> list[StoredKey]:
        """
        List all keys owned by a user or organization.
        
        Preconditions:
        - owner is valid User or Organization
        - include_inactive is boolean
        
        Postconditions:
        - Returns list of StoredKey instances
        - Excludes inactive keys unless include_inactive=True
        - Does not return private key material
        """
    
    def get_active_key(
        self,
        owner: User | Organization
    ) -> StoredKey | None:
        """
        Get the currently active key for an owner.
        
        Preconditions:
        - owner is valid User or Organization
        
        Postconditions:
        - Returns active StoredKey instance
        - Returns None if no active key exists
        """
```

### Component 3: Signature Service

**Purpose**: Create and verify cryptographic signatures using Ed25519.

**Interface**:

```python
class SignatureService:
    """
    Creates and verifies Ed25519 signatures.
    Handles credential signing at issuance and presentation signing at verification.
    """
    
    def sign_credential(
        self,
        credential_payload: dict,
        issuer: Organization,
        key_id: str = None
    ) -> str:
        """
        Sign a credential payload to create a JWT.
        
        Preconditions:
        - credential_payload is dict with credential claims
        - issuer is valid Organization
        - key_id is optional specific key identifier
        
        Postconditions:
        - Returns signed JWT string
        - JWT header includes: alg="EdDSA", kid=key_id, typ="JWT"
        - JWT payload includes: credential_payload + iss, iat, exp
        - JWT signature is Ed25519 signature of header.payload
        - Signing is logged with timestamp and key_id
        """
    
    def sign_presentation(
        self,
        presentation_payload: dict,
        holder: Wallet,
        key_id: str = None
    ) -> str:
        """
        Sign a presentation payload to create a signed presentation.
        
        Preconditions:
        - presentation_payload is dict with presentation claims
        - holder is valid Wallet
        - key_id is optional specific key identifier
        
        Postconditions:
        - Returns signed JWT string
        - JWT header includes: alg="EdDSA", kid=key_id, typ="VP"
        - JWT payload includes: presentation_payload + iss, iat, nonce
        - JWT signature is Ed25519 signature of header.payload
        - Signing is logged with timestamp and key_id
        """
    
    def verify_credential_signature(
        self,
        credential_jwt: str,
        issuer_public_key: str,
        issuer_did: str = None
    ) -> bool:
        """
        Verify a credential JWT signature.
        
        Preconditions:
        - credential_jwt is valid JWT string
        - issuer_public_key is valid Ed25519 public key in PEM format
        - issuer_did is optional for logging
        
        Postconditions:
        - Returns True if signature is valid
        - Returns False if signature is invalid
        - Raises exception if JWT format is invalid
        - Verification is logged with result and timestamp
        """
    
    def verify_presentation_signature(
        self,
        presentation_jwt: str,
        holder_public_key: str,
        holder_did: str = None
    ) -> bool:
        """
        Verify a presentation JWT signature.
        
        Preconditions:
        - presentation_jwt is valid JWT string
        - holder_public_key is valid Ed25519 public key in PEM format
        - holder_did is optional for logging
        
        Postconditions:
        - Returns True if signature is valid
        - Returns False if signature is invalid
        - Raises exception if JWT format is invalid
        - Verification is logged with result and timestamp
        """
    
    def extract_jwt_payload(
        self,
        jwt: str,
        verify_signature: bool = False,
        public_key: str = None
    ) -> dict:
        """
        Extract payload from a JWT.
        
        Preconditions:
        - jwt is valid JWT string
        - verify_signature is boolean
        - public_key is required if verify_signature=True
        
        Postconditions:
        - Returns decoded JWT payload as dict
        - If verify_signature=True, verifies signature before returning
        - Raises exception if JWT format is invalid
        - Raises exception if signature verification fails
        """
    
    def get_jwt_header(
        self,
        jwt: str
    ) -> dict:
        """
        Extract header from a JWT.
        
        Preconditions:
        - jwt is valid JWT string
        
        Postconditions:
        - Returns decoded JWT header as dict
        - Includes: alg, kid, typ
        """
```

### Component 4: Credential Signing at Issuance

**Purpose**: Integrate signature service into credential issuance flow.

**Interface**:

```python
class CredentialSigningService:
    """
    Handles credential signing during issuance.
    Integrates with IssuanceService to sign credentials atomically.
    """
    
    def sign_and_store_credential(
        self,
        credential_data: dict,
        issuer: Organization,
        holder_did: str,
        wallet: Wallet
    ) -> Credential:
        """
        Sign a credential and store it.
        
        Preconditions:
        - credential_data is dict with claims
        - issuer is valid Organization
        - holder_did is valid DID string
        - wallet is valid Wallet
        
        Postconditions:
        - Credential is signed using issuer's active key
        - Signed JWT is stored in credential.jwt field
        - Credential is stored in database
        - Signing is logged with timestamp and key_id
        - Returns Credential instance
        """
    
    def verify_stored_credential(
        self,
        credential: Credential
    ) -> bool:
        """
        Verify a stored credential's signature.
        
        Preconditions:
        - credential is valid Credential instance
        - credential.jwt is valid JWT string
        - credential.issuer_did is valid DID
        
        Postconditions:
        - Resolves issuer DID to get public key
        - Verifies credential JWT signature
        - Returns True if signature is valid
        - Returns False if signature is invalid
        - Logs verification result
        """
```

### Component 5: Presentation Signing at Verification

**Purpose**: Integrate signature service into presentation verification flow.

**Interface**:

```python
class PresentationSigningService:
    """
    Handles presentation signing during verification.
    Integrates with verification engine to verify presentation signatures.
    """
    
    def sign_presentation(
        self,
        credentials: list[Credential],
        holder_wallet: Wallet,
        verifier_did: str,
        nonce: str
    ) -> str:
        """
        Sign a presentation with holder's key.
        
        Preconditions:
        - credentials is list of Credential instances
        - holder_wallet is valid Wallet
        - verifier_did is valid DID string
        - nonce is unique string from verification request
        
        Postconditions:
        - Presentation payload is constructed with credentials and nonce
        - Presentation is signed using holder's active key
        - Returns signed presentation JWT
        - Signing is logged with timestamp and key_id
        """
    
    def verify_presentation(
        self,
        presentation_jwt: str,
        holder_did: str,
        expected_nonce: str
    ) -> tuple[bool, dict]:
        """
        Verify a presentation JWT.
        
        Preconditions:
        - presentation_jwt is valid JWT string
        - holder_did is valid DID string
        - expected_nonce is nonce from verification request
        
        Postconditions:
        - Resolves holder DID to get public key
        - Verifies presentation JWT signature
        - Verifies nonce matches expected_nonce
        - Returns (is_valid, details) tuple
        - details includes: signature_valid, nonce_valid, key_id, timestamp
        - Logs verification result
        """
```

## Data Models

### Stored Key Model

```python
class StoredKey(models.Model):
    """
    Stores encrypted private keys.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Key identification
    key_id = models.CharField(max_length=255, unique=True)
    key_type = models.CharField(max_length=50, default="Ed25519")  # Ed25519, secp256k1, RSA
    
    # Ownership
    owner_user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="stored_keys"
    )
    owner_organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="stored_keys"
    )
    
    # Encrypted key material
    encrypted_private_key = models.BinaryField(help_text="Encrypted private key")
    public_key = models.TextField(help_text="Public key in PEM format")
    
    # Key status
    is_active = models.BooleanField(default=True)
    rotated_at = models.DateTimeField(null=True, blank=True)
    
    # Metadata
    purpose = models.CharField(
        max_length=50,
        choices=[("signing", "Signing"), ("encryption", "Encryption"), ("authentication", "Authentication")],
        default="signing"
    )
    metadata = models.JSONField(default=dict, blank=True)
    
    # Audit
    created_at = models.DateTimeField(default=timezone.now)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name="created_keys")
    
    class Meta:
        db_table = "stored_keys"
        indexes = [
            models.Index(fields=["owner_user", "is_active"]),
            models.Index(fields=["owner_organization", "is_active"]),
            models.Index(fields=["key_id"]),
        ]


class SignatureAuditLog(models.Model):
    """
    Audit log for all signature operations.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Operation
    operation = models.CharField(
        max_length=50,
        choices=[
            ("sign_credential", "Sign Credential"),
            ("sign_presentation", "Sign Presentation"),
            ("verify_credential", "Verify Credential"),
            ("verify_presentation", "Verify Presentation"),
        ]
    )
    
    # Key information
    key_id = models.CharField(max_length=255)
    key_type = models.CharField(max_length=50)
    
    # Subject information
    subject_type = models.CharField(max_length=50)  # "credential", "presentation"
    subject_id = models.CharField(max_length=255)
    
    # Result
    success = models.BooleanField()
    error_message = models.TextField(blank=True)
    
    # Metadata
    actor = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name="signature_audits")
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(blank=True)
    
    created_at = models.DateTimeField(default=timezone.now)
    
    class Meta:
        db_table = "signature_audit_logs"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["key_id", "created_at"]),
            models.Index(fields=["subject_id", "created_at"]),
        ]
```

## Correctness Properties

### Property 1: Signature Determinism

**Statement**: Signing the same payload with the same key always produces the same signature.

**Formal Specification**:
```
∀ payload ∈ Payload, key ∈ PrivateKey:
  sign(payload, key) = sig1 ∧
  sign(payload, key) = sig2
  ⟹ sig1 = sig2
```

### Property 2: Signature Verification Correctness

**Statement**: A signature created with a private key verifies with the corresponding public key.

**Formal Specification**:
```
∀ payload ∈ Payload, (pk_priv, pk_pub) ∈ KeyPair:
  sig = sign(payload, pk_priv)
  ⟹ verify(payload, sig, pk_pub) = true
```

### Property 3: Signature Non-Forgery

**Statement**: A signature created with one private key cannot be verified with a different public key.

**Formal Specification**:
```
∀ payload ∈ Payload, (pk1_priv, pk1_pub) ∈ KeyPair, (pk2_priv, pk2_pub) ∈ KeyPair:
  pk1_pub ≠ pk2_pub ∧
  sig = sign(payload, pk1_priv)
  ⟹ verify(payload, sig, pk2_pub) = false
```

### Property 4: Key Rotation Atomicity

**Statement**: Key rotation is atomic: either both old key is marked inactive and new key is marked active, or neither.

**Formal Specification**:
```
∀ old_key ∈ StoredKey, new_key ∈ StoredKey:
  rotate_key(old_key, new_key)
  ⟹ (old_key.is_active = false ∧ new_key.is_active = true) ∨
     (old_key.is_active = true ∧ new_key.is_active = false)
```

### Property 5: Encryption at Rest

**Statement**: Private keys are always encrypted when stored in database.

**Formal Specification**:
```
∀ key ∈ StoredKey:
  key.encrypted_private_key ≠ plaintext(key.private_key)
```

## Error Handling

### Error Scenario 1: Key Not Found

**Condition**: Attempt to retrieve a key that doesn't exist.

**Response**: Service returns None or raises `KeyNotFoundException`.

**Recovery**: Caller must handle None return or catch exception.

### Error Scenario 2: Invalid Signature

**Condition**: Signature verification fails.

**Response**: Service returns False or raises `SignatureVerificationException`.

**Recovery**: Reject credential/presentation and log security event.

### Error Scenario 3: Key Decryption Failed

**Condition**: Encrypted key cannot be decrypted (corrupted or wrong encryption key).

**Response**: Service raises `KeyDecryptionException`.

**Recovery**: Alert administrator; key may be unrecoverable.

### Error Scenario 4: Invalid JWT Format

**Condition**: JWT string is malformed or missing required fields.

**Response**: Service raises `InvalidJWTFormatException`.

**Recovery**: Reject JWT and log error.

### Error Scenario 5: Nonce Mismatch

**Condition**: Presentation nonce doesn't match verification request nonce.

**Response**: Service returns False with details.

**Recovery**: Reject presentation as potential replay attack.

## Testing Strategy

### Unit Testing Approach

**Scope**: Key generation, signing, verification, key storage.

**Key Test Cases**:
- Generate Ed25519 keypair
- Sign credential payload
- Verify credential signature with correct key
- Verify credential signature fails with wrong key
- Store private key encrypted
- Retrieve and decrypt private key
- Rotate key and verify old key inactive
- Extract JWT payload
- Verify nonce in presentation

**Coverage Goals**: >95% line coverage.

### Property-Based Testing Approach

**Property Test Library**: `hypothesis` (Python)

**Properties to Test**:

1. **Signature Determinism**: Signing same payload with same key produces same signature.
2. **Signature Verification Correctness**: Signature created with private key verifies with public key.
3. **Signature Non-Forgery**: Signature with one key doesn't verify with different key.

### Integration Testing Approach

**Scope**: End-to-end flows: key generation → credential signing → verification.

**Key Test Scenarios**:
- Generate issuer keypair, sign credential, verify signature
- Generate holder keypair, sign presentation, verify signature
- Rotate issuer key, verify old credentials still verify
- Rotate holder key, verify old presentations still verify
- Verify credential with wrong issuer key fails
- Verify presentation with wrong holder key fails
- Verify presentation with wrong nonce fails

## Performance Considerations

**Key Generation**: Ed25519 key generation should complete in <100ms.

**Signing**: Credential signing should complete in <50ms.

**Verification**: Signature verification should complete in <50ms.

**Key Storage**: Encryption/decryption should complete in <10ms.

**Batch Operations**: Support batch signing of multiple credentials for efficiency.

## Security Considerations

**Key Generation**: Use cryptographically secure random number generator (os.urandom).

**Key Storage**: Private keys encrypted using Django's encryption utilities (Fernet).

**Key Rotation**: Implement grace period before deleting old keys to allow verification of old signatures.

**Audit Logging**: All signature operations logged with timestamp, actor, and result.

**Access Control**: Key retrieval restricted to authorized users/organizations.

**Nonce Validation**: Nonces must be unique and checked for replay attacks.

**JWT Validation**: Validate JWT format, expiry, and required fields before verification.

## Dependencies

- **cryptography** (Python library): Ed25519 key generation and signing
- **PyJWT** (Python library): JWT creation and verification
- **Django encryption utilities**: Private key encryption at rest
- **hashlib**: Hashing for key IDs
- **secrets**: Cryptographically secure random generation

