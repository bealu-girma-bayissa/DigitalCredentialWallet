"""
Admin Portal Serializers
"""

from rest_framework import serializers
from .models import AdminNotification, AdminAuditLog, PlatformStatistics, UserNotification, UserNotificationRecipient
from organizations.models import Organization, OrganizationType
from trust_registry.models import IssuerAccreditation
from credentials.models import Credential
from identity.models import User


class AdminNotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = AdminNotification
        fields = [
            'id', 'notification_type', 'title', 'message',
            'related_object_id', 'related_object_type', 'is_read', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class AdminAuditLogSerializer(serializers.ModelSerializer):
    admin_email = serializers.CharField(source='admin_user.email', read_only=True)
    
    class Meta:
        model = AdminAuditLog
        fields = [
            'id', 'admin_email', 'action_type', 'description',
            'related_object_id', 'related_object_type', 'changes',
            'ip_address', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class PlatformStatisticsSerializer(serializers.ModelSerializer):
    class Meta:
        model = PlatformStatistics
        fields = [
            'id', 'date',
            'total_issuers', 'active_issuers', 'pending_issuers', 'revoked_issuers',
            'total_credentials_issued', 'active_credentials', 'revoked_credentials', 'expired_credentials',
            'total_verifications', 'successful_verifications', 'failed_verifications',
            'total_holders', 'total_verifiers',
            'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class IssuerApplicationSerializer(serializers.ModelSerializer):
    """Serializer for issuer applications (pending organizations)"""
    
    accreditation_status = serializers.SerializerMethodField()
    
    class Meta:
        model = Organization
        fields = [
            'id', 'name', 'organization_type',
            'official_email', 'official_phone', 'website_url', 'is_active',
            'accreditation_status', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_accreditation_status(self, obj):
        try:
            accreditation = obj.issuer_accreditation
            return {
                'status': accreditation.status,
                'type': accreditation.accreditation_type,
                'level': accreditation.accreditation_level,
                'valid_until': accreditation.valid_until.isoformat()
            }
        except:
            return None


class IssuerDetailSerializer(serializers.ModelSerializer):
    """Detailed issuer information for admin"""
    
    accreditation = serializers.SerializerMethodField()
    credential_count = serializers.SerializerMethodField()
    active_credential_count = serializers.SerializerMethodField()
    is_accredited = serializers.SerializerMethodField()
    
    class Meta:
        model = Organization
        fields = [
            'id', 'name', 'organization_type',
            'official_email', 'official_phone', 'website_url', 'is_active', 'is_accredited',
            'accreditation', 'credential_count', 'active_credential_count',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_is_accredited(self, obj):
        """Check if organization has an approved accreditation"""
        try:
            accreditation = obj.issuer_accreditation
            return accreditation.status == 'approved'
        except:
            return False
    
    def get_accreditation(self, obj):
        try:
            accreditation = obj.issuer_accreditation
            return {
                'id': str(accreditation.id),
                'status': accreditation.status,
                'type': accreditation.accreditation_type,
                'level': accreditation.accreditation_level,
                'valid_from': accreditation.valid_from.isoformat(),
                'valid_until': accreditation.valid_until.isoformat(),
                'trust_score': accreditation.trust_score,
                'notes': accreditation.accreditation_notes
            }
        except:
            return None
    
    def get_credential_count(self, obj):
        return Credential.objects.filter(organization=obj).count()
    
    def get_active_credential_count(self, obj):
        return Credential.objects.filter(
            organization=obj,
            status=Credential.Status.ACTIVE
        ).count()


class CredentialOverviewSerializer(serializers.ModelSerializer):
    """Overview of credentials for admin dashboard"""
    
    issuer_name = serializers.CharField(source='organization.name', read_only=True)
    holder_name = serializers.SerializerMethodField()
    
    class Meta:
        model = Credential
        fields = [
            'id', 'credential_uuid', 'issuer_name', 'holder_name',
            'credential_type_id', 'status', 'issued_at', 'expires_at',
            'created_at'
        ]
        read_only_fields = ['id', 'created_at']
    
    def get_holder_name(self, obj):
        try:
            if obj.wallet and obj.wallet.holder:
                return obj.wallet.holder.username
        except:
            pass
        return 'Unknown'


class VerificationLogSerializer(serializers.Serializer):
    """Serializer for verification logs"""
    
    id = serializers.CharField()
    credential_id = serializers.CharField()
    issuer_name = serializers.CharField()
    verifier_name = serializers.CharField()
    verification_result = serializers.CharField()
    verified_at = serializers.DateTimeField()
    ip_address = serializers.CharField(required=False)


class AdminProfileSerializer(serializers.ModelSerializer):
    """Serializer for admin profile"""
    
    class Meta:
        model = User
        fields = [
            'id', 'email', 'username', 'phone_number',
            'role', 'is_active', 'created_at'
        ]
        read_only_fields = ['id', 'role', 'created_at']
    
    def to_representation(self, instance):
        data = super().to_representation(instance)
        # Map fields to frontend expectations
        data['firstName'] = instance.username or ''
        data['lastName'] = ''
        data['phone'] = instance.phone_number or ''
        data['organization'] = 'Digital Credential Platform'
        data['joinDate'] = instance.created_at.isoformat()
        data['isActive'] = instance.is_active
        return data


class UserNotificationSerializer(serializers.ModelSerializer):
    """Serializer for user notifications"""
    
    admin_email = serializers.CharField(source='admin_user.email', read_only=True)
    
    class Meta:
        model = UserNotification
        fields = [
            'id', 'admin_email', 'title', 'message',
            'recipient_type', 'target_user_id', 'target_organization_id',
            'status', 'recipients_count', 'sent_count', 'failed_count',
            'created_at', 'sent_at'
        ]
        read_only_fields = ['id', 'admin_email', 'status', 'recipients_count', 'sent_count', 'failed_count', 'created_at', 'sent_at']


class UserNotificationRecipientSerializer(serializers.ModelSerializer):
    """Serializer for notification recipients"""
    
    recipient_email = serializers.CharField(source='recipient_user.email', read_only=True)
    recipient_role = serializers.CharField(source='recipient_user.role', read_only=True)
    
    class Meta:
        model = UserNotificationRecipient
        fields = [
            'id', 'notification', 'recipient_email', 'recipient_role',
            'status', 'delivered_at', 'read_at'
        ]
        read_only_fields = ['id', 'delivered_at', 'read_at']


class OrganizationTypeSerializer(serializers.ModelSerializer):
    """Serializer for organization types management"""
    
    org_count = serializers.SerializerMethodField()
    
    class Meta:
        model = OrganizationType
        fields = [
            'id', 'name', 'description', 'is_active',
            'org_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_org_count(self, obj):
        """Get count of organizations using this type"""
        return obj.organizations.filter(is_active=True).count()

