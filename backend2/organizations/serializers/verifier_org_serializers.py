from rest_framework import serializers
from ..models import Organization, OrganizationMember

class VerifierOrganizationCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Organization
        fields = ['name', 'organization_type', 'official_email', 'official_phone', 'country', 'city', 'address']

class VerifierOrganizationStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Organization
        fields = ['id', 'status', 'trust_level']
