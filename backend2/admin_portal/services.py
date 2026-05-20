"""
Admin Portal Services

Handles admin operations: issuer management, credential overview, verification logs, user management.
"""

import logging
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional

from django.db import transaction
from django.utils import timezone
from django.db.models import Q, Count

from organizations.models import Organization
from organizations.services.admin import approve_organization as org_approve_organization
from organizations.services.admin.list_queries import get_pending_applications
from trust_registry.models import IssuerAccreditation
from credentials.models import Credential
from identity.models import User
from verification.models import Presentation
from .models import AdminNotification, AdminAuditLog, PlatformStatistics

logger = logging.getLogger(__name__)


class AdminIssuerService:
    """Service for admin issuer management"""
    
    @staticmethod
    @transaction.atomic
    def approve_issuer(organization_id: str, admin_user: User, notes: str = '') -> IssuerAccreditation:
        """Approve an issuer organization (delegates to unified org approval)."""
        try:
            org = org_approve_organization(
                admin_user,
                organization_id,
                trust_level='medium',
                notes=notes,
            )

            try:
                accreditation = org.issuer_accreditation
            except IssuerAccreditation.DoesNotExist:
                accreditation = None

            AdminAuditLog.objects.create(
                admin_user=admin_user,
                action_type=AdminAuditLog.ActionType.ISSUER_APPROVED,
                description=f"Approved issuer: {org.name}",
                related_object_id=org.id,
                related_object_type='Organization',
                changes={'status': 'approved'},
            )

            AdminNotification.objects.create(
                admin_user=admin_user,
                notification_type=AdminNotification.NotificationType.ISSUER_APPROVED,
                title=f"Issuer Approved: {org.name}",
                message=f"Organization {org.name} has been approved as an issuer.",
                related_object_id=org.id,
                related_object_type='Organization',
            )

            logger.info(f"Issuer {org.name} approved by {admin_user.email}")
            return accreditation

        except Organization.DoesNotExist:
            raise ValueError(f"Organization {organization_id} not found")
    
    @staticmethod
    @transaction.atomic
    def revoke_issuer(organization_id: str, admin_user: User, reason: str = '') -> None:
        """Revoke an issuer and suspend all their credentials"""
        try:
            org = Organization.objects.get(id=organization_id)
            
            try:
                accreditation = org.issuer_accreditation
                accreditation.status = IssuerAccreditation.Status.REVOKED
                accreditation.revoked_at = timezone.now()
                accreditation.revoked_by = admin_user
                accreditation.revocation_reason = reason
                accreditation.accreditation_notes = reason
                accreditation.save()
            except IssuerAccreditation.DoesNotExist:
                pass

            org.revoke_issuer_status()
            
            # Suspend all active credentials
            Credential.objects.filter(
                organization=org,
                status=Credential.Status.ACTIVE
            ).update(status='suspended')
            
            org.is_active = False
            org.status = 'suspended'
            org.save(update_fields=['is_active', 'status', 'updated_at'])
            
            # Log action
            AdminAuditLog.objects.create(
                admin_user=admin_user,
                action_type=AdminAuditLog.ActionType.ISSUER_REVOKED,
                description=f"Revoked issuer: {org.name}. Reason: {reason}",
                related_object_id=org.id,
                related_object_type='Organization',
                changes={'status': 'revoked', 'reason': reason}
            )
            
            logger.info(f"Issuer {org.name} revoked by {admin_user.email}")
            
        except Organization.DoesNotExist:
            raise ValueError(f"Organization {organization_id} not found")
    
    @staticmethod
    def get_pending_issuers() -> List[Organization]:
        """Issuer orgs awaiting admin review."""
        return get_pending_applications().filter(registration_role='issuer')
    
    @staticmethod
    def get_approved_issuers() -> List[Organization]:
        """Get all approved issuers"""
        # Approved issuers have an accreditation with approved status
        return Organization.objects.filter(
            is_active=True,
            issuer_accreditation__status='approved'
        ).order_by('name')
    
    @staticmethod
    def get_revoked_issuers() -> List[Organization]:
        """Get all revoked issuers"""
        # Revoked issuers have an accreditation with revoked status
        return Organization.objects.filter(
            issuer_accreditation__status='revoked'
        ).order_by('-updated_at')


class AdminCredentialService:
    """Service for admin credential management"""
    
    @staticmethod
    def get_all_credentials(filters: Optional[Dict[str, Any]] = None) -> List[Credential]:
        """Get all credentials with optional filters"""
        queryset = Credential.objects.select_related('organization', 'wallet').all()
        
        if filters:
            if 'status' in filters:
                queryset = queryset.filter(status=filters['status'])
            if 'issuer_id' in filters:
                queryset = queryset.filter(organization_id=filters['issuer_id'])
            if 'date_from' in filters:
                queryset = queryset.filter(issued_at__gte=filters['date_from'])
            if 'date_to' in filters:
                queryset = queryset.filter(issued_at__lte=filters['date_to'])
        
        return queryset.order_by('-issued_at')
    
    @staticmethod
    def get_credential_stats() -> Dict[str, Any]:
        """Get credential statistics"""
        total = Credential.objects.count()
        active = Credential.objects.filter(status=Credential.Status.ACTIVE).count()
        revoked = Credential.objects.filter(status=Credential.Status.REVOKED).count()
        expired = Credential.objects.filter(status=Credential.Status.EXPIRED).count()
        
        # By issuer
        by_issuer = Credential.objects.values('organization__name').annotate(
            count=Count('id')
        ).order_by('-count')[:10]
        
        return {
            'total': total,
            'active': active,
            'revoked': revoked,
            'expired': expired,
            'by_issuer': list(by_issuer)
        }


