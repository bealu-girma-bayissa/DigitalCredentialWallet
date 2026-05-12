from rest_framework import serializers
from ..models import Organization, OrganizationMember, OrganizationDocument

class OrganizationAdminSerializer(serializers.ModelSerializer):
    organization_type_name = serializers.CharField(source='organization_type.name', read_only=True, default='N/A')
    created_by_email = serializers.CharField(source='created_by.email', read_only=True, default='N/A')
    class Meta:
        model = Organization
        fields = '__all__'

class OrganizationMemberSerializer(serializers.ModelSerializer):
    user_email = serializers.EmailField(source='user.email', read_only=True)
    class Meta:
        model = OrganizationMember
        fields = ['id', 'user', 'user_email', 'role_in_org', 'is_active', 'can_act', 'joined_at']

class OrganizationDetailAdminSerializer(serializers.ModelSerializer):
    members = OrganizationMemberSerializer(many=True, read_only=True)
    documents = serializers.SerializerMethodField()

    class Meta:
        model = Organization
        fields = '__all__'

    def get_documents(self, obj):
        from .issuer_org_serializers import OrganizationDocumentSerializer
        return OrganizationDocumentSerializer(obj.documents.all(), many=True).data
