"""
API Key management views for verifier organizations.
"""
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from identity.permissions import IsVerifier
from verification.models import VerifierApiKey, VerificationResult
from organizations.models import OrganizationMember
import secrets


class ApiKeyListCreateView(generics.ListCreateAPIView):
    """
    GET/POST /api/verifier/api-keys/
    
    List all API keys for the verifier's organization or create a new one.
    """
    permission_classes = [IsAuthenticated, IsVerifier]
    
    def get(self, request):
        """List API keys for the verifier's organization."""
        org_ids = OrganizationMember.objects.filter(
            user=request.user, is_active=True
        ).values_list("organization_id", flat=True)
        
        api_keys = VerifierApiKey.objects.filter(
            organization_id__in=org_ids,
            is_active=True
        )
        
        return Response([
            {
                "id": str(key.id),
                "name": key.name,
                "key_prefix": key.key[:8] + "..." if len(key.key) > 8 else key.key,
                "created_at": key.created_at.isoformat(),
                "last_used_at": key.last_used_at.isoformat() if key.last_used_at else None,
                "is_active": key.is_active,
            }
            for key in api_keys
        ])
    
    def post(self, request):
        """Create a new API key."""
        org_id = OrganizationMember.objects.filter(
            user=request.user, is_active=True
        ).values_list("organization_id", flat=True).first()
        
        if not org_id:
            return Response(
                {"error": "User not associated with any organization"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        name = request.data.get("name", "API Key")
        
        # Generate secure API key
        api_key_value = f"vk_{secrets.token_urlsafe(32)}"
        
        api_key = VerifierApiKey.objects.create(
            organization_id=org_id,
            name=name,
            key=api_key_value,
            created_by=request.user
        )
        
        return Response({
            "id": str(api_key.id),
            "name": api_key.name,
            "key": api_key.key,  # Only shown once during creation
            "created_at": api_key.created_at.isoformat(),
            "message": "Save this key securely. It won't be shown again."
        }, status=status.HTTP_201_CREATED)


class ApiKeyDetailView(generics.RetrieveDestroyAPIView):
    """
    DELETE /api/verifier/api-keys/{id}/
    
    Revoke (soft delete) an API key.
    """
    permission_classes = [IsAuthenticated, IsVerifier]
    
    def delete(self, request, pk):
        """Revoke an API key."""
        try:
            api_key = VerifierApiKey.objects.get(id=pk)
            
            # Verify user has access to this organization's keys
            org_ids = OrganizationMember.objects.filter(
                user=request.user, is_active=True
            ).values_list("organization_id", flat=True)
            
            if api_key.organization_id not in org_ids:
                return Response(
                    {"error": "You don't have permission to revoke this API key"},
                    status=status.HTTP_403_FORBIDDEN
                )
            
            api_key.is_active = False
            api_key.save()
            
            return Response({
                "message": "API key revoked successfully"
            })
        except VerifierApiKey.DoesNotExist:
            return Response(
                {"error": "API key not found"},
                status=status.HTTP_404_NOT_FOUND
            )


class ApiKeyUsageView(generics.RetrieveAPIView):
    """
    GET /api/verifier/api-keys/{id}/usage/
    
    Get usage statistics for an API key.
    """
    permission_classes = [IsAuthenticated, IsVerifier]
    
    def get(self, request, pk):
        """Get API key usage statistics."""
        try:
            api_key = VerifierApiKey.objects.get(id=pk)
            
            # Verify user has access to this organization's keys
            org_ids = OrganizationMember.objects.filter(
                user=request.user, is_active=True
            ).values_list("organization_id", flat=True)
            
            if api_key.organization_id not in org_ids:
                return Response(
                    {"error": "You don't have permission to view this API key"},
                    status=status.HTTP_403_FORBIDDEN
                )
            
            # Count verifications made with this key (if we track this)
            # For now, return basic stats
            total_requests = 0  # TODO: Implement tracking in VerificationResult
            
            return Response({
                "total_requests": total_requests,
                "last_used_at": api_key.last_used_at.isoformat() if api_key.last_used_at else None,
                "created_at": api_key.created_at.isoformat(),
                "is_active": api_key.is_active,
            })
        except VerifierApiKey.DoesNotExist:
            return Response(
                {"error": "API key not found"},
                status=status.HTTP_404_NOT_FOUND
            )


class ApiKeyRegenerateView(generics.GenericAPIView):
    """
    POST /api/verifier/api-keys/{id}/regenerate/
    
    Regenerate an API key (creates new key value).
    """
    permission_classes = [IsAuthenticated, IsVerifier]
    
    def post(self, request, pk):
        """Regenerate an API key."""
        try:
            api_key = VerifierApiKey.objects.get(id=pk)
            
            # Verify user has access to this organization's keys
            org_ids = OrganizationMember.objects.filter(
                user=request.user, is_active=True
            ).values_list("organization_id", flat=True)
            
            if api_key.organization_id not in org_ids:
                return Response(
                    {"error": "You don't have permission to regenerate this API key"},
                    status=status.HTTP_403_FORBIDDEN
                )
            
            # Generate new key
            api_key.key = f"vk_{secrets.token_urlsafe(32)}"
            api_key.save()
            
            return Response({
                "id": str(api_key.id),
                "name": api_key.name,
                "key": api_key.key,  # Only shown once
                "message": "API key regenerated successfully. Save it securely."
            })
        except VerifierApiKey.DoesNotExist:
            return Response(
                {"error": "API key not found"},
                status=status.HTTP_404_NOT_FOUND
            )
