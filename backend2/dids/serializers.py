"""
Serializers for DID API endpoints.

Handles serialization/deserialization of DID-related data for REST API.
"""

from rest_framework import serializers
from dids.models import DID, DIDDocument, DIDKey


class DIDKeySerializer(serializers.ModelSerializer):
    """Serializer for DIDKey model."""
    
    class Meta:
        model = DIDKey
        fields = [
            'id',
            'key_id',
            'key_type',
            'public_key_pem',
            'purposes',
            'is_active',
            'created_at',
            'revoked_at'
        ]
        read_only_fields = ['id', 'created_at', 'revoked_at']


class DIDDocumentSerializer(serializers.ModelSerializer):
    """Serializer for DIDDocument model."""
    
    keys = DIDKeySerializer(source='keys', many=True, read_only=True)
    
    class Meta:
        model = DIDDocument
        fields = [
            'id',
            'did',
            'version',
            'document_json',
            'is_published',
            'published_at',
            'keys',
            'created_at',
            'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'published_at']


class DIDSerializer(serializers.ModelSerializer):
    """Serializer for DID model."""
    
    document = serializers.SerializerMethodField()
    
    class Meta:
        model = DID
        fields = [
            'id',
            'did_string',
            'method',
            'owner_organization',
            'owner_user',
            'is_published',
            'publication_url',
            'published_at',
            'document',
            'metadata',
            'created_at',
            'updated_at'
        ]
        read_only_fields = [
            'id',
            'did_string',
            'is_published',
            'publication_url',
            'published_at',
            'created_at',
            'updated_at'
        ]
    
    def get_document(self, obj):
        """Get DID document if it exists."""
        try:
            return DIDDocumentSerializer(obj.document).data
        except DIDDocument.DoesNotExist:
            return None


class GenerateIssuerDIDSerializer(serializers.Serializer):
    """Serializer for generating issuer DIDs."""
    
    organization_id = serializers.UUIDField(required=True)
    method = serializers.ChoiceField(choices=['web', 'ion'], required=True)
    domain = serializers.CharField(max_length=255, required=False, allow_blank=True)
    
    def validate(self, data):
        """Validate that domain is provided for did:web method."""
        if data['method'] == 'web' and not data.get('domain'):
            raise serializers.ValidationError(
                "domain is required for did:web method"
            )
        return data


class GenerateHolderDIDSerializer(serializers.Serializer):
    """Serializer for generating holder DIDs."""
    
    method = serializers.ChoiceField(choices=['key', 'web'], required=True)
    wallet_id = serializers.UUIDField(required=False, allow_null=True)


class PublishDIDSerializer(serializers.Serializer):
    """Serializer for publishing DIDs."""
    
    pass  # No additional fields needed


class DIDMetadataSerializer(serializers.Serializer):
    """Serializer for DID metadata."""
    
    did_string = serializers.CharField(read_only=True)
    method = serializers.CharField(read_only=True)
    owner_organization = serializers.SerializerMethodField()
    owner_user = serializers.SerializerMethodField()
    is_published = serializers.BooleanField(read_only=True)
    publication_url = serializers.URLField(read_only=True, allow_null=True)
    published_at = serializers.DateTimeField(read_only=True, allow_null=True)
    created_at = serializers.DateTimeField(read_only=True)
    updated_at = serializers.DateTimeField(read_only=True)
    
    def get_owner_organization(self, obj):
        """Get owner organization name."""
        if obj.owner_organization:
            return obj.owner_organization.name
        return None
    
    def get_owner_user(self, obj):
        """Get owner user email."""
        if obj.owner_user:
            return obj.owner_user.email
        return None


class KeyRotationEventSerializer(serializers.Serializer):
    """Serializer for key rotation events."""
    
    id = serializers.UUIDField(read_only=True)
    did = serializers.CharField(read_only=True)
    old_key_id = serializers.CharField(read_only=True)
    new_key_id = serializers.CharField(read_only=True)
    reason = serializers.CharField(read_only=True, allow_null=True)
    rotated_at = serializers.DateTimeField(read_only=True)
