from __future__ import annotations

from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from ..models import DID
from ..serializers import DIDSerializer


class DIDListView(generics.ListAPIView):
    serializer_class = DIDSerializer
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Only return DIDs for the authenticated user's wallets
        dids = (
            DID.objects.filter(wallet__user=request.user)
            .select_related("wallet")
            .prefetch_related("keys")
        )
        return Response(
            [
                {
                    "id": str(d.id),
                    "did": d.did,
                    "method": d.method,
                    "is_primary": d.is_primary,
                    "created_at": d.created_at,
                    "wallet_id": str(d.wallet.id),
                    "wallet_name": d.wallet.wallet_name,
                    "key_count": d.keys.count(),
                    "keys": [
                        {
                            "id": str(k.id),
                            "public_key": k.public_key,
                            "algorithm": k.algorithm,
                            "created_at": k.created_at,
                        }
                        for k in d.keys.all()
                    ],
                }
                for d in dids
            ]
        )
