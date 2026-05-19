"""
Holder Credential Serializers

Serializers for holder credential API responses.
"""

from rest_framework import serializers
from credentials.models import Credential


class IssuerInfoSerializer(serializers.Serializer):
    """Serializer for issuer information."""
    
    organization_id = serializers.CharField()
    organization_name = serializers.CharField()
    issuer_id = serializers.CharField(required=False, allow_null=True)
    logo_url = serializers.URLField(required=False, allow_null=True)
    seal_url = serializers.URLField(required=False, allow_null=True)
    brand_color = serializers.CharField(required=False)


class HolderCredentialListSerializer(serializers.Serializer):
    """Serializer for credential list (holder view)."""
    
    id = serializers.CharField()
    credential_uuid = serializers.CharField()
    wallet_id = serializers.SerializerMethodField()
    holder_did = serializers.CharField(read_only=True)
    status = serializers.CharField()
    issued_at = serializers.DateTimeField()
    expires_at = serializers.DateTimeField(required=False, allow_null=True)
    
    # Template info
    template_name = serializers.SerializerMethodField()
    template_type = serializers.SerializerMethodField()
    
    # Issuer info
    issuer_name = serializers.SerializerMethodField()
    issuer_logo_url = serializers.SerializerMethodField()
    
    # Verification info
    verification_count = serializers.SerializerMethodField()

    def get_wallet_id(self, obj):
        return str(obj.wallet_id) if obj.wallet_id else None
    
    def get_template_name(self, obj):
        return obj.render_metadata.get('template_name', 'Unknown')
    
    def get_template_type(self, obj):
        return obj.render_metadata.get('template_type', 'Unknown')
    
    def get_issuer_name(self, obj):
        return obj.organization.name
    
    def get_issuer_logo_url(self, obj):
        return obj.organization.logo_url
    
    def get_verification_count(self, obj):
        try:
            return obj.verification_tracking.verification_count
        except:
            return 0


class HolderCredentialDetailSerializer(serializers.Serializer):
    """Serializer for credential detail (holder view)."""
    
    id = serializers.CharField()
    credential_uuid = serializers.CharField()
    wallet_id = serializers.SerializerMethodField()
    holder_did = serializers.CharField(read_only=True)
    status = serializers.CharField()
    issued_at = serializers.DateTimeField()
    expires_at = serializers.DateTimeField(required=False, allow_null=True)
    
    # Template info
    template_name = serializers.SerializerMethodField()
    template_type = serializers.SerializerMethodField()
    title = serializers.SerializerMethodField()
    body_text = serializers.SerializerMethodField()

    def get_wallet_id(self, obj):
        return str(obj.wallet_id) if obj.wallet_id else None
    
    # Issuer info
    issuer_info = serializers.SerializerMethodField()
    
    # Field values (only for registered holders)
    field_values = serializers.SerializerMethodField()
    
    # Verification info
    verification_url = serializers.SerializerMethodField()
    verification_count = serializers.SerializerMethodField()
    
    # PDF info
    pdf_url = serializers.SerializerMethodField()
    qr_code = serializers.SerializerMethodField()
    
    def get_template_name(self, obj):
        return obj.render_metadata.get('template_name', 'Unknown')
    
    def get_template_type(self, obj):
        return obj.render_metadata.get('template_type', 'Unknown')
    
    def get_title(self, obj):
        return obj.render_metadata.get('title', '')
    
    def get_body_text(self, obj):
        return obj.render_metadata.get('body_text', '')
    
    def get_issuer_info(self, obj):
        return {
            'organization_id': str(obj.organization.id),
            'organization_name': obj.organization.name,
            'issuer_id': str(obj.organization.issuer_id) if obj.organization.issuer_id else None,
            'logo_url': obj.organization.logo_url,
            'seal_url': obj.organization.seal_url,
            'brand_color': obj.organization.brand_color,
        }
    
    def get_field_values(self, obj):
        return obj.render_metadata.get('field_values', {})
    
    def get_verification_url(self, obj):
        try:
            verification = obj.verification_tracking
            return verification.verification_url
        except:
            return None
    
    def get_verification_count(self, obj):
        try:
            return obj.verification_tracking.verification_count
        except:
            return 0
    
    def get_pdf_url(self, obj):
        return obj.render_metadata.get('pdf_url')
    
    def get_qr_code(self, obj):
        return obj.render_metadata.get('qr_code')


class HolderCredentialDownloadSerializer(serializers.Serializer):
    """Serializer for credential download."""
    
    credential_id = serializers.CharField()
    credential_uuid = serializers.CharField()
    pdf_url = serializers.URLField()
    template_name = serializers.CharField()
    issued_at = serializers.DateTimeField()
    expires_at = serializers.DateTimeField(required=False, allow_null=True)
    
    def to_representation(self, instance):
        return {
            'credential_id': str(instance.id),
            'credential_uuid': str(instance.credential_uuid),
            'pdf_url': instance.render_metadata.get('pdf_url'),
            'template_name': instance.render_metadata.get('template_name', 'Credential'),
            'issued_at': instance.issued_at,
            'expires_at': instance.expires_at,
            'download_url': f"/api/credentials/holder/credentials/{instance.id}/download-pdf/",
        }


class HolderVerificationActivitySerializer(serializers.Serializer):
    """Serializer for holder verification activity."""
    
    credential_id = serializers.CharField()
    total_verifications = serializers.IntegerField()
    last_verified_at = serializers.DateTimeField(required=False, allow_null=True)
    verifications_by_method = serializers.DictField()
    verifications_by_status = serializers.DictField()
    daily_statistics = serializers.DictField()
