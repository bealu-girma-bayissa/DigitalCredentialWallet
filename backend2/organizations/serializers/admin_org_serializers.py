from rest_framework import serializers
from ..models import Organization, OrganizationMember, OrganizationDocument

class OrganizationAdminSerializer(serializers.ModelSerializer):
    organization_type_name = serializers.CharField(source='organization_type.name', read_only=True, default='N/A')
    created_by_email = serializers.CharField(source='created_by.email', read_only=True, default='N/A')
    
    class Meta:
        model = Organization
        # Explicitly list fields instead of __all__ to avoid exposing private_key_encrypted
        fields = [
            'id', 'name', 'organization_type', 'organization_type_name',
            'organization_did', 'is_active', 'status', 'trust_level',
            'official_email', 'official_phone', 'country', 'city', 'address',
            'website_url', 'registration_number', 'registration_role',
            'verification_type', 'use_case_description', 'document_types',
            'volume_per_month', 'is_authorized_representative',
            'organization_role', 'legal_agreement_accepted',
            'api_client_id', 'sandbox_enabled', 'production_enabled',
            'application_submitted_at', 'application_reviewed_at',
            'rejection_reason', 'rejected_at', 'reviewed_by',
            'created_by', 'created_by_email', 'created_at', 'updated_at',
            'issuer_id', 'logo_url', 'seal_url', 'brand_color',
            'issuer_status', 'issuer_approval_date',
        ]
        read_only_fields = ['id', 'organization_did', 'created_at', 'updated_at', 'issuer_id']


class OrganizationMemberSerializer(serializers.ModelSerializer):
    user_email = serializers.EmailField(source='user.email', read_only=True)
    
    class Meta:
        model = OrganizationMember
        fields = ['id', 'user', 'user_email', 'role_in_org', 'is_active', 'can_act', 'joined_at']


class OrganizationDetailAdminSerializer(serializers.ModelSerializer):
    organization_type_name = serializers.CharField(source='organization_type.name', read_only=True, default='N/A')
    created_by_email = serializers.CharField(source='created_by.email', read_only=True, default='N/A')
    members = OrganizationMemberSerializer(many=True, read_only=True)
    documents = serializers.SerializerMethodField()

    class Meta:
        model = Organization
        fields = [
            'id', 'name', 'organization_type', 'organization_type_name',
            'organization_did', 'is_active', 'status', 'trust_level',
            'official_email', 'official_phone', 'country', 'city', 'address',
            'website_url', 'registration_number', 'registration_role',
            'verification_type', 'use_case_description', 'document_types',
            'volume_per_month', 'is_authorized_representative',
            'organization_role', 'legal_agreement_accepted',
            'api_client_id', 'sandbox_enabled', 'production_enabled',
            'application_submitted_at', 'application_reviewed_at',
            'rejection_reason', 'rejected_at', 'reviewed_by',
            'created_by', 'created_by_email', 'created_at', 'updated_at',
            'issuer_id', 'logo_url', 'seal_url', 'brand_color',
            'issuer_status', 'issuer_approval_date',
            'members', 'documents',
        ]
        read_only_fields = ['id', 'organization_did', 'created_at', 'updated_at', 'issuer_id']

    def get_documents(self, obj):
        from .issuer_org_serializers import OrganizationDocumentSerializer

        org_docs = list(obj.documents.all())
        reg_docs = list(obj.registration_documents.all())
        if org_docs:
            return OrganizationDocumentSerializer(org_docs, many=True).data
        # Registration flow uploads use RegistrationDocument
        return [
            {
                'id': str(doc.id),
                'document_type': doc.document_type,
                'file_url': doc.file_url,
                'file_name': doc.file_name,
                'uploaded_at': doc.uploaded_at,
            }
            for doc in reg_docs
        ]