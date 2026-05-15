.
from django.utils import timezone
from ..models import Organization, OrganizationMember, OrganizationDocument, RegistrationAuditLog
from identity.services.registration_service import activate_user_after_org_approval
from django.contrib.auth import get_user_model
import uuid
import secrets

User = get_user_model()

def get_pending_applications(admin_user):
    """Get all pending applications (submitted, under_review, verified)"""
    return Organization.objects.filter(
        status__in=['submitted', 'under_review', 'verified']
    ).order_by('-application_submitted_at')

def get_organization_details(admin_user, organization_id):
    """Get organization details with related documents and audit logs"""
    return Organization.objects.select_related(
        'organization_type', 'created_by', 'reviewed_by'
    ).prefetch_related(
        'members', 'documents', 'audit_logs'
    ).get(id=organization_id)

def approve_organization(admin_user, organization_id, trust_level='medium'):
    """Approve organization and provision API credentials"""
    org = Organization.objects.get(id=organization_id)
    
    # Generate API credentials
    api_client_id = f"client_{uuid.uuid4().hex[:16]}"
    api_client_secret = secrets.token_urlsafe(32)
    
    # Update organization
    org.status = 'approved'
    org.trust_level = trust_level
    org.is_active = True
    org.application_reviewed_at = timezone.now()
    org.reviewed_by = admin_user
    org.api_client_id = api_client_id
    org.api_client_secret = api_client_secret
    org.sandbox_enabled = True  # Enable sandbox by default
    org.save()
    
    # Log action
    RegistrationAuditLog.objects.create(
        organization=org,
        action='approved',
        description=f'Organization approved by {admin_user.email}. API credentials generated.',
        performed_by=admin_user,
        ip_address=None
    )
    
    # Activate all members
    members = OrganizationMember.objects.filter(organization=org)
    for member in members:
        member.can_act = True
        member.save()
        activate_user_after_org_approval(member.user_id)
    
    return org

def reject_organization(admin_user, organization_id, reason):
    """Reject organization application"""
    org = Organization.objects.get(id=organization_id)
    org.status = 'rejected'
    org.rejection_reason = reason
    org.rejected_at = timezone.now()
    org.application_reviewed_at = timezone.now()
    org.reviewed_by = admin_user
    org.save()
    
    # Log action
    RegistrationAuditLog.objects.create(
        organization=org,
        action='rejected',
        description=f'Organization rejected by {admin_user.email}. Reason: {reason}',
        performed_by=admin_user,
        ip_address=None
    )
    
    return org

def verify_organization(admin_user, organization_id, verification_notes=''):
    """Mark organization as verified after meeting"""
    org = Organization.objects.get(id=organization_id)
    org.status = 'verified'
    org.verification_notes = verification_notes
    org.verification_timestamp = timezone.now()
    org.verified_by = admin_user
    org.save()
    
    # Log action
    RegistrationAuditLog.objects.create(
        organization=org,
        action='verified',
        description=f'Organization verified by {admin_user.email}. Notes: {verification_notes}',
        performed_by=admin_user,
        ip_address=None
    )
    
    return org

def enable_production(admin_user, organization_id):
    """Enable production environment for organization"""
    org = Organization.objects.get(id=organization_id)
    org.production_enabled = True
    org.status = 'production_enabled'
    org.save()
    
    # Log action
    RegistrationAuditLog.objects.create(
        organization=org,
        action='api_generated',
        description=f'Production environment enabled by {admin_user.email}',
        performed_by=admin_user,
        ip_address=None
    )
    
    return org

def add_member(admin_user, organization_id, user_email, role):
    user = User.objects.get(email=user_email)
    member = OrganizationMember.objects.create(
        user=user,
        organization_id=organization_id,
        role_in_org=role,
        can_act=True,
        is_active=True
    )
    user.organization_id = organization_id
    user.registration_step = 'complete'
    user.user_status = 'active'
    user.save()
    return member

def remove_member(admin_user, organization_id, user_id):
    OrganizationMember.objects.filter(organization_id=organization_id, user_id=user_id).delete()

def change_member_role(admin_user, organization_id, user_id, new_role):
    member = OrganizationMember.objects.get(organization_id=organization_id, user_id=user_id)
    member.role_in_org = new_role
    member.save()
    return member
