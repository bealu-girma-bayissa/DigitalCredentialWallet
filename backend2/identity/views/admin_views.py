from rest_framework import status, generics
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from ..models import User, HolderIdentity
from ..serializers import HolderIdentitySerializer, UserSerializer, UserManagementSerializer
from ..permissions import IsAdmin
from ..services import IdentityService

class UserAdminListView(generics.ListAPIView):
    """
    Admin Only: List and track all system users by roles
    
    Query Parameters:
    - role: Filter by role (holder, issuer, verifier, admin)
    - national_id: Search by National ID (exact match)
    - phone_number: Search by phone number (partial match)
    - is_active: Filter by active status (true/false)
    """
    permission_classes = [IsAuthenticated, IsAdmin]
    serializer_class = UserSerializer
    
    def get_queryset(self):
        queryset = User.objects.select_related('identity').all()
        
        # Filter by role
        role = self.request.query_params.get('role')
        if role:
            queryset = queryset.filter(role=role)
        
        # Search by National ID (exact match)
        national_id = self.request.query_params.get('national_id')
        if national_id:
            queryset = queryset.filter(national_id=national_id)
        
        # Search by phone number (partial match)
        phone_number = self.request.query_params.get('phone_number')
        if phone_number:
            queryset = queryset.filter(phone_number__icontains=phone_number)
        
        # Filter by active status
        is_active = self.request.query_params.get('is_active')
        if is_active is not None:
            is_active_bool = is_active.lower() in ['true', '1', 'yes']
            queryset = queryset.filter(is_active=is_active_bool)
        
        return queryset.order_by('-created_at')
    
    def list(self, request, *args, **kwargs):
        """Return enhanced holder data including identity info"""
        queryset = self.filter_queryset(self.get_queryset())
        
        # Paginate if needed
        page = self.paginate_queryset(queryset)
        users_to_serialize = page if page is not None else queryset
        
        # Build response with identity data for holders
        data = []
        for user in users_to_serialize:
            user_data = {
                "id": str(user.id),
                "username": user.username,
                "email": user.email,
                "national_id": user.national_id,
                "phone_number": user.phone_number,
                "role": user.role,
                "is_active": user.is_active,
                "national_id_verified": user.national_id_verified,
                "created_at": user.created_at.isoformat(),
                "last_sync_at": user.last_sync_at.isoformat() if user.last_sync_at else None
            }
            
            # Add identity info for holders
            if user.role == 'holder' and hasattr(user, 'identity'):
                user_data["identity"] = HolderIdentitySerializer(user.identity).data
            
            data.append(user_data)
        
        if page is not None:
            return self.get_paginated_response(data)
        return Response(data)


class UserAdminDetailView(generics.RetrieveUpdateAPIView):
    """
    Admin Only: View and manage any user
    
    GET: Retrieve complete user details including identity
    PATCH/PUT: Update user status (activate/deactivate)
    
    Security: Identity data is immutable, only status can be changed
    """
    permission_classes = [IsAuthenticated, IsAdmin]
    queryset = User.objects.select_related('identity').all()
    
    def get_serializer_class(self):
        if self.request.method in ['PUT', 'PATCH']:
            return UserManagementSerializer
        return UserSerializer
    
    def retrieve(self, request, *args, **kwargs):
        """Return complete user details including identity for holders"""
        user = self.get_object()
        
        user_data = {
            "id": str(user.id),
            "username": user.username,
            "email": user.email,
            "national_id": user.national_id,
            "phone_number": user.phone_number,
            "role": user.role,
            "is_active": user.is_active,
            "national_id_verified": user.national_id_verified,
            "user_status": user.user_status,
            "created_at": user.created_at.isoformat(),
            "updated_at": user.updated_at.isoformat(),
            "last_sync_at": user.last_sync_at.isoformat() if user.last_sync_at else None
        }
        
        # Add identity info for holders
        if user.role == 'holder' and hasattr(user, 'identity'):
            user_data["identity"] = HolderIdentitySerializer(user.identity).data
            
            # Add wallet and DID info
            wallet = user.wallets.filter(is_active=True).first()
            if wallet:
                user_data["wallet"] = {
                    "id": str(wallet.id),
                    "name": wallet.wallet_name,
                    "device_id": wallet.device_id,
                    "created_at": wallet.created_at.isoformat()
                }
                
                primary_did = wallet.dids.filter(is_primary=True).first()
                if primary_did:
                    user_data["did"] = primary_did.did
        
        return Response(user_data)


@api_view(['POST'])
@permission_classes([IsAuthenticated, IsAdmin])
def activate_holder_view(request, user_id):
    """
    Admin Only: Activate a holder account
    
    Security: Only admins can activate/deactivate holders
    """
    try:
        user = User.objects.get(id=user_id, role='holder')
        user.is_active = True
        user.user_status = 'active'
        user.save()
        
        return Response({
            "success": True,
            "message": f"Holder {user.national_id} activated successfully",
            "user": {
                "id": str(user.id),
                "national_id": user.national_id,
                "username": user.username,
                "is_active": user.is_active,
                "user_status": user.user_status
            }
        })
    except User.DoesNotExist:
        return Response(
            {"error": "Holder not found"},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated, IsAdmin])
def deactivate_holder_view(request, user_id):
    """
    Admin Only: Deactivate a holder account
    
    Security: Only admins can activate/deactivate holders
    Note: Deactivation prevents login but preserves all data
    """
    try:
        user = User.objects.get(id=user_id, role='holder')
        user.is_active = False
        user.user_status = 'suspended'
        user.save()
        
        return Response({
            "success": True,
            "message": f"Holder {user.national_id} deactivated successfully",
            "user": {
                "id": str(user.id),
                "national_id": user.national_id,
                "username": user.username,
                "is_active": user.is_active,
                "user_status": user.user_status
            }
        })
    except User.DoesNotExist:
        return Response(
            {"error": "Holder not found"},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdmin])
def search_holder_by_national_id_view(request):
    """
    Admin Only: Search for a holder by National ID
    
    Query Parameters:
    - national_id: National ID to search (required)
    
    Returns: Complete holder profile if found
    """
    national_id = request.query_params.get('national_id')
    
    if not national_id:
        return Response(
            {"error": "national_id query parameter is required"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        user = User.objects.select_related('identity').get(
            national_id=national_id,
            role='holder'
        )
        
        user_data = {
            "id": str(user.id),
            "username": user.username,
            "national_id": user.national_id,
            "phone_number": user.phone_number,
            "role": user.role,
            "is_active": user.is_active,
            "national_id_verified": user.national_id_verified,
            "user_status": user.user_status,
            "created_at": user.created_at.isoformat(),
            "last_sync_at": user.last_sync_at.isoformat() if user.last_sync_at else None
        }
        
        # Add identity info
        if hasattr(user, 'identity'):
            user_data["identity"] = HolderIdentitySerializer(user.identity).data
        
        return Response(user_data)
        
    except User.DoesNotExist:
        return Response(
            {"error": "Holder not found with this National ID"},
            status=status.HTTP_404_NOT_FOUND
        )

