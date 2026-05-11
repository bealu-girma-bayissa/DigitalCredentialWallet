"""
Issuer Settings Serializers

Serializers for issuer settings, preferences, and security configurations.
"""

from rest_framework import serializers


class IssuerSettingsSerializer(serializers.Serializer):
    """Serializer for complete issuer settings."""
    
    profile = serializers.DictField()
    branding = serializers.DictField()
    status = serializers.DictField()
    contact = serializers.DictField()


class IssuerBrandingSerializer(serializers.Serializer):
    """Serializer for issuer branding settings."""
    
    logo_url = serializers.URLField(required=False, allow_blank=True)
    seal_url = serializers.URLField(required=False, allow_blank=True)
    brand_color = serializers.CharField(
        required=False,
        max_length=7,
        help_text="Hex color format (e.g., #FF5733)"
    )
    
    def validate_brand_color(self, value):
        """Validate hex color format."""
        if value and (not value.startswith('#') or len(value) != 7):
            raise serializers.ValidationError(
                "Invalid color format. Use hex format like #FF5733"
            )
        return value


class IssuerContactInfoSerializer(serializers.Serializer):
    """Serializer for issuer contact information."""
    
    official_email = serializers.EmailField(required=False)
    official_phone = serializers.CharField(
        required=False,
        max_length=20,
        allow_blank=True
    )
    website_url = serializers.URLField(required=False, allow_blank=True)


class IssuerNotificationPreferencesSerializer(serializers.Serializer):
    """Serializer for issuer notification preferences."""
    
    email_on_credential_issued = serializers.BooleanField(required=False)
    email_on_credential_revoked = serializers.BooleanField(required=False)
    email_on_bulk_job_complete = serializers.BooleanField(required=False)
    email_on_verification_activity = serializers.BooleanField(required=False)
    email_on_account_status_change = serializers.BooleanField(required=False)
    email_on_security_alert = serializers.BooleanField(required=False)
    push_notifications = serializers.BooleanField(required=False)
    notification_frequency = serializers.ChoiceField(
        choices=['immediate', 'daily', 'weekly'],
        required=False
    )


class IssuerSecuritySettingsSerializer(serializers.Serializer):
    """Serializer for issuer security settings."""
    
    api_enabled = serializers.BooleanField(required=False)
    api_rate_limit = serializers.IntegerField(
        required=False,
        min_value=1,
        help_text="Requests per hour"
    )
    ip_whitelist_enabled = serializers.BooleanField(required=False)
    ip_whitelist = serializers.ListField(
        child=serializers.IPAddressField(),
        required=False
    )
    webhook_enabled = serializers.BooleanField(required=False)
    webhook_url = serializers.URLField(required=False, allow_blank=True)
    webhook_secret = serializers.CharField(required=False, allow_blank=True)
    audit_log_retention_days = serializers.IntegerField(
        required=False,
        min_value=1,
        help_text="Days to retain audit logs"
    )
    
    def validate_webhook_url(self, value):
        """Validate webhook URL uses HTTPS."""
        if value and not value.startswith('https://'):
            raise serializers.ValidationError(
                "Webhook URL must use HTTPS protocol"
            )
        return value


class IssuerApiCredentialsSerializer(serializers.Serializer):
    """Serializer for issuer API credentials."""
    
    client_id = serializers.CharField(read_only=True)
    client_secret = serializers.CharField(read_only=True)
    sandbox_enabled = serializers.BooleanField(read_only=True)
    production_enabled = serializers.BooleanField(read_only=True)


class IssuerAuditLogSerializer(serializers.Serializer):
    """Serializer for issuer audit log."""
    
    id = serializers.CharField()
    action = serializers.CharField()
    description = serializers.CharField()
    performed_by = serializers.CharField()
    ip_address = serializers.CharField(allow_null=True)
    timestamp = serializers.DateTimeField()


class IssuerAuditLogListSerializer(serializers.Serializer):
    """Serializer for issuer audit log list."""
    
    total = serializers.IntegerField()
    limit = serializers.IntegerField()
    offset = serializers.IntegerField()
    logs = IssuerAuditLogSerializer(many=True)
