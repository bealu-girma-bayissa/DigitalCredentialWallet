"""
Trust Registry Serializers

Serializers for trust registry API endpoints.
"""

from rest_framework import serializers
from django.utils import timezone

from .models import (
    IssuerAccreditation,
    CredentialTypeAuthorization,
    VerifierAuthorization,
    AccreditationAuditLog,
)
from organizations.models import Organization
from credentials.models import CredentialType


class IssuerAccreditationSerializer(serializers.ModelSerializer):
    """Serializer for IssuerAccreditation."""
    
    organization_name = serializers.CharField(
        source='organization.name',
        read_only=True
    )
    is_valid = serializers.SerializerMethodField()
    is_expired = serializers.SerializerMethodField()
    
    class Meta:
        model = IssuerAccreditation
        fields = [
            'id',
            'organization',
            'organization_name',
            'issuer_did',
            'status',
            'accreditation_type',
            'accreditation_level',
            'trust_score',
            'issued_at',
            'valid_from',
            'valid_until',
            'is_valid',
            'is_expired',
            'accreditation_metadata',
            'accreditation_notes',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'issued_at',
            'created_at',
            'updated_at',
        ]
    
    def get_is_valid(self, obj) -> bool:
        return obj.is_valid()
    
    def get_is_expired(self, obj) -> bool:
        return obj.is_expired()


class CreateIssuerAccreditationSerializer(serializers.Serializer):
    """Serializer for creating issuer accreditation."""
    
    organization_id = serializers.UUIDField()
    issuer_did = serializers.CharField(max_length=255)
    valid_until = serializers.DateTimeField()
    accreditation_type = serializers.ChoiceField(
        choices=IssuerAccreditation.AccreditationType.choices,
        default=IssuerAccreditation.AccreditationType.PROVISIONAL
    )
    accreditation_level = serializers.IntegerField(
        default=1,
        min_value=1,
        max_value=5
    )
    notes = serializers.CharField(required=False, allow_blank=True)
    metadata = serializers.JSONField(required=False, default=dict)
    
    def validate_organization_id(self, value):
        try:
            Organization.objects.get(id=value)
        except Organization.DoesNotExist:
            raise serializers.ValidationError("Organization not found")
        return value
    
    def validate_valid_until(self, value):
        if value <= timezone.now():
            raise serializers.ValidationError(
                "Expiration date must be in the future"
            )
        return value


class CredentialTypeAuthorizationSerializer(serializers.ModelSerializer):
    """Serializer for CredentialTypeAuthorization."""
    
    issuer_name = serializers.CharField(
        source='issuer_accreditation.organization.name',
        read_only=True
    )
    credential_type_name = serializers.CharField(
        source='credential_type.name',
        read_only=True
    )
    is_valid = serializers.SerializerMethodField()
    can_issue = serializers.SerializerMethodField()
    
    class Meta:
        model = CredentialTypeAuthorization
        fields = [
            'id',
            'issuer_accreditation',
            'issuer_name',
            'credential_type',
            'credential_type_name',
            'status',
            'valid_from',
            'valid_until',
            'is_valid',
            'can_issue',
            'max_issuances_per_month',
            'issuances_this_month',
            'total_issuances',
            'authorization_metadata',
            'authorization_notes',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'issuances_this_month',
            'total_issuances',
            'created_at',
            'updated_at',
        ]
    
    def get_is_valid(self, obj) -> bool:
        return obj.is_valid()
    
    def get_can_issue(self, obj) -> bool:
        return obj.can_issue()


class AuthorizeCredentialTypeSerializer(serializers.Serializer):
    """Serializer for authorizing credential type."""
    
    issuer_accreditation_id = serializers.UUIDField()
    credential_type_id = serializers.UUIDField()
    valid_until = serializers.DateTimeField()
    max_issuances_per_month = serializers.IntegerField(
        required=False,
        allow_null=True
    )
    notes = serializers.CharField(required=False, allow_blank=True)
    metadata = serializers.JSONField(required=False, default=dict)
    
    def validate_issuer_accreditation_id(self, value):
        try:
            IssuerAccreditation.objects.get(id=value)
        except IssuerAccreditation.DoesNotExist:
            raise serializers.ValidationError("Issuer accreditation not found")
        return value
    
    def validate_credential_type_id(self, value):
        try:
            CredentialType.objects.get(id=value)
        except CredentialType.DoesNotExist:
            raise serializers.ValidationError("Credential type not found")
        return value
    
    def validate_valid_until(self, value):
        if value <= timezone.now():
            raise serializers.ValidationError(
                "Expiration date must be in the future"
            )
        return value


