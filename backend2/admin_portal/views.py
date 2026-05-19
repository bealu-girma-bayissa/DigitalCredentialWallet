"""
Admin Portal Views

Endpoints for admin dashboard, issuer management, credential overview, verification logs.
"""

from rest_framework import status, generics, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.pagination import PageNumberPagination

from identity.permissions import IsAdmin
from identity.models import User
from organizations.models import Organization, OrganizationType
from credentials.models import Credential
from .models import AdminNotification, AdminAuditLog, PlatformStatistics
from .serializers import (
    AdminNotificationSerializer, AdminAuditLogSerializer,
    PlatformStatisticsSerializer, IssuerApplicationSerializer,
    IssuerDetailSerializer, CredentialOverviewSerializer,
    VerificationLogSerializer, AdminOrganizationTypeSerializer as OrganizationTypeSerializer
)
from .services import (
    AdminIssuerService, AdminCredentialService,
    AdminVerificationService, AdminUserService,
    AdminDashboardService
)


class AdminDashboardView(generics.GenericAPIView):
    """Admin dashboard with platform statistics"""
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def get(self, request):
        """Get dashboard statistics"""
        try:
            stats = AdminDashboardService.get_dashboard_stats()
            return Response(stats, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )


class AdminNotificationViewSet(viewsets.ModelViewSet):
    """Admin notifications"""
    permission_classes = [IsAuthenticated, IsAdmin]
    serializer_class = AdminNotificationSerializer
    pagination_class = PageNumberPagination
    
    def get_queryset(self):
        return AdminNotification.objects.filter(
            admin_user=self.request.user
        ).order_by('-created_at')
    
    def mark_as_read(self, request, pk=None):
        """Mark notification as read"""
        notification = self.get_object()
        notification.is_read = True
        notification.save()
        return Response(
            AdminNotificationSerializer(notification).data,
            status=status.HTTP_200_OK
        )
    
    def mark_all_as_read(self, request):
        """Mark all notifications as read"""
        AdminNotification.objects.filter(
            admin_user=request.user,
            is_read=False
        ).update(is_read=True)
        return Response(
            {'message': 'All notifications marked as read'},
            status=status.HTTP_200_OK
        )


class AdminAuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    """Admin audit logs"""
    permission_classes = [IsAuthenticated, IsAdmin]
    serializer_class = AdminAuditLogSerializer
    pagination_class = PageNumberPagination
    
    def get_queryset(self):
        queryset = AdminAuditLog.objects.all().order_by('-created_at')
        
        # Filter by action type
        action_type = self.request.query_params.get('action_type')
        if action_type:
            queryset = queryset.filter(action_type=action_type)
        
        # Filter by admin user
        admin_user = self.request.query_params.get('admin_user')
        if admin_user:
            queryset = queryset.filter(admin_user_id=admin_user)
        
        # Filter by date range
        date_from = self.request.query_params.get('date_from')
        if date_from:
            queryset = queryset.filter(created_at__gte=date_from)
        
        date_to = self.request.query_params.get('date_to')
        if date_to:
            queryset = queryset.filter(created_at__lte=date_to)
        
        return queryset


class AdminIssuerListView(generics.ListAPIView):
    """List all issuers (pending, approved, revoked)"""
    permission_classes = [IsAuthenticated, IsAdmin]
    serializer_class = IssuerApplicationSerializer
    pagination_class = PageNumberPagination
    
    def get_queryset(self):
        status_filter = self.request.query_params.get('status', 'all')
        
        if status_filter == 'pending':
            return AdminIssuerService.get_pending_issuers()
        elif status_filter == 'approved':
            return AdminIssuerService.get_approved_issuers()
        elif status_filter == 'revoked':
            return AdminIssuerService.get_revoked_issuers()
        else:
            return Organization.objects.all().order_by('-created_at')


class AdminIssuerDetailView(generics.RetrieveAPIView):
    """Get detailed issuer information"""
    permission_classes = [IsAuthenticated, IsAdmin]
    serializer_class = IssuerDetailSerializer
    queryset = Organization.objects.all()


class AdminIssuerApproveView(generics.GenericAPIView):
    """Approve an issuer"""
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def post(self, request, pk):
        """Approve issuer"""
        try:
            notes = request.data.get('notes', '')
            accreditation = AdminIssuerService.approve_issuer(pk, request.user, notes)
            return Response(
                {'message': 'Issuer approved successfully'},
                status=status.HTTP_200_OK
            )
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )


