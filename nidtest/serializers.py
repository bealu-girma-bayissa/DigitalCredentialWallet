from rest_framework import serializers
from .models import FakeUser

class FakeUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = FakeUser
        fields = ['fin', 'full_name', 'gender', 'dob', 'nationality', 'address', 'phone']

class OTPSendResponseSerializer(serializers.Serializer):
    status = serializers.CharField()
    phone = serializers.CharField()
    otp_for_testing = serializers.CharField()

class OTPVerifySerializer(serializers.Serializer):
    fin = serializers.CharField()
    otp = serializers.CharField()
