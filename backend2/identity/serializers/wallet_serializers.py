"""
Serializers for Wallet and DID models
"""
from rest_framework import serializers
from ..models import Wallet, DID, DIDKey


class DIDKeySerializer(serializers.ModelSerializer):
    """Serializer for DID Keys"""
    class Meta:
        model = DIDKey
        fields = ['id', 'public_key', 'algorithm', 'key_id', 'is_active', 'created_at']
        read_only_fields = ['id', 'created_at']


class DIDSerializer(serializers.ModelSerializer):
    """Serializer for DIDs"""
    keys = DIDKeySerializer(many=True, read_only=True)
    wallet_id = serializers.UUIDField(source='wallet.id', read_only=True)
    
    class Meta:
        model = DID
        fields = ['id', 'did', 'method', 'is_primary', 'wallet_id', 'keys', 'created_at']
        read_only_fields = ['id', 'created_at']


class WalletSerializer(serializers.ModelSerializer):
    """Serializer for Wallets"""
    dids = DIDSerializer(many=True, read_only=True)
    user_id = serializers.UUIDField(source='user.id', read_only=True)
    
    class Meta:
        model = Wallet
        fields = ['id', 'wallet_name', 'device_id', 'is_active', 'user_id', 'dids', 'created_at', 'updated_at']
        read_only_fields = ['id', 'user_id', 'created_at', 'updated_at']
