"""
Verifier and Verification History Serializers

Serializers for verifier profiles, verification history, and dashboard data.
"""

from rest_framework import serializers
from verification.models import VerifierProfile, VerificationHistory, VerificationRevocationReason


class VerifierProfileSerializer(serializers.ModelSerializer):
    """Serializer for verifier profile."""
    
    class Meta:
        model = VerifierProfile
        fields = [
            'id',
            'organization_name',
            'verifier_type',
            'purpose',
            'contact_email',
            'contact_phone',
            'total_verifications',
            'is_active',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'total_verifications', 'created_at', 'updated_at']


class VerificationHistorySerializer(serializers.ModelSerializer):
    """Serializer for verification history."""
    
    issuer_info = serializers.SerializerMethodField()
    
    class Meta:
        model = VerificationHistory
        fields = [
            'id',
            'verified_at',
            'verification_method',
            'result',
            'credential_title',
            'holder_name',
            'issuer_name',
            'issuer_logo_url',
            'issuer_info',
            'credential_status',
            'credential_issued_at',
            'credential_expires_at',
        ]
        read_only_fields = fields
    
    def get_issuer_info(self, obj):
        """Get issuer information."""
        return {
            'name': obj.issuer_name,
            'logo_url': obj.issuer_logo_url,
        }


class VerificationHistoryDetailSerializer(serializers.ModelSerializer):
    """Detailed serializer for verification history with revocation reason."""
    
    revocation_reason = serializers.SerializerMethodField()
    issuer_info = serializers.SerializerMethodField()
    
    class Meta:
        model = VerificationHistory
        fields = [
            'id',
            'verified_at',
            'verification_method',
            'result',
            'credential_title',
            'holder_name',
            'issuer_name',
            'issuer_logo_url',
            'issuer_info',
            'credential_status',
            'credential_issued_at',
            'credential_expires_at',
            'revocation_reason',
        ]
        read_only_fields = fields
    
    def get_issuer_info(self, obj):
        """Get issuer information."""
        return {
            'name': obj.issuer_name,
            'logo_url': obj.issuer_logo_url,
        }
    
    def get_revocation_reason(self, obj):
        """Get revocation reason if credential is revoked."""
        if obj.result == 'revoked':
            try:
                reason = obj.credential.revocation_reason
                return {
                    'reason': reason.reason,
                    'revoked_at': reason.revoked_at,
                }
            except:
                return None
        return None


class VerificationHistoryFilterSerializer(serializers.Serializer):
    """Serializer for filtering verification history."""
    
    result = serializers.ChoiceField(
        choices=['valid', 'revoked', 'expired', 'not_found', 'invalid'],
        required=False,
        help_text="Filter by verification result"
    )
    issuer_name = serializers.CharField(
        required=False,
        help_text="Filter by issuer name"
    )
    start_date = serializers.DateTimeField(
        required=False,
        help_text="Filter by start date"
    )
    end_date = serializers.DateTimeField(
        required=False,
        help_text="Filter by end date"
    )
    verification_method = serializers.ChoiceField(
        choices=['url', 'qr', 'api'],
        required=False,
        help_text="Filter by verification method"
    )


class VerifierDashboardSerializer(serializers.Serializer):
    """Serializer for verifier dashboard data."""
    
    total_verifications = serializers.IntegerField()
    verifications_by_result = serializers.DictField()
    verifications_by_method = serializers.DictField()
    recent_verifications = VerificationHistorySerializer(many=True)
    organization_name = serializers.CharField()
    verifier_type = serializers.CharField()


class PublicVerificationPageSerializer(serializers.Serializer):
    """
    Serializer for public verification page (Role 4B - Guest Verifier).
    
    Shows limited information - no sensitive holder data beyond what's on the credential.
    """
    
    valid = serializers.BooleanField()
    status = serializers.CharField()  # active, revoked, expired, not_found
    credential_title = serializers.CharField()
    holder_name = serializers.CharField()
    issuer_name = serializers.CharField()
    issuer_logo_url = serializers.URLField(required=False, allow_null=True)
    issued_at = serializers.DateTimeField()
    expires_at = serializers.DateTimeField(required=False, allow_null=True)
    
    # For revoked credentials
    revocation_reason = serializers.CharField(required=False, allow_null=True)
    
    # Call to action for guests
    register_prompt = serializers.SerializerMethodField()
    
    def get_register_prompt(self, obj):
        """Prompt guest to register if they want to save history."""
        return {
            'message': 'Want to save this verification to your history?',
            'action': 'Register on the platform to keep a record of all verifications',
            'register_url': '/register?role=verifier',
        }
