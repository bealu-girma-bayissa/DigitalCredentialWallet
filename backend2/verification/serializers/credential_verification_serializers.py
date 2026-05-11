"""
Credential Verification Serializers

Serializers for credential verification API responses.
"""

from rest_framework import serializers
from datetime import datetime


class CredentialVerificationSerializer(serializers.Serializer):
    """Serializer for credential verification response."""
    
    valid = serializers.BooleanField()
    credential_id = serializers.CharField(required=False)
    credential_uuid = serializers.CharField(required=False)
    status = serializers.CharField()
    issued_at = serializers.DateTimeField(required=False)
    expires_at = serializers.DateTimeField(required=False, allow_null=True)
    verification_count = serializers.IntegerField(required=False)
    last_verified_at = serializers.DateTimeField(required=False, allow_null=True)
    error = serializers.CharField(required=False)
    
    issuer_info = serializers.DictField(required=False)
    verification_rules = serializers.ListField(required=False)


class IssuerInfoSerializer(serializers.Serializer):
    """Serializer for issuer information."""
    
    organization_id = serializers.CharField()
    organization_name = serializers.CharField()
    issuer_id = serializers.CharField(required=False, allow_null=True)
    logo_url = serializers.URLField(required=False, allow_null=True)
    seal_url = serializers.URLField(required=False, allow_null=True)
    brand_color = serializers.CharField(required=False)


class VerificationRuleSerializer(serializers.Serializer):
    """Serializer for verification rule result."""
    
    rule = serializers.CharField()
    passed = serializers.BooleanField()
    message = serializers.CharField(required=False)


class CredentialVerificationStatusSerializer(serializers.Serializer):
    """Serializer for credential verification status."""
    
    credential_id = serializers.CharField()
    status = serializers.CharField()
    is_verifiable = serializers.BooleanField()
    verification_count = serializers.IntegerField()
    last_verified_at = serializers.DateTimeField(required=False, allow_null=True)
    issued_at = serializers.DateTimeField()
    expires_at = serializers.DateTimeField(required=False, allow_null=True)
    issuer_info = IssuerInfoSerializer()


class VerificationLogEntrySerializer(serializers.Serializer):
    """Serializer for a single verification log entry."""
    
    verified_at = serializers.DateTimeField()
    verification_method = serializers.CharField()
    is_valid = serializers.BooleanField()
    verification_status = serializers.CharField()
    ip_address = serializers.IPAddressField(required=False, allow_null=True)


class CredentialVerificationHistorySerializer(serializers.Serializer):
    """Serializer for credential verification history."""
    
    credential_id = serializers.CharField()
    history = VerificationLogEntrySerializer(many=True)
    total_count = serializers.SerializerMethodField()
    
    def get_total_count(self, obj):
        return len(obj.get('history', []))


class VerificationMethodStatsSerializer(serializers.Serializer):
    """Serializer for verification method statistics."""
    
    url = serializers.IntegerField(required=False)
    qr = serializers.IntegerField(required=False)
    api = serializers.IntegerField(required=False)
    manual = serializers.IntegerField(required=False)


class VerificationStatusStatsSerializer(serializers.Serializer):
    """Serializer for verification status statistics."""
    
    active = serializers.IntegerField(required=False)
    revoked = serializers.IntegerField(required=False)
    expired = serializers.IntegerField(required=False)
    invalid = serializers.IntegerField(required=False)


class DailyVerificationStatsSerializer(serializers.Serializer):
    """Serializer for daily verification statistics."""
    
    date = serializers.DateField()
    count = serializers.IntegerField()


class CredentialVerificationStatisticsSerializer(serializers.Serializer):
    """Serializer for credential verification statistics."""
    
    credential_id = serializers.CharField()
    total_verifications = serializers.IntegerField()
    verifications_by_method = VerificationMethodStatsSerializer()
    verifications_by_status = VerificationStatusStatsSerializer()
    daily_statistics = serializers.DictField(required=False)
    last_verified_at = serializers.DateTimeField(required=False, allow_null=True)
    first_verified_at = serializers.DateTimeField(required=False, allow_null=True)
