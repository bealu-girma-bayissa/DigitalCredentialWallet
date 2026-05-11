"""
Issuer Profile Serializers

Serializers for issuer profile and signatory models.
"""

from rest_framework import serializers
from organizations.models import Organization, Signatory


class SignatorySerializer(serializers.ModelSerializer):
    """Serializer for Signatory model."""
    
    class Meta:
        model = Signatory
        fields = [
            'id',
            'name',
            'title',
            'signature_url',
            'is_primary',
            'is_active',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class IssuerProfileSerializer(serializers.ModelSerializer):
    """Serializer for issuer profile information."""
    
    signatories = SignatorySerializer(many=True, read_only=True)
    issuer_id = serializers.CharField(read_only=True)
    
    class Meta:
        model = Organization
        fields = [
            'id',
            'issuer_id',
            'name',
            'logo_url',
            'seal_url',
            'brand_color',
            'website_url',
            'official_email',
            'official_phone',
            'issuer_status',
            'issuer_approval_date',
            'signatories',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'issuer_id',
            'issuer_status',
            'issuer_approval_date',
            'created_at',
            'updated_at',
        ]
    
    def validate_brand_color(self, value):
        """Validate brand color is valid hex format."""
        if not value.startswith('#') or len(value) != 7:
            raise serializers.ValidationError(
                "Brand color must be in hex format (e.g., #FF5733)"
            )
        return value


class IssuerProfileUpdateSerializer(serializers.Serializer):
    """Serializer for updating issuer profile."""
    
    logo_url = serializers.URLField(required=False, allow_blank=True)
    seal_url = serializers.URLField(required=False, allow_blank=True)
    brand_color = serializers.CharField(required=False, max_length=7)
    website_url = serializers.URLField(required=False, allow_blank=True)
    official_email = serializers.EmailField(required=False)
    official_phone = serializers.CharField(required=False, max_length=20, allow_blank=True)
    
    def validate_brand_color(self, value):
        """Validate brand color is valid hex format."""
        if value and (not value.startswith('#') or len(value) != 7):
            raise serializers.ValidationError(
                "Brand color must be in hex format (e.g., #FF5733)"
            )
        return value


class SignatoryCreateSerializer(serializers.Serializer):
    """Serializer for creating a signatory."""
    
    name = serializers.CharField(max_length=255)
    title = serializers.CharField(max_length=255)
    signature_url = serializers.URLField()
    is_primary = serializers.BooleanField(default=False)


class SignatoryUpdateSerializer(serializers.Serializer):
    """Serializer for updating a signatory."""
    
    name = serializers.CharField(max_length=255, required=False)
    title = serializers.CharField(max_length=255, required=False)
    signature_url = serializers.URLField(required=False)
    is_primary = serializers.BooleanField(required=False)
