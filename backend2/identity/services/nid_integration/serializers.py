from rest_framework import serializers

class NIDCheckFINSerializer(serializers.Serializer):
    fin = serializers.CharField(max_length=20)

class NIDVerifyOTPSerializer(serializers.Serializer):
    fin = serializers.CharField(max_length=20)
    otp = serializers.CharField(max_length=10)

class NIDProfileSerializer(serializers.Serializer):
    fin = serializers.CharField()
    full_name = serializers.CharField()
    dob = serializers.DateField()
    gender = serializers.CharField()
    address = serializers.CharField()
    phone = serializers.CharField()
