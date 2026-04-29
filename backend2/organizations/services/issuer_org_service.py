from django.utils import timezone
from ..models import Organization, OrganizationMember, OrganizationDocument
from identity.services.registration_service import link_user_to_organization, update_user_registration_step, complete_user_registration

def create_issuer_organization(user_id, data):
    # Dummy DID/keys for example flow
    org = Organization.objects.create(
        **data,
        organization_did=f"did:key:org:{str(user_id)[:8]}",
        public_key="...",
        private_key_encrypted="...",
        status='draft',
        created_by_id=user_id
    )
    OrganizationMember.objects.create(
        user_id=user_id,
        organization=org,
        role_in_org=OrganizationMember.RoleInOrg.MANAGER,
        can_act=False
    )
    link_user_to_organization(user_id, org.id)
    return org

def upload_issuer_document(organization_id, user_id, file_url, file_name, doc_type):
    doc = OrganizationDocument.objects.create(
        organization_id=organization_id,
        document_type=doc_type,
        file_url=file_url,
        file_name=file_name,
        uploaded_by_id=user_id
    )
    # Check if all required documents are uploaded
    required_types = ['business_license', 'tax_id']
    uploaded_types = OrganizationDocument.objects.filter(organization_id=organization_id).values_list('document_type', flat=True)
    if all(t in uploaded_types for t in required_types):
        update_user_registration_step(user_id, 'step3')
    return doc

def submit_issuer_application(organization_id, user_id):
    org = Organization.objects.get(id=organization_id)
    org.status = 'pending'
    org.application_submitted_at = timezone.now()
    org.save()
    complete_user_registration(user_id)
    return org

def get_issuer_application_status(organization_id, user_id):
    return Organization.objects.get(id=organization_id)
