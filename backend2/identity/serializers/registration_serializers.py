from rest_framework import serializers
from ..models import User

class RegistrationStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['registration_step', 'user_status', 'pending_organization_id']