class AdminIssuerRevokeView(generics.GenericAPIView):
    """Revoke an issuer"""
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def post(self, request, pk):
        """Revoke issuer"""
        try:
            reason = request.data.get('reason', '')
            AdminIssuerService.revoke_issuer(pk, request.user, reason)
            return Response(
                {'message': 'Issuer revoked successfully'},
                status=status.HTTP_200_OK
            )
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )


class AdminCredentialListView(generics.ListAPIView):
    """List all credentials with filters"""
    permission_classes = [IsAuthenticated, IsAdmin]
    serializer_class = CredentialOverviewSerializer
    pagination_class = PageNumberPagination
    
    def get_queryset(self):
        filters = {}
        
        status_filter = self.request.query_params.get('status')
        if status_filter:
            filters['status'] = status_filter
        
        issuer_id = self.request.query_params.get('issuer_id')
        if issuer_id:
            filters['issuer_id'] = issuer_id
        
        date_from = self.request.query_params.get('date_from')
        if date_from:
            filters['date_from'] = date_from
        
        date_to = self.request.query_params.get('date_to')
        if date_to:
            filters['date_to'] = date_to
        
        return AdminCredentialService.get_all_credentials(filters)


class AdminCredentialStatsView(generics.GenericAPIView):
    """Get credential statistics"""
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def get(self, request):
        """Get credential stats"""
        try:
            stats = AdminCredentialService.get_credential_stats()
            return Response(stats, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )


class AdminVerificationLogListView(generics.ListAPIView):
    """List verification logs"""
    permission_classes = [IsAuthenticated, IsAdmin]
    serializer_class = VerificationLogSerializer
    pagination_class = PageNumberPagination
    
    def get_queryset(self):
        filters = {}
        
        date_from = self.request.query_params.get('date_from')
        if date_from:
            filters['date_from'] = date_from
        
        date_to = self.request.query_params.get('date_to')
        if date_to:
            filters['date_to'] = date_to
        
        verifier_id = self.request.query_params.get('verifier_id')
        if verifier_id:
            filters['verifier_id'] = verifier_id
        
        logs = AdminVerificationService.get_verification_logs(filters)
        return logs


class AdminVerificationStatsView(generics.GenericAPIView):
    """Get verification statistics"""
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def get(self, request):
        """Get verification stats"""
        try:
            stats = AdminVerificationService.get_verification_stats()
            return Response(stats, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )


class AdminUserListView(generics.ListAPIView):
    """List all users"""
    permission_classes = [IsAuthenticated, IsAdmin]
    pagination_class = PageNumberPagination
    
    def get_queryset(self):
        queryset = User.objects.all().order_by('-created_at')
        
        role = self.request.query_params.get('role')
        if role:
            queryset = queryset.filter(role=role)
        
        is_active = self.request.query_params.get('is_active')
        if is_active is not None:
            is_active_bool = is_active.lower() in ['true', '1', 'yes']
            queryset = queryset.filter(is_active=is_active_bool)
        
        return queryset
    
    def get_serializer_class(self):
        from identity.serializers import UserSerializer
        return UserSerializer


class AdminUserSuspendView(generics.GenericAPIView):
    """Suspend a user"""
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def post(self, request, pk):
        """Suspend user"""
        try:
            reason = request.data.get('reason', '')
            AdminUserService.suspend_user(pk, request.user, reason)
            return Response(
                {'message': 'User suspended successfully'},
                status=status.HTTP_200_OK
            )
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )


class AdminUserReactivateView(generics.GenericAPIView):
    """Reactivate a user"""
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def post(self, request, pk):
        """Reactivate user"""
        try:
            AdminUserService.reactivate_user(pk, request.user)
            return Response(
                {'message': 'User reactivated successfully'},
                status=status.HTTP_200_OK
            )
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )


class AdminUserStatsView(generics.GenericAPIView):
    """Get user statistics"""
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def get(self, request):
        """Get user stats"""
        try:
            stats = AdminUserService.get_user_stats()
            return Response(stats, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )


class AdminPlatformStatsView(generics.ListAPIView):
    """Get platform statistics history"""
    permission_classes = [IsAuthenticated, IsAdmin]
    serializer_class = PlatformStatisticsSerializer
    queryset = PlatformStatistics.objects.all().order_by('-date')
    pagination_class = PageNumberPagination


class AdminOrganizationTypeViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing organization types.
    
    Allows admin to:
    - List all organization types
    - Create new organization types
    - Update organization types
    - Delete organization types
    - View usage statistics
    """
    permission_classes = [IsAuthenticated, IsAdmin]
    serializer_class = OrganizationTypeSerializer
    queryset = OrganizationType.objects.all().order_by('name')
    pagination_class = PageNumberPagination

    def list(self, request, *args, **kwargs):
        """List all organization types with org count"""
        queryset = self.get_queryset()
        
        # Filter by active status
        is_active = request.query_params.get('is_active')
        if is_active is not None:
            is_active_bool = is_active.lower() in ['true', '1', 'yes']
            queryset = queryset.filter(is_active=is_active_bool)
        
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def create(self, request, *args, **kwargs):
        """Create a new organization type"""
        name = request.data.get('name', '').strip()
        description = request.data.get('description', '').strip()
        
        if not name:
            return Response(
                {'error': 'Organization type name is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if OrganizationType.objects.filter(name__iexact=name).exists():
            return Response(
                {'error': f'Organization type "{name}" already exists'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            org_type = OrganizationType.objects.create(
                name=name,
                description=description,
                is_active=request.data.get('is_active', True)
            )
            
            # Log action
            AdminAuditLog.objects.create(
                admin_user=request.user,
                action_type='create_org_type',
                description=f'Created organization type: {name}',
                related_object_id=str(org_type.id),
                related_object_type='OrganizationType',
                ip_address=self._get_client_ip(request)
            )
            
            serializer = self.get_serializer(org_type)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response(
                {'error': f'Failed to create organization type: {str(e)}'},
                status=status.HTTP_400_BAD_REQUEST
            )

    def update(self, request, *args, **kwargs):
        """Update an organization type"""
        org_type = self.get_object()
        
        name = request.data.get('name', org_type.name).strip()
        description = request.data.get('description', org_type.description)
        is_active = request.data.get('is_active', org_type.is_active)
        
        # Check for duplicate name (excluding current)
        if name != org_type.name and OrganizationType.objects.filter(name__iexact=name).exists():
            return Response(
                {'error': f'Organization type "{name}" already exists'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            old_data = {
                'name': org_type.name,
                'description': org_type.description,
                'is_active': org_type.is_active
            }
            
            org_type.name = name
            org_type.description = description
            org_type.is_active = is_active
            org_type.save()
            
            # Log action
            AdminAuditLog.objects.create(
                admin_user=request.user,
                action_type='update_org_type',
                description=f'Updated organization type: {name}',
                related_object_id=str(org_type.id),
                related_object_type='OrganizationType',
                changes={
                    'name': {'old': old_data['name'], 'new': name},
                    'is_active': {'old': old_data['is_active'], 'new': is_active}
                },
                ip_address=self._get_client_ip(request)
            )
            
            serializer = self.get_serializer(org_type)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {'error': f'Failed to update organization type: {str(e)}'},
                status=status.HTTP_400_BAD_REQUEST
            )

    def destroy(self, request, *args, **kwargs):
        """Delete an organization type (only if not in use)"""
        org_type = self.get_object()
        
        # Check if organization type is in use
        if org_type.organizations.exists():
            org_count = org_type.organizations.count()
            return Response(
                {
                    'error': f'Cannot delete. {org_count} organizations are using this type.',
                    'org_count': org_count
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            type_name = org_type.name
            type_id = str(org_type.id)
            org_type.delete()
            
            # Log action
            AdminAuditLog.objects.create(
                admin_user=request.user,
                action_type='delete_org_type',
                description=f'Deleted organization type: {type_name}',
                related_object_id=type_id,
                related_object_type='OrganizationType',
                ip_address=self._get_client_ip(request)
            )
            
            return Response(
                {'message': f'Organization type "{type_name}" deleted successfully'},
                status=status.HTTP_204_NO_CONTENT
            )
        except Exception as e:
            return Response(
                {'error': f'Failed to delete organization type: {str(e)}'},
                status=status.HTTP_400_BAD_REQUEST
            )

    def _get_client_ip(self, request):
        """Get client IP address from request"""
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip

