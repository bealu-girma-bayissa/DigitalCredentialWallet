from __future__ import annotations

import uuid as _uuid

from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from audit.services import AuditService
from common.crypto_utils import encrypt_private_key, generate_did, generate_key_pair

from ..models import DID, DIDKey, Wallet
from ..serializers import WalletSerializer


class WalletListView(generics.ListAPIView):
    serializer_class = WalletSerializer
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Only return wallets for the authenticated user
        wallets = Wallet.objects.filter(user=request.user).prefetch_related("dids")
        data = []
        for w in wallets:
            primary = next((d for d in w.dids.all() if d.is_primary), None)
            data.append(
                {
                    "id": str(w.id),
                    "wallet_name": w.wallet_name,
                    "device_id": w.device_id,
                    "created_at": w.created_at,
                    "primary_did": primary.did if primary else None,
                    "did_count": w.dids.count(),
                }
            )
        return Response(data)


class WalletDetailView(generics.RetrieveAPIView):
    serializer_class = WalletSerializer
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        try:
            # Ensure user can only access their own wallet
            wallet = Wallet.objects.get(id=pk, user=request.user)
        except Wallet.DoesNotExist:
            return Response(
                {"error": "Wallet not found or access denied"},
                status=status.HTTP_404_NOT_FOUND,
            )

        did_data = [
            {
                "id": str(d.id),
                "did": d.did,
                "method": d.method,
                "is_primary": d.is_primary,
                "created_at": d.created_at,
                "key_count": d.keys.count(),
            }
            for d in wallet.dids.all()
        ]

        user_full_name = getattr(wallet.user, 'full_name', None)
        if not user_full_name:
            if hasattr(wallet.user, 'get_full_name') and callable(wallet.user.get_full_name):
                user_full_name = wallet.user.get_full_name()
            else:
                first_name = getattr(wallet.user, 'first_name', '')
                last_name = getattr(wallet.user, 'last_name', '')
                user_full_name = f"{first_name} {last_name}".strip()
        user_full_name = user_full_name or wallet.user.email.split('@')[0]

        return Response(
            {
                "id": str(wallet.id),
                "wallet_name": wallet.wallet_name,
                "device_id": wallet.device_id,
                "created_at": wallet.created_at,
                "user": {
                    "id": str(wallet.user.id),
                    "email": wallet.user.email,
                    "full_name": user_full_name,
                },
                "dids": did_data,
            }
        )


class WalletCreateView(generics.CreateAPIView):
    serializer_class = WalletSerializer
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user_full_name = getattr(request.user, 'full_name', None)
        if not user_full_name:
            if hasattr(request.user, 'get_full_name') and callable(request.user.get_full_name):
                user_full_name = request.user.get_full_name()
            else:
                first_name = getattr(request.user, 'first_name', '')
                last_name = getattr(request.user, 'last_name', '')
                user_full_name = f"{first_name} {last_name}".strip()
        user_full_name = user_full_name or request.user.email.split('@')[0]

        wallet_name = request.data.get("wallet_name", f"{user_full_name}'s Wallet")
        device_id = request.data.get("device_id", "default_device")

        wallet = Wallet.objects.create(user=request.user, wallet_name=wallet_name, device_id=device_id)

        did_string = generate_did(user_id=str(request.user.id))
        did = DID.objects.create(wallet=wallet, did=did_string, method="key", is_primary=True)

        private_key, public_key = generate_key_pair()
        DIDKey.objects.create(
            did=did,
            public_key=public_key,
            private_key_encrypted=encrypt_private_key(private_key),
            algorithm="Ed25519",
            key_id=str(_uuid.uuid4()),
        )

        AuditService.log(user=request.user, action="wallet_created", entity_type="Wallet", entity_id=wallet.id)

        return Response(
            {
                "id": str(wallet.id),
                "wallet_name": wallet.wallet_name,
                "device_id": wallet.device_id,
                "created_at": wallet.created_at,
                "primary_did": did_string,
            },
            status=status.HTTP_201_CREATED,
        )
