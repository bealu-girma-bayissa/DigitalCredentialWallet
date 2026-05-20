"""
Verifier Views

API endpoints for verifier registration, profile management, and verification history.
"""

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.shortcuts import get_object_or_404

from verification.models import VerifierProfile, VerificationHistory
from verification.serializers import (
    VerifierProfileSerializer,
    VerificationHistorySerializer,
    VerificationHistoryDetailSerializer,
    VerificationHistoryFilterSerializer,
    VerifierDashboardSerializer,
    PublicVerificationPageSerializer,
)
from verification.services.verifier_service import VerifierService
from verification.services.credential_verification_service import CredentialVerificationService


class VerifierProfileViewSet(viewsets.ViewSet):
    """
    ViewSet for verifier profile management (Role 4A - Registered Verifier).
    
    Endpoints:
    - POST /verifier/register/ - Register as a verifier
    - GET /verifier/profile/ - Get verifier profile
    - PATCH /verifier/profile/ - Update verifier profile
    - GET /verifier/dashboard/ - Get verifier dashboard
    """
    
    permission_classes = [IsAuthenticated]
    
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.verifier_service = VerifierService()
    
    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated])
    def register(self, request):
        """
        Register as a verifier.
        
        Request body:
        {
            "organization_name": "string",
            "verifier_type": "employer|institution|auditor|government|other",
            "purpose": "string",
            "contact_email": "string",
            "contact_phone": "string" (optional)
        }
        """
        user = request.user
        
        # Check if already registered
        if hasattr(user, 'verifier_profile'):
            return Response(
                {'error': 'User is already registered as a verifier'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Validate required fields
        required_fields = ['organization_name', 'verifier_type', 'purpose', 'contact_email']
        for field in required_fields:
            if field not in request.data:
                return Response(
                    {'error': f'{field} is required'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        
        try:
            profile = self.verifier_service.create_verifier_profile(
                user=user,
                organization_name=request.data['organization_name'],
                verifier_type=request.data['verifier_type'],
                purpose=request.data['purpose'],
                contact_email=request.data['contact_email'],
                contact_phone=request.data.get('contact_phone'),
            )
            
            serializer = VerifierProfileSerializer(profile)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def profile(self, request):
        """Get verifier profile."""
        user = request.user
        
        profile = self.verifier_service.get_verifier_profile(user)
        if not profile:
            return Response(
                {'error': 'Verifier profile not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        serializer = VerifierProfileSerializer(profile)
        return Response(serializer.data)
    
    @action(detail=False, methods=['patch'], permission_classes=[IsAuthenticated])
    def update_profile(self, request):
        """Update verifier profile."""
        user = request.user
        
        profile = self.verifier_service.get_verifier_profile(user)
        if not profile:
            return Response(
                {'error': 'Verifier profile not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        try:
            updated_profile = self.verifier_service.update_verifier_profile(
                user=user,
                **request.data
            )
            
            serializer = VerifierProfileSerializer(updated_profile)
            return Response(serializer.data)
        
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def dashboard(self, request):
        """Get verifier dashboard."""
        user = request.user
        
        profile = self.verifier_service.get_verifier_profile(user)
        if not profile:
            return Response(
                {'error': 'Verifier profile not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        dashboard_data = self.verifier_service.get_verifier_dashboard(profile)
        serializer = VerifierDashboardSerializer(dashboard_data)
        return Response(serializer.data)


class VerificationHistoryViewSet(viewsets.ViewSet):
    """
    ViewSet for verification history management (Role 4A - Registered Verifier).
    
    Endpoints:
    - GET /verifier/history/ - Get verification history
    - GET /verifier/history/{id}/ - Get verification detail
    - GET /verifier/history/search/ - Search verification history
    - GET /verifier/history/statistics/ - Get verification statistics
    """
    
    permission_classes = [IsAuthenticated]
    
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.verifier_service = VerifierService()
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def list_history(self, request):
        """
        Get verification history for the authenticated verifier.
        
        Query parameters:
        - result: Filter by result (valid, revoked, expired, not_found, invalid)
        - issuer_name: Filter by issuer name
        - start_date: Filter by start date (ISO format)
        - end_date: Filter by end date (ISO format)
        - verification_method: Filter by method (url, qr, api)
        - limit: Maximum number of records (default: 100)
        - offset: Offset for pagination (default: 0)
        """
        user = request.user
        
        profile = self.verifier_service.get_verifier_profile(user)
        if not profile:
            return Response(
                {'error': 'Verifier profile not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Parse filters
        filters = {}
        if request.query_params.get('result'):
            filters['result'] = request.query_params.get('result')
        if request.query_params.get('issuer_name'):
            filters['issuer_name'] = request.query_params.get('issuer_name')
        if request.query_params.get('start_date'):
            filters['start_date'] = request.query_params.get('start_date')
        if request.query_params.get('end_date'):
            filters['end_date'] = request.query_params.get('end_date')
        if request.query_params.get('verification_method'):
            filters['verification_method'] = request.query_params.get('verification_method')
        
        limit = int(request.query_params.get('limit', 100))
        offset = int(request.query_params.get('offset', 0))
        
        history, total_count = self.verifier_service.get_verification_history(
            verifier=profile,
            filters=filters if filters else None,
            limit=limit,
            offset=offset,
        )
        
        serializer = VerificationHistorySerializer(history, many=True)
        return Response({
            'count': total_count,
            'limit': limit,
            'offset': offset,
            'results': serializer.data,
        })
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def detail(self, request):
        """
        Get detailed verification history record.
        
        Query parameters:
        - history_id: ID of the verification history record
        """
        user = request.user
        history_id = request.query_params.get('history_id')
        
        if not history_id:
            return Response(
                {'error': 'history_id is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        profile = self.verifier_service.get_verifier_profile(user)
        if not profile:
            return Response(
                {'error': 'Verifier profile not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        history = self.verifier_service.get_verification_detail(
            verifier=profile,
            history_id=history_id,
        )
        
        if not history:
            return Response(
                {'error': 'Verification history not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        serializer = VerificationHistoryDetailSerializer(history)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def search(self, request):
        """
        Search verification history.
        
        Query parameters:
        - query: Search query (searches credential title, holder name, issuer name)
        - limit: Maximum number of results (default: 50)
        """
        user = request.user
        query = request.query_params.get('query')
        
        if not query:
            return Response(
                {'error': 'query is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        profile = self.verifier_service.get_verifier_profile(user)
        if not profile:
            return Response(
                {'error': 'Verifier profile not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        limit = int(request.query_params.get('limit', 50))
        
        results = self.verifier_service.search_verification_history(
            verifier=profile,
            query=query,
            limit=limit,
        )
        
        serializer = VerificationHistorySerializer(results, many=True)
        return Response({
            'count': len(results),
            'results': serializer.data,
        })
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def statistics(self, request):
        """Get verification statistics for the authenticated verifier."""
        user = request.user
        
        profile = self.verifier_service.get_verifier_profile(user)
        if not profile:
            return Response(
                {'error': 'Verifier profile not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        stats = self.verifier_service.get_verification_statistics(profile)
        return Response(stats)


class PublicVerificationViewSet(viewsets.ViewSet):
    """
    ViewSet for public credential verification (Role 4B - Guest Verifier).
    
    Endpoints:
    - GET /verify/public/{verification_token}/ - Verify credential (public)
    - POST /verify/public/ - Verify credential by token (public)
    """
    
    permission_classes = [AllowAny]
    
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.verification_service = CredentialVerificationService()
        self.verifier_service = VerifierService()
    
    @action(detail=False, methods=['post'], permission_classes=[AllowAny])
    def verify_public(self, request):
        """
        Verify a credential publicly (no authentication required).
        
        Request body:
        {
            "verification_token": "string"
        }
        
        Returns limited information suitable for guests:
        - Credential title
        - Holder name
        - Issuer name and logo
        - Issue date, expiry date
        - Current status (Valid, Revoked, Expired, Not Found)
        - No sensitive field values
        - Prompt to register for history
        """
        verification_token = request.data.get('verification_token')
        
        if not verification_token:
            return Response(
                {'error': 'verification_token is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get IP address and user agent
        ip_address = self._get_client_ip(request)
        user_agent = request.META.get('HTTP_USER_AGENT', '')
        
        # Verify credential
        result = self.verification_service.verify_credential_by_token(
            verification_token=verification_token,
            ip_address=ip_address,
            user_agent=user_agent,
            verification_method='url',
        )
        
        # Format response for public view (limited information)
        public_response = self._format_public_verification_response(result)
        
        serializer = PublicVerificationPageSerializer(public_response)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], permission_classes=[AllowAny])
    def verify_by_token(self, request):
        """
        Verify a credential by token (GET request for URL-based verification).
        
        Query parameters:
        - token: Verification token
        """
        token = request.query_params.get('token')
        
        if not token:
            return Response(
                {'error': 'token is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get IP address and user agent
        ip_address = self._get_client_ip(request)
        user_agent = request.META.get('HTTP_USER_AGENT', '')
        
        # Verify credential
        result = self.verification_service.verify_credential_by_token(
            verification_token=token,
            ip_address=ip_address,
            user_agent=user_agent,
            verification_method='url',
        )
        
        # Format response for public view
        public_response = self._format_public_verification_response(result)
        
        serializer = PublicVerificationPageSerializer(public_response)
        return Response(serializer.data)
    
    # Helper methods
    
    def _get_client_ip(self, request):
        """Extract client IP address from request."""
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip
    
    def _format_public_verification_response(self, result: dict) -> dict:
        """
        Format verification result for public view.
        
        Removes sensitive information and adds guest-friendly prompts.
        """
        if result.get('error'):
            return {
                'valid': False,
                'status': 'not_found',
                'credential_title': 'Unknown',
                'holder_name': 'Unknown',
                'issuer_name': 'Unknown',
                'issued_at': None,
                'expires_at': None,
            }
        
        return {
            'valid': result.get('valid', False),
            'status': result.get('status', 'invalid'),
            'credential_title': result.get('credential_title', 'Credential'),
            'holder_name': result.get('holder_name', 'Unknown'),
            'issuer_name': result.get('issuer_info', {}).get('organization_name', 'Unknown'),
            'issuer_logo_url': result.get('issuer_info', {}).get('logo_url'),
            'issued_at': result.get('issued_at'),
            'expires_at': result.get('expires_at'),
            'revocation_reason': result.get('revocation_reason'),
        }

