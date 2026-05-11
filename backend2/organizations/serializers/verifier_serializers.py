"""
Verifier Serializers

Serializers for verifier profile and notification management.
"""

from rest_framework import serializers
from verification.models import VerifierProfile, VerifierApiKey


class VerifierProfileSerializer(serializers.ModelSerializer):
    """Serializer for verifier profile."""
    
    organization_name = serializers.CharField(source='organization.name', read_only=True)
    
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
        read_only_fields = [
            'id',
            'total_verifications',
            'created_at',
            'updated_at',
        ]


class VerifierProfileUpdateSerializer(serializers.Serializer):
    """Serializer for updating verifier profile."""
    
    verifier_type = serializers.CharField(required=False, max_length=50)
    purpose = serializers.CharField(required=False, allow_blank=True)
    contact_email = serializers.EmailField(required=False)
    contact_phone = serializers.CharField(required=False, max_length=20, allow_blank=True)
    is_active = serializers.BooleanField(required=False)


class VerifierApiKeySerializer(serializers.ModelSerializer):
    """Serializer for verifier API keys."""
    
    class Meta:
        model = VerifierApiKey
        fields = [
            'id',
            'name',
            'key',
            'is_active',
            'created_at',
            'last_used_at',
        ]
        read_only_fields = [
            'id',
            'key',
            'created_at',
            'last_used_at',
        ]


class VerifierApiKeyCreateSerializer(serializers.Serializer):
    """Serializer for creating verifier API keys."""
    
    name = serializers.CharField(max_length=255)
