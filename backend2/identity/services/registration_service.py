from organizations.models import Organization, OrganizationMember

def check_organization_on_login(user):
    """
    Returns organization status and permissions for the user.
    """
    # 1. Get User Role
    if user.role in ['holder', 'admin']:
        return {
            "can_login": True,
            "role": user.role,
            "organization_status": "none",
            "can_issue": True if user.role == 'admin' else False,
            "can_verify": True if user.role == 'admin' else False,
            "message": f"Welcome, you are logged in as {user.role}"
        }

    # 2. Check User's Organization
    # First, check if user is a member of any organization
    membership = OrganizationMember.objects.filter(user=user).select_related('organization').first()
    
    if not membership:
        # Check if they have a pending_organization_id
        if user.pending_organization_id:
            org = Organization.objects.filter(id=user.pending_organization_id).first()
            if org:
                return format_org_response(user, org)
        
        return {
            "can_login": False,
            "role": user.role,
            "organization_status": "none",
            "message": "You must register an organization first"
        }

    return format_org_response(user, membership.organization, membership)

def format_org_response(user, org, membership=None):
    can_issue = False
    can_verify = False
    message = ""
    
    if org.status == 'approved':
        # Check if user can act (either from membership or general org status)
        can_act = membership.can_act if membership else True
        if user.role == 'issuer' and can_act:
            can_issue = True
        elif user.role == 'verifier' and can_act:
            can_verify = True
        message = f"You are acting as {org.name}"
    elif org.status == 'pending':
        message = "Your organization application is pending approval"
    elif org.status == 'rejected':
        message = f"Your application was rejected. Please reapply. Reason: {org.rejection_reason}"
    elif org.status == 'draft':
        message = "Please complete your organization registration"

    return {
        "can_login": True,
        "role": user.role,
        "organization_status": org.status,
        "organization_name": org.name,
        "rejection_reason": org.rejection_reason if org.status == 'rejected' else None,
        "can_issue": can_issue,
        "can_verify": can_verify,
        "message": message
    }

def update_user_registration_step(user_id, step):
    """
    Update user's registration progress.
    Called by: Organization module when user completes each step.
    """
    from ..models import User
    User.objects.filter(id=user_id).update(registration_step=step)

def link_user_to_organization(user_id, organization_id):
    """
    Link user to pending organization.
    Sets: user.pending_organization_id = organization_id.
    Called by: Organization module after organization creation.
    """
    from ..models import User
    User.objects.filter(id=user_id).update(pending_organization_id=organization_id, registration_step='step2')

def complete_user_registration(user_id):
    """
    Mark user registration as complete.
    Sets: user.registration_step = 'complete'.
    Called by: Organization module after final submission.
    """
    from ..models import User
    User.objects.filter(id=user_id).update(registration_step='complete', user_status='pending_org')

def activate_user_after_org_approval(user_id):
    """
    Activate user after organization approved.
    Sets: user.user_status = 'active'.
    Called by: Organization module when admin approves org.
    """
    from ..models import User
    User.objects.filter(id=user_id).update(user_status='active', is_active=True)

def get_user_registration_status(user_id):
    """
    Get user's current registration progress.
    Returns: registration_step, user_status, pending_organization_id.
    Called by: Frontend to show progress.
    """
    from ..models import User
    user = User.objects.get(id=user_id)
    return {
        "registration_step": user.registration_step,
        "user_status": user.user_status,
        "pending_organization_id": user.pending_organization_id
    }
