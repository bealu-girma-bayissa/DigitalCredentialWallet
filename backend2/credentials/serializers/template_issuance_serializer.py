"""
Template Issuance Serializers

Serializers for template-based credential issuance operations.
"""

from rest_framework import serializers


class SingleCredentialIssueSerializer(serializers.Serializer):
    """Serializer for issuing a single credential from a template."""
    
    holder_email = serializers.EmailField(required=True)
    field_values = serializers.JSONField(required=True)
    expiry_days = serializers.IntegerField(required=False, allow_null=True)
    reason = serializers.CharField(required=False, allow_blank=True)


class BulkCredentialValidateSerializer(serializers.Serializer):
    """Serializer for validating CSV file for bulk issuance."""
    
    csv_file = serializers.FileField(required=True)


class BulkCredentialIssueSerializer(serializers.Serializer):
    """Serializer for bulk credential issuance from CSV."""
    
    csv_file = serializers.FileField(required=True)
    expiry_days = serializers.IntegerField(required=False, allow_null=True)


class CredentialRevokeSerializer(serializers.Serializer):
    """Serializer for revoking a credential."""
    
    reason = serializers.CharField(required=False, allow_blank=True)


class CredentialExpireSerializer(serializers.Serializer):
    """Serializer for manually expiring a credential."""
    
    reason = serializers.CharField(required=False, allow_blank=True)


class CredentialSetExpirySerializer(serializers.Serializer):
    """Serializer for setting credential expiry date."""
    
    expiry_days = serializers.IntegerField(required=True, min_value=1)


class BulkIssuanceResultSerializer(serializers.Serializer):
    """Serializer for bulk issuance results."""
    
    row = serializers.IntegerField()
    holder_email = serializers.EmailField()
    status = serializers.ChoiceField(choices=['success', 'failed'])
    credential_id = serializers.UUIDField(required=False, allow_null=True)
    error = serializers.CharField(required=False, allow_blank=True)


class BulkIssuanceResponseSerializer(serializers.Serializer):
    """Serializer for bulk issuance response."""
    
    total = serializers.IntegerField()
    success = serializers.IntegerField()
    failed = serializers.IntegerField()
    results = BulkIssuanceResultSerializer(many=True)


class CredentialPreviewSerializer(serializers.Serializer):
    """Serializer for credential preview."""
    
    template_id = serializers.UUIDField()
    template_name = serializers.CharField()
    rendered_content = serializers.CharField()
    field_values = serializers.JSONField()
    qr_code = serializers.CharField()
    issuer_info = serializers.JSONField()


class CredentialStatsSerializer(serializers.Serializer):
    """Serializer for credential statistics."""
    
    total_issued = serializers.IntegerField()
    active = serializers.IntegerField()
    revoked = serializers.IntegerField()
    expired = serializers.IntegerField()
    by_template = serializers.JSONField()
    by_date = serializers.JSONField()