class VerifierAuthorizationSerializer(serializers.ModelSerializer):
    """Serializer for VerifierAuthorization."""
    
    organization_name = serializers.CharField(
        source='organization.name',
        read_only=True
    )
    is_valid = serializers.SerializerMethodField()
    can_verify = serializers.SerializerMethodField()
    
    class Meta:
        model = VerifierAuthorization
        fields = [
            'id',
            'organization',
            'organization_name',
            'verifier_did',
            'status',
            'verification_scope',
            'issued_at',
            'valid_from',
            'valid_until',
            'is_valid',
            'can_verify',
            'max_verifications_per_day',
            'verifications_today',
            'total_verifications',
            'authorization_metadata',
            'authorization_notes',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'issued_at',
            'verifications_today',
            'total_verifications',
            'created_at',
            'updated_at',
        ]
    
    def get_is_valid(self, obj) -> bool:
        return obj.is_valid()
    
    def get_can_verify(self, obj) -> bool:
        return obj.can_verify()


class AuthorizeVerifierSerializer(serializers.Serializer):
    """Serializer for authorizing verifier."""
    
    organization_id = serializers.UUIDField()
    verifier_did = serializers.CharField(max_length=255)
    valid_until = serializers.DateTimeField()
    verification_scope = serializers.ChoiceField(
        choices=VerifierAuthorization.VerificationScope.choices,
        default=VerifierAuthorization.VerificationScope.LIMITED
    )
    max_verifications_per_day = serializers.IntegerField(
        required=False,
        allow_null=True
    )
    notes = serializers.CharField(required=False, allow_blank=True)
    metadata = serializers.JSONField(required=False, default=dict)
    
    def validate_organization_id(self, value):
        try:
            Organization.objects.get(id=value)
        except Organization.DoesNotExist:
            raise serializers.ValidationError("Organization not found")
        return value
    
    def validate_valid_until(self, value):
        if value <= timezone.now():
            raise serializers.ValidationError(
                "Expiration date must be in the future"
            )
        return value


class AccreditationAuditLogSerializer(serializers.ModelSerializer):
    """Serializer for AccreditationAuditLog."""
    
    performed_by_email = serializers.CharField(
        source='performed_by.email',
        read_only=True
    )
    
    class Meta:
        model = AccreditationAuditLog
        fields = [
            'id',
            'issuer_accreditation',
            'verifier_authorization',
            'action',
            'description',
            'old_values',
            'new_values',
            'performed_by',
            'performed_by_email',
            'ip_address',
            'created_at',
        ]
        read_only_fields = [
            'id',
            'created_at',
        ]


class TrustRegistryStatusSerializer(serializers.Serializer):
    """Serializer for trust registry status."""
    
    issuer_did = serializers.CharField()
    is_accredited = serializers.BooleanField()
    accreditation_status = serializers.CharField(allow_null=True)
    trust_score = serializers.FloatField()
    accreditation_level = serializers.IntegerField(allow_null=True)
    valid_until = serializers.DateTimeField(allow_null=True)
    authorized_credential_types = serializers.ListField(
        child=serializers.DictField()
    )


class VerifierStatusSerializer(serializers.Serializer):
    """Serializer for verifier status."""
    
    verifier_did = serializers.CharField()
    is_authorized = serializers.BooleanField()
    authorization_status = serializers.CharField(allow_null=True)
    verification_scope = serializers.CharField(allow_null=True)
    valid_until = serializers.DateTimeField(allow_null=True)
    verifications_today = serializers.IntegerField(allow_null=True)
    max_verifications_per_day = serializers.IntegerField(allow_null=True)
