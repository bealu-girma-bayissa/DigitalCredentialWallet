"""
Wallet-scoped credential views for mobile and web holders.

Provides endpoints for:
- Listing credentials by wallet
- Getting credential details
- Presenting credentials
- Managing wallet credentials
"""

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404

from credentials.models import Credential
from credentials.serializers import CredentialSerializer
from identity.models import Wallet
from verification.models import Presentation, PresentationCredential
from verification.serializers import PresentationSerializer


class WalletCredentialViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet for wallet-scoped credential operations.
    
    Endpoints:
    - GET /api/wallets/{wallet_id}/credentials/ - List credentials
    - GET /api/wallets/{wallet_id}/credentials/{id}/ - Get credential detail
    - POST /api/wallets/{wallet_id}/credentials/{id}/present/ - Create presentation
    """
    
    serializer_class = CredentialSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Get credentials for the current user's wallet."""
        wallet_id = self.kwargs.get('wallet_id')
        wallet = get_object_or_404(Wallet, id=wallet_id, user=self.request.user)
        return Credential.objects.by_wallet(wallet.id)
    
    def get_object(self):
        """Get a specific credential from the wallet."""
        queryset = self.get_queryset()
        credential_id = self.kwargs.get('pk')
        return get_object_or_404(queryset, id=credential_id)
    
    @action(detail=False, methods=['get'])
    def active(self, request, wallet_id=None):
        """Get active credentials for wallet."""
        wallet = get_object_or_404(Wallet, id=wallet_id, user=request.user)
        credentials = Credential.objects.by_wallet_and_status(
            wallet.id,
            Credential.Status.ACTIVE
        )
        serializer = self.get_serializer(credentials, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def by_type(self, request, wallet_id=None):
        """Get credentials filtered by type."""
        wallet = get_object_or_404(Wallet, id=wallet_id, user=request.user)
        credential_type_id = request.query_params.get('type_id')
        
        if not credential_type_id:
            return Response(
                {'error': 'type_id parameter required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        credentials = Credential.objects.by_wallet_and_type(
            wallet.id,
            credential_type_id
        )
        serializer = self.get_serializer(credentials, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def present(self, request, wallet_id=None, pk=None):
        """Create a presentation with this credential."""
        credential = self.get_object()
        
        # Get presentation data from request
        verifier_org_id = request.data.get('verifier_org_id')
        purpose = request.data.get('purpose', 'Credential presentation')
        disclosed_claims = request.data.get('disclosed_claims', [])
        
        if not verifier_org_id:
            return Response(
                {'error': 'verifier_org_id required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Create presentation
        from organizations.models import Organization
        verifier_org = get_object_or_404(Organization, id=verifier_org_id)
        
        presentation = Presentation.objects.create(
            wallet=credential.wallet,
            holder_did=credential.holder_did,
            verifier_org=verifier_org,
            purpose=purpose,
            presentation_jwt='{}',  # Will be signed by holder
            is_holder_initiated=True
        )
        
        # Add credential to presentation
        PresentationCredential.objects.create(
            presentation=presentation,
            credential=credential,
            disclosed_claims=disclosed_claims or []
        )
        
        serializer = PresentationSerializer(presentation)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    
    @action(detail=False, methods=['get'])
    def count(self, request, wallet_id=None):
        """Get count of credentials in wallet."""
        wallet = get_object_or_404(Wallet, id=wallet_id, user=request.user)
        count = Credential.objects.count_by_wallet(wallet.id)
        return Response({'count': count})


class WalletPresentationViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet for wallet-scoped presentation operations.
    
    Endpoints:
    - GET /api/wallets/{wallet_id}/presentations/ - List presentations
    - GET /api/wallets/{wallet_id}/presentations/{id}/ - Get presentation detail
    """
    
    serializer_class = PresentationSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Get presentations for the current user's wallet."""
        wallet_id = self.kwargs.get('wallet_id')
        wallet = get_object_or_404(Wallet, id=wallet_id, user=self.request.user)
        return Presentation.objects.filter(wallet=wallet)
    
    @action(detail=False, methods=['get'])
    def history(self, request, wallet_id=None):
        """Get presentation history for wallet."""
        wallet = get_object_or_404(Wallet, id=wallet_id, user=request.user)
        presentations = Presentation.objects.filter(wallet=wallet).order_by('-created_at')
        serializer = self.get_serializer(presentations, many=True)
        return Response(serializer.data)
