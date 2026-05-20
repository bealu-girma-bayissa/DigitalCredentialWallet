"""
Issuer Notification Serializers

Serializers for issuer notification management.
"""

from rest_framework import serializers
from organizations.models import IssuerNotification


class IssuerNotificationSerializer(serializers.ModelSerializer):
    """Serializer for issuer notifications."""
    
    class Meta:
        model = IssuerNotification
        fields = [
            'id',
            'notification_type',
            'title',
            'message',
            'status',
            'created_at',
            'read_at',
            'related_object_id',
            'related_object_type',
        ]
        read_only_fields = [
            'id',
            'created_at',
            'read_at',
        ]


class IssuerNotificationListSerializer(serializers.ModelSerializer):
    """Serializer for listing issuer notifications."""
    
    class Meta:
        model = IssuerNotification
        fields = [
            'id',
            'notification_type',
            'title',
            'message',
            'status',
            'created_at',
            'read_at',
        ]
        read_only_fields = fields


class IssuerNotificationMarkReadSerializer(serializers.Serializer):
    """Serializer for marking notification as read."""
    
    pass  # No fields needed for mark-read action