class AdminVerificationService:
    """Service for admin verification log management"""
    
    @staticmethod
    def get_verification_logs(filters: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """Get verification logs with optional filters"""
        queryset = Presentation.objects.select_related(
            'verifier_org', 'wallet'
        ).all()
        
        if filters:
            if 'date_from' in filters:
                queryset = queryset.filter(created_at__gte=filters['date_from'])
            if 'date_to' in filters:
                queryset = queryset.filter(created_at__lte=filters['date_to'])
            if 'verifier_id' in filters:
                queryset = queryset.filter(verifier_org_id=filters['verifier_id'])
        
        logs = []
        for presentation in queryset.order_by('-created_at'):
            logs.append({
                'id': str(presentation.id),
                'verifier': presentation.verifier_org.name if presentation.verifier_org else 'Unknown',
                'purpose': presentation.purpose,
                'verified_at': presentation.created_at.isoformat(),
                'credential_count': presentation.presentationcredential_set.count()
            })
        
        return logs
    
    @staticmethod
    def get_verification_stats() -> Dict[str, Any]:
        """Get verification statistics"""
        total = Presentation.objects.count()
        
        # By verifier
        by_verifier = Presentation.objects.values(
            'verifier_org__name'
        ).annotate(count=Count('id')).order_by('-count')[:10]
        
        # Last 7 days
        week_ago = timezone.now() - timedelta(days=7)
        last_week = Presentation.objects.filter(
            created_at__gte=week_ago
        ).count()
        
        return {
            'total': total,
            'last_week': last_week,
            'by_verifier': list(by_verifier)
        }


class AdminUserService:
    """Service for admin user management"""
    
    @staticmethod
    @transaction.atomic
    def suspend_user(user_id: str, admin_user: User, reason: str = '') -> None:
        """Suspend a user"""
        try:
            user = User.objects.get(id=user_id)
            user.is_active = False
            user.save()
            
            AdminAuditLog.objects.create(
                admin_user=admin_user,
                action_type=AdminAuditLog.ActionType.USER_SUSPENDED,
                description=f"Suspended user: {user.email}. Reason: {reason}",
                related_object_id=user.id,
                related_object_type='User',
                changes={'is_active': False, 'reason': reason}
            )
            
            logger.info(f"User {user.email} suspended by {admin_user.email}")
            
        except User.DoesNotExist:
            raise ValueError(f"User {user_id} not found")
    
    @staticmethod
    @transaction.atomic
    def reactivate_user(user_id: str, admin_user: User) -> None:
        """Reactivate a user"""
        try:
            user = User.objects.get(id=user_id)
            user.is_active = True
            user.save()
            
            AdminAuditLog.objects.create(
                admin_user=admin_user,
                action_type=AdminAuditLog.ActionType.USER_REACTIVATED,
                description=f"Reactivated user: {user.email}",
                related_object_id=user.id,
                related_object_type='User',
                changes={'is_active': True}
            )
            
            logger.info(f"User {user.email} reactivated by {admin_user.email}")
            
        except User.DoesNotExist:
            raise ValueError(f"User {user_id} not found")
    
    @staticmethod
    def get_user_stats() -> Dict[str, Any]:
        """Get user statistics"""
        total = User.objects.count()
        holders = User.objects.filter(role='holder').count()
        issuers = User.objects.filter(role='issuer').count()
        verifiers = User.objects.filter(role='verifier').count()
        admins = User.objects.filter(role='admin').count()
        active = User.objects.filter(is_active=True).count()
        
        return {
            'total': total,
            'holders': holders,
            'issuers': issuers,
            'verifiers': verifiers,
            'admins': admins,
            'active': active
        }


class AdminDashboardService:
    """Service for admin dashboard statistics"""
    
    @staticmethod
    def get_dashboard_stats() -> Dict[str, Any]:
        """Get comprehensive dashboard statistics"""
        return {
            'issuers': AdminIssuerService.get_approved_issuers().count(),
            'credentials': AdminCredentialService.get_credential_stats(),
            'verifications': AdminVerificationService.get_verification_stats(),
            'users': AdminUserService.get_user_stats(),
            'timestamp': timezone.now().isoformat()
        }
    
    @staticmethod
    @transaction.atomic
    def generate_daily_statistics() -> PlatformStatistics:
        """Generate daily platform statistics"""
        stats = PlatformStatistics.objects.create(
            date=timezone.now().date(),
            total_issuers=Organization.objects.filter(
                issuer_accreditation__status=IssuerAccreditation.Status.APPROVED
            ).count(),
            active_issuers=Organization.objects.filter(
                issuer_accreditation__status=IssuerAccreditation.Status.APPROVED,
                is_active=True,
            ).count(),
            pending_issuers=get_pending_applications().filter(registration_role='issuer').count(),
            revoked_issuers=Organization.objects.filter(
                issuer_accreditation__status=IssuerAccreditation.Status.REVOKED
            ).count(),
            total_credentials_issued=Credential.objects.count(),
            active_credentials=Credential.objects.filter(status=Credential.Status.ACTIVE).count(),
            revoked_credentials=Credential.objects.filter(status=Credential.Status.REVOKED).count(),
            expired_credentials=Credential.objects.filter(status=Credential.Status.EXPIRED).count(),
            total_verifications=Presentation.objects.count(),
            total_holders=User.objects.filter(role='holder').count(),
            total_verifiers=User.objects.filter(role='verifier').count(),
        )
        return stats
