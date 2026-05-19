"""
Holder Credential Views

API endpoints for holders to manage their credentials.
Includes credential listing, viewing, downloading, and verification tracking.
"""

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
from django.http import FileResponse
from django.utils import timezone

from credentials.models import Credential, CredentialVerification, CredentialVerificationLog
from credentials.utils.holder_wallet import get_holder_wallet
from credentials.serializers.holder_credential_serializers import (
    HolderCredentialListSerializer,
    HolderCredentialDetailSerializer,
    HolderCredentialDownloadSerializer,
    HolderVerificationActivitySerializer,
)
from identity.models import User, HolderIdentity


class HolderCredentialViewSet(viewsets.ViewSet):
    """
    ViewSet for holder credential operations.
    
    Endpoints:
    - GET /credentials/ - List all credentials for holder
    - GET /credentials/{id}/ - Get credential detail
    - GET /credentials/{id}/download/ - Download credential as PDF
    - GET /credentials/{id}/verification-activity/ - Get verification activity
    - GET /credentials/stats/ - Get credential statistics
    """
    
    permission_classes = [IsAuthenticated]
    
    def list(self, request):
        """
        List all credentials for the authenticated holder.
        
        Query parameters:
        - status: Filter by status (active, revoked, expired)
        - template_id: Filter by template
        - start_date: Filter by issue date (from)
        - end_date: Filter by issue date (to)
        """
        user = request.user
        wallet_id = request.query_params.get('wallet_id')

        wallet = get_holder_wallet(user, wallet_id)
        if not wallet:
            return Response(
                {'error': 'No active wallet found for user'},
                status=status.HTTP_404_NOT_FOUND,
            )

        queryset = Credential.objects.filter(wallet=wallet).select_related(
            'organization', 'credential_type',
        )
        
        # Apply filters
        status_filter = request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        template_id = request.query_params.get('template_id')
        if template_id:
            queryset = queryset.filter(render_metadata__template_id=template_id)
        
        start_date = request.query_params.get('start_date')
        if start_date:
            queryset = queryset.filter(issued_at__gte=start_date)
        
        end_date = request.query_params.get('end_date')
        if end_date:
            queryset = queryset.filter(issued_at__lte=end_date)
        
        # Order by issued date (newest first)
        queryset = queryset.order_by('-issued_at')
        
        # Serialize
        serializer = HolderCredentialListSerializer(
            queryset,
            many=True,
            context={'request': request}
        )
        
        return Response({
            'count': queryset.count(),
            'results': serializer.data
        })
    
    def retrieve(self, request, pk=None):
        """
        Get credential detail for the authenticated holder.
        """
        user = request.user
        wallet = get_holder_wallet(user, request.query_params.get('wallet_id'))
        if not wallet:
            return Response({'error': 'No active wallet found'}, status=status.HTTP_404_NOT_FOUND)

        try:
            credential = Credential.objects.select_related(
                'organization', 'credential_type', 'wallet',
            ).get(id=pk, wallet=wallet)
        except Credential.DoesNotExist:
            return Response(
                {'error': 'Credential not found'},
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = HolderCredentialDetailSerializer(
            credential,
            context={'request': request}
        )
        
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def download(self, request, pk=None):
        """
        Download credential as PDF.
        """
        user = request.user
        wallet = get_holder_wallet(user, request.query_params.get('wallet_id'))
        if not wallet:
            return Response({'error': 'No active wallet found'}, status=status.HTTP_404_NOT_FOUND)

        try:
            credential = Credential.objects.get(id=pk, wallet=wallet)
        except Credential.DoesNotExist:
            return Response(
                {'error': 'Credential not found'},
                status=status.HTTP_404_NOT_FOUND,
            )

        # Check if PDF exists
        if not credential.render_metadata.get('pdf_url'):
            return Response(
                {'error': 'PDF not available for this credential'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        serializer = HolderCredentialDownloadSerializer(credential)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def verification_activity(self, request, pk=None):
        """
        Get verification activity for a credential.
        
        Returns verification count and history (count only, no verifier identity).
        """
        user = request.user
        wallet = get_holder_wallet(user, request.query_params.get('wallet_id'))
        if not wallet:
            return Response({'error': 'No active wallet found'}, status=status.HTTP_404_NOT_FOUND)

        try:
            credential = Credential.objects.get(id=pk, wallet=wallet)
        except Credential.DoesNotExist:
            return Response(
                {'error': 'Credential not found'},
                status=status.HTTP_404_NOT_FOUND,
            )

        # Get verification tracking
        try:
            verification = credential.verification_tracking
            verification_count = verification.verification_count
            last_verified_at = verification.last_verified_at
        except:
            verification_count = 0
            last_verified_at = None
        
        # Get verification logs (count by method and status)
        logs = CredentialVerificationLog.objects.filter(credential=credential)
        
        verifications_by_method = {}
        for method in ['url', 'qr', 'api', 'manual']:
            count = logs.filter(verification_method=method).count()
            if count > 0:
                verifications_by_method[method] = count
        
        verifications_by_status = {}
        for status_val in ['active', 'revoked', 'expired', 'invalid']:
            count = logs.filter(verification_status=status_val).count()
            if count > 0:
                verifications_by_status[status_val] = count
        
        # Get daily statistics (last 30 days)
        thirty_days_ago = timezone.now() - timezone.timedelta(days=30)
        daily_stats = {}
        for log in logs.filter(verified_at__gte=thirty_days_ago):
            date_key = log.verified_at.date().isoformat()
            if date_key not in daily_stats:
                daily_stats[date_key] = 0
            daily_stats[date_key] += 1
        
        return Response({
            'credential_id': str(credential.id),
            'total_verifications': verification_count,
            'last_verified_at': last_verified_at,
            'verifications_by_method': verifications_by_method,
            'verifications_by_status': verifications_by_status,
            'daily_statistics': daily_stats,
        })
    
    @action(detail=False, methods=['get'])
    def stats(self, request):
        """
        Get credential statistics for the authenticated holder.
        """
        user = request.user
        wallet = get_holder_wallet(user, request.query_params.get('wallet_id'))
        if not wallet:
            return Response(
                {'error': 'No active wallet found for user'},
                status=status.HTTP_404_NOT_FOUND,
            )

        credentials = Credential.objects.filter(wallet=wallet)

        stats = {
            'total_credentials': credentials.count(),
            'active': credentials.filter(status=Credential.Status.ACTIVE).count(),
            'revoked': credentials.filter(status=Credential.Status.REVOKED).count(),
            'expired': credentials.filter(status=Credential.Status.EXPIRED).count(),
            'by_issuer': {},
            'by_template': {},
        }
        
        # Count by issuer
        for credential in credentials:
            issuer_name = credential.organization.name
            if issuer_name not in stats['by_issuer']:
                stats['by_issuer'][issuer_name] = 0
            stats['by_issuer'][issuer_name] += 1
        
        # Count by template
        for credential in credentials:
            template_name = credential.render_metadata.get('template_name', 'Unknown')
            if template_name not in stats['by_template']:
                stats['by_template'][template_name] = 0
            stats['by_template'][template_name] += 1
        
        return Response(stats)
    
    @action(detail=False, methods=['get'])
    def verification_summary(self, request):
        """
        Get verification summary for all holder's credentials.
        """
        user = request.user
        wallet = get_holder_wallet(user, request.query_params.get('wallet_id'))
        if not wallet:
            return Response(
                {'error': 'No active wallet found for user'},
                status=status.HTTP_404_NOT_FOUND,
            )

        credentials = Credential.objects.filter(wallet=wallet)
        
        total_verifications = 0
        verifications_by_method = {}
        
        for credential in credentials:
            try:
                verification = credential.verification_tracking
                total_verifications += verification.verification_count
                
                logs = CredentialVerificationLog.objects.filter(credential=credential)
                for method in ['url', 'qr', 'api', 'manual']:
                    count = logs.filter(verification_method=method).count()
                    if count > 0:
                        if method not in verifications_by_method:
                            verifications_by_method[method] = 0
                        verifications_by_method[method] += count
            except:
                pass
        
        return Response({
            'total_verifications': total_verifications,
            'verifications_by_method': verifications_by_method,
            'credentials_count': credentials.count(),
        })
