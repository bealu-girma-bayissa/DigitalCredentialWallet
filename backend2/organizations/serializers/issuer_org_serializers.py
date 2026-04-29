from rest_framework import serializers
from ..models import Organization, OrganizationMember, OrganizationDocument

class OrganizationDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrganizationDocument
        fields = '__all__'

class IssuerOrganizationCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Organization
        fields = ['name', 'organization_type', 'official_email', 'official_phone', 'country', 'city', 'address']

class IssuerOrganizationStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Organization
        fields = ['id', 'status', 'trust_level', 'application_submitted_at', 'rejection_reason']
