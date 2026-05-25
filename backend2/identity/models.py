import uuid

from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models
from django.utils import timezone


class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("Email is required")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)
        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    ROLE_CHOICES = [('holder', 'Holder'), ('issuer', 'Issuer'), ('verifier', 'Verifier'), ('admin', 'Admin')]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True, max_length=255, null=True, blank=True)  # Optional for holders
    username = models.CharField(max_length=150, unique=True, null=True, blank=True)
    
    # User name fields
    first_name = models.CharField(max_length=150, null=True, blank=True)
    last_name = models.CharField(max_length=150, null=True, blank=True)
    
    # National ID (primary identifier for holders)
    national_id = models.CharField(max_length=50, unique=True, null=True, blank=True, db_index=True)
    phone_number = models.CharField(max_length=20, null=True, blank=True)  # From NID registry
    
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='holder')
    organization_id = models.UUIDField(null=True, blank=True)
    national_id_verified = models.BooleanField(default=False)
    
    # Sync metadata for offline-first mobile app
    last_sync_at = models.DateTimeField(null=True, blank=True)
    sync_token = models.CharField(max_length=255, null=True, blank=True, db_index=True)  # For sync authentication
    
    registration_step = models.CharField(
        max_length=20, 
        choices=[
            ('step1', 'Personal info completed'),
            ('step2', 'Organization created'),
            ('step3', 'Documents uploaded'),
            ('step4', 'Submitted'),
            ('complete', 'Fully registered')
        ],
        default='step1'
    )
    pending_organization_id = models.UUIDField(null=True, blank=True)
    user_status = models.CharField(
        max_length=20,
        choices=[
            ('active', 'Active'),
            ('pending_org', 'Waiting for organization approval'),
            ('suspended', 'Blocked by admin')
        ],
        default='active'
    )
    
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    
    # Two-Factor Authentication fields
    two_factor_enabled = models.BooleanField(default=False)
    two_factor_secret = models.CharField(max_length=255, null=True, blank=True)  # Encrypted TOTP secret
    two_factor_backup_codes = models.JSONField(default=list, blank=True)  # List of unused backup codes

    objects = UserManager()
    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    class Meta:
        db_table = "users"
        verbose_name = "User"
        verbose_name_plural = "Users"
        ordering = ["-created_at"]

    def __str__(self):
        return self.email or self.username or self.national_id or f"user-{self.id}"


class HolderIdentity(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="identity")
    
    fayda_sub = models.CharField(max_length=255, unique=True)
    full_name = models.CharField(max_length=255)
    dob = models.DateField(null=True, blank=True)
    gender = models.CharField(max_length=20, null=True, blank=True)
    address = models.TextField(null=True, blank=True)
    photo = models.TextField(null=True, blank=True) # Base64 or URL
    
    ekyc_timestamp = models.DateTimeField(default=timezone.now)
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "holder_identity"


class Wallet(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="wallets")
    wallet_name = models.CharField(max_length=255)
    device_id = models.CharField(max_length=255, blank=True, null=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "wallets"
        verbose_name = "Wallet"
        verbose_name_plural = "Wallets"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.user.email} - {self.wallet_name}"


class DID(models.Model):
    """
    Wallet-level DID for holders.
    
    NOTE: There is also a DID registry model in the `dids` app
    (`dids.models.DID`) used for organization/issuer DIDs with
    full DID Documents. This model is simpler — it links a DID
    string to a holder's wallet for credential storage and presentation.
    
    The two models serve different purposes:
    - identity.DID: Wallet-bound, for holder credential management
    - dids.DID: Registry with DID Documents, for issuer/org identity
    """
    DID_KEY = "key"
    DID_WEB = "web"
    DID_ION = "ion"
    DID_ETHR = "ethr"

    METHOD_CHOICES = [
        (DID_KEY, "did:key"),
        (DID_WEB, "did:web"),
        (DID_ION, "did:ion"),
        (DID_ETHR, "did:ethr"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    wallet = models.ForeignKey(Wallet, on_delete=models.CASCADE, related_name="dids")
    did = models.CharField(max_length=500, unique=True, db_index=True)
    method = models.CharField(max_length=20, choices=METHOD_CHOICES, default=DID_KEY)
    is_primary = models.BooleanField(default=False)
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        db_table = "dids"
        verbose_name = "Wallet DID"
        verbose_name_plural = "Wallet DIDs"
        ordering = ["-created_at"]

    def __str__(self):
        return self.did


class DIDKey(models.Model):
    """
    Wallet-level DID key for holders.
    
    See note on DID above about the relationship between
    wallet-level DIDs (identity app) and registry DIDs (dids app).
    """
    ED25519 = "Ed25519"
    SECP256K1 = "secp256k1"
    RSA = "RSA"

    ALGORITHM_CHOICES = [
        (ED25519, "Ed25519"),
        (SECP256K1, "secp256k1"),
        (RSA, "RSA"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    did = models.ForeignKey(DID, on_delete=models.CASCADE, related_name="keys")
    public_key = models.TextField()
    private_key_encrypted = models.TextField(blank=True)
    algorithm = models.CharField(max_length=20, choices=ALGORITHM_CHOICES, default=ED25519)
    key_id = models.CharField(max_length=255)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        db_table = "did_keys"
        verbose_name = "Wallet DID Key"
        verbose_name_plural = "Wallet DID Keys"

    def __str__(self):
        return f"{self.did.did}#{self.key_id}"


class OTPCode(models.Model):
    """Temporary OTP codes for holder registration/authentication"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    national_id = models.CharField(max_length=50, db_index=True)
    phone_number = models.CharField(max_length=20)
    code = models.CharField(max_length=6)
    expires_at = models.DateTimeField()
    verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        db_table = "otp_codes"
        indexes = [
            models.Index(fields=['national_id', 'code', 'expires_at']),
        ]

    def is_valid(self):
        """Check if OTP is still valid"""
        return not self.verified and timezone.now() < self.expires_at


class DeviceRegistration(models.Model):
    """Track registered devices for holders (for device-based authentication)"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="devices")
    device_id = models.CharField(max_length=255, db_index=True)
    device_name = models.CharField(max_length=255, null=True, blank=True)
    device_public_key = models.TextField()  # For proof of possession
    is_active = models.BooleanField(default=True)
    last_used_at = models.DateTimeField(default=timezone.now)
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        db_table = "device_registrations"
        unique_together = [['user', 'device_id']]