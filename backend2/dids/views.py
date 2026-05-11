"""
API views for DID management.

Provides REST endpoints for DID generation, resolution, publication, and registry queries.
"""

import logging
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
from django.contrib.auth import get_user_model

from dids.models import DID, DIDDocument, KeyRotationEvent
from dids.services import (
    DIDGenerationService,
    DIDDocumentService,
    DIDPublicationService,
    DIDResolutionService,
)
from dids.serializers import (
    DIDSerializer,
    DIDDocumentSerializer,
    GenerateIssuerDIDSerializer,
    GenerateHolderDIDSerializer,
    PublishDIDSerializer,
    DIDMetadataSerializer,
    KeyRotationEventSerializer,
)
from organizations.models import Organization

User = get_user_model()
logger = logging.getLogger(__name__)


class DIDViewSet(viewsets.ModelViewSet):
    """ViewSet for DID management."""
    
    queryset = DID.objects.all()
    serializer_class = DIDSerializer
    permission_classes = [IsAuthenticated]
    lookup_field = 'did_string'
    
    def get_queryset(self):
        """Filter DIDs based on user permissions."""
        user = self.request.user
        
        # Admins see all DIDs
        if user.is_staff:
            return DID.objects.all()
        
        # Users see their own DIDs and organization DIDs
        return DID.objects.filter(
            owner_user=user
        ) | DID.objects.filter(
            owner_organization__members__user=user
        )
    
    @action(detail=False, methods=['post'])
    def generate_issuer(self, request):
        """Generate a new issuer DID.
        
        POST /api/dids/generate_issuer/
        {
            "organization_id": "uuid",
            "method": "web|ion",
            "domain": "example.com"  # required for did:web
        }
        """
        serializer = GenerateIssuerDIDSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        try:
            # Get organization
            org = get_object_or_404(
                Organization,
                id=serializer.validated_data['organization_id']
            )
            
            # Check authorization
            if not request.user.is_staff and not org.members.filter(
                user=request.user
            ).exists():
                return Response(
                    {'error': 'Not authorized to generate DID for this organization'},
                    status=status.HTTP_403_FORBIDDEN
                )
            
            # Generate DID
            did, public_key, private_key = DIDGenerationService.generate_issuer_did(
                organization=org,
                method=serializer.validated_data['method'],
                domain=serializer.validated_data.get('domain')
            )
            
            logger.info(f"Generated issuer DID: {did.did_string}")
            
            return Response({
                'did': DIDSerializer(did).data,
                'public_key': public_key,
                'private_key': private_key,  # Only return once - user must save securely
                'message': 'DID generated successfully. Save the private key securely.'
            }, status=status.HTTP_201_CREATED)
            
        except ValueError as e:
            logger.error(f"Failed to generate issuer DID: {str(e)}")
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
        except Exception as e:
            logger.error(f"Unexpected error generating issuer DID: {str(e)}")
            return Response(
                {'error': 'Failed to generate DID'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=False, methods=['post'])
    def generate_holder(self, request):
        """Generate a new holder DID.
        
        POST /api/dids/generate_holder/
        {
            "method": "key|web",
            "wallet_id": "uuid"  # optional
        }
        """
        serializer = GenerateHolderDIDSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        try:
            # Generate DID for current user
            did, public_key, private_key = DIDGenerationService.generate_holder_did(
                user=request.user,
                method=serializer.validated_data['method']
            )
            
            logger.info(f"Generated holder DID: {did.did_string}")
            
            return Response({
                'did': DIDSerializer(did).data,
                'public_key': public_key,
                'private_key': private_key,  # Only return once - user must save securely
                'message': 'DID generated successfully. Save the private key securely.'
            }, status=status.HTTP_201_CREATED)
            
        except ValueError as e:
            logger.error(f"Failed to generate holder DID: {str(e)}")
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
        except Exception as e:
            logger.error(f"Unexpected error generating holder DID: {str(e)}")
            return Response(
                {'error': 'Failed to generate DID'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=True, methods=['post'])
    def publish(self, request, did_string=None):
        """Publish a DID document.
        
        POST /api/dids/{did_string}/publish/
        """
        did = self.get_object()
        
        # Check authorization
        if did.owner_user != request.user and not request.user.is_staff:
            if did.owner_organization and not did.owner_organization.members.filter(
                user=request.user
            ).exists():
                return Response(
                    {'error': 'Not authorized to publish this DID'},
                    status=status.HTTP_403_FORBIDDEN
                )
        
        try:
            result = DIDPublicationService.publish_did_document(did)
            
            logger.info(f"Published DID: {did.did_string}")
            
            return Response({
                'did': did.did_string,
                'url': result['url'],
                'timestamp': result['timestamp'],
                'message': 'DID published successfully'
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            logger.error(f"Failed to publish DID: {str(e)}")
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=True, methods=['get'])
    def resolve(self, request, did_string=None):
        """Resolve a DID document.
        
        GET /api/dids/{did_string}/resolve/
        """
        try:
            document = DIDResolutionService.resolve_did(did_string)
            
            if not document:
                return Response(
                    {'error': 'DID not found'},
                    status=status.HTTP_404_NOT_FOUND
                )
            
            return Response({
                'did': did_string,
                'document': document
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            logger.error(f"Failed to resolve DID: {str(e)}")
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=True, methods=['get'])
    def metadata(self, request, did_string=None):
        """Get DID metadata.
        
        GET /api/dids/{did_string}/metadata/
        """
        did = self.get_object()
        serializer = DIDMetadataSerializer(did)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    @action(detail=True, methods=['get'])
    def key_rotations(self, request, did_string=None):
        """Get key rotation history for a DID.
        
        GET /api/dids/{did_string}/key_rotations/
        """
        did = self.get_object()
        
        try:
            rotations = KeyRotationEvent.objects.filter(did=did).order_by('-rotated_at')
            serializer = KeyRotationEventSerializer(rotations, many=True)
            
            return Response({
                'did': did.did_string,
                'rotations': serializer.data,
                'count': rotations.count()
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            logger.error(f"Failed to get key rotations: {str(e)}")
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=True, methods=['get'])
    def public_key(self, request, did_string=None):
        """Get public key from a DID.
        
        GET /api/dids/{did_string}/public_key/?key_id=optional_key_id
        """
        try:
            key_id = request.query_params.get('key_id')
            
            public_key = DIDResolutionService.get_public_key_from_did(
                did_string,
                key_id=key_id
            )
            
            if not public_key:
                return Response(
                    {'error': 'Public key not found'},
                    status=status.HTTP_404_NOT_FOUND
                )
            
            return Response({
                'did': did_string,
                'key_id': key_id,
                'public_key': public_key
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            logger.error(f"Failed to get public key: {str(e)}")
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=False, methods=['get'])
    def list_by_owner(self, request):
        """List DIDs owned by current user.
        
        GET /api/dids/list_by_owner/?method=web&status=published
        """
        queryset = self.get_queryset()
        
        # Filter by method if provided
        method = request.query_params.get('method')
        if method:
            queryset = queryset.filter(method=method)
        
        # Filter by publication status if provided
        is_published = request.query_params.get('is_published')
        if is_published is not None:
            queryset = queryset.filter(is_published=is_published.lower() == 'true')
        
        serializer = self.get_serializer(queryset, many=True)
        return Response({
            'count': queryset.count(),
            'dids': serializer.data
        }, status=status.HTTP_200_OK)
