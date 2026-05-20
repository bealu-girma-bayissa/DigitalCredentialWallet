from rest_framework import serializers
from ..models import User, HolderIdentity

class HolderIdentitySerializer(serializers.ModelSerializer):
    class Meta:
        model = HolderIdentity
        fields = ['id', 'fayda_sub', 'full_name', 'dob', 'gender', 'address', 'photo', 'ekyc_timestamp', 'created_at', 'updated_at']
        read_only_fields = fields

class UserSerializer(serializers.ModelSerializer):
    identity = serializers.SerializerMethodField()
    fin = serializers.SerializerMethodField()
    did = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'email', 'username', 'role', 'organization_id', 'national_id', 'phone_number', 'national_id_verified', 'is_active', 'created_at', 'updated_at', 'last_sync_at', 'identity', 'fin', 'did']
        read_only_fields = ['id', 'role', 'organization_id', 'national_id_verified', 'created_at', 'updated_at', 'last_sync_at']

    national_id = serializers.SerializerMethodField()
    phone_number = serializers.SerializerMethodField()

    def get_identity(self, obj):
        request = self.context.get('request')
        if not request or not request.user or (not request.user.is_authenticated):
            return None
        
        # Admin can see all, or user can see their own
        if getattr(request.user, 'role', None) == 'admin' or request.user == obj:
            try:
                return HolderIdentitySerializer(obj.identity).data
            except:
                return None
        return None

    def get_fin(self, obj):
        """Extract FIN from identity if authorized."""
        request = self.context.get('request')
        if not request or not request.user or (not request.user.is_authenticated):
            return None
            
        if getattr(request.user, 'role', None) == 'admin' or request.user == obj:
            try:
                # Extracting FIN from fayda_sub which is stored as NID_{fin}
                if obj.identity and obj.identity.fayda_sub.startswith('NID_'):
                    return obj.identity.fayda_sub.replace('NID_', '')
            except:
                return None
        return None

    def get_national_id(self, obj):
        """Expose the holder national ID to the owner or admin."""
        request = self.context.get('request')
        if not request or not request.user or (not request.user.is_authenticated):
            return None

        if getattr(request.user, 'role', None) == 'admin' or request.user == obj:
            return obj.national_id
        return None

    def get_phone_number(self, obj):
        """Expose the holder phone number to the owner or admin."""
        request = self.context.get('request')
        if not request or not request.user or (not request.user.is_authenticated):
            return None

        if getattr(request.user, 'role', None) == 'admin' or request.user == obj:
            return obj.phone_number
        return None

    def get_did(self, obj):
        """Get the primary DID for the user."""
        try:
            # Reaching through Wallet to find the primary DID
            primary_did = DID.objects.select_related('wallet').filter(
                wallet__user=obj, 
                is_primary=True
            ).first()
            return primary_did.did if primary_did else None
        except:
            return None

class UserRegistrationSerializer(serializers.Serializer):
    email = serializers.EmailField()
    username = serializers.CharField(max_length=150, required=False)
    password = serializers.CharField(write_only=True, min_length=8)
    
    # National ID Integration Fields
    fin = serializers.CharField(required=False)
    otp = serializers.CharField(required=False)
    
    # Optional manual eKYC fields (legacy/fallback)
    fayda_sub, full_name, dob, gender, address, photo = [serializers.CharField(required=False) for _ in range(6)]

class MobileHolderRegistrationSerializer(serializers.Serializer):
    """Mobile holder registration - only requires NID verification"""
    national_id = serializers.CharField(required=True, max_length=50)
    otp = serializers.CharField(required=True, max_length=6)
    device_id = serializers.CharField(required=True)
    public_key = serializers.CharField(required=True)  # Device's public key for proof of possession
    phone_number = serializers.CharField(required=False, max_length=20)  # For account recovery

class WebHolderRegistrationSerializer(serializers.Serializer):
    """Web holder registration - requires NID verification and login credential setup (email/password)"""
    national_id = serializers.CharField(required=True, max_length=50)
    otp = serializers.CharField(required=True, max_length=6)
    email = serializers.EmailField(required=True)
    password = serializers.CharField(required=True, min_length=8)
    phone_number = serializers.CharField(required=False, max_length=20)  # Required if account exists
    # The server can generate device_id and public_key internally or use a mock one for web.
    # Optionally accept username
    username = serializers.CharField(required=False, allow_blank=True, allow_null=True)

class DIDAuthChallengeSerializer(serializers.Serializer):
    """Request authentication challenge for DID-based login"""
    did = serializers.CharField(required=True)
    device_id = serializers.CharField(required=False)

class DIDAuthVerifySerializer(serializers.Serializer):
    """Verify signed challenge for DID-based authentication"""
    did = serializers.CharField(required=True)
    challenge = serializers.CharField(required=True)
    signature = serializers.CharField(required=True)

class UserManagementSerializer(serializers.ModelSerializer):
    class Meta:
        model, fields = User, ['is_active']

class LoginSerializer(serializers.Serializer):
    email, password = serializers.EmailField(), serializers.CharField(write_only=True)

class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()

class ResetPasswordSerializer(serializers.Serializer):
    email, code = serializers.EmailField(), serializers.CharField(max_length=6)
    new_password = serializers.CharField(write_only=True, min_length=8)

class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=8)
