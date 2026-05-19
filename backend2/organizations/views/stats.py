from __future__ import annotations

from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from identity.permissions import IsAdmin
from ..models import Organization, OrganizationMember
from ..serializers import OrganizationSerializer


class OrganizationStatsView(generics.RetrieveAPIView):
    """Detailed statistics for an organization."""
    serializer_class = OrganizationSerializer
    permission_classes = [IsAuthenticated, IsAdmin]
    queryset = Organization.objects.all()

    def retrieve(self, request, *args, **kwargs):
        from credentials.models import Credential, CredentialType
        
        from verification.models import Presentation, VerificationRequest

        organization = self.get_object()
        members = OrganizationMember.objects.filter(organization=organization, is_active=True).select_related("user")
        
        roles_stats = {"issuers": [], "verifiers": [], "managers": []}
        for mem in members:
            user_full_name = getattr(mem.user, 'full_name', None)
            if not user_full_name:
                if hasattr(mem.user, 'get_full_name') and callable(mem.user.get_full_name):
                    user_full_name = mem.user.get_full_name()
                else:
                    first_name = getattr(mem.user, 'first_name', '')
                    last_name = getattr(mem.user, 'last_name', '')
                    user_full_name = f"{first_name} {last_name}".strip()
            if not user_full_name:
                user_full_name = mem.user.email.split('@')[0]
            data = {"id": str(mem.user.id), "email": mem.user.email, "full_name": user_full_name, "joined_at": mem.joined_at}
            if mem.role_in_org == OrganizationMember.RoleInOrg.ISSUER_STAFF: roles_stats["issuers"].append(data)
            elif mem.role_in_org == OrganizationMember.RoleInOrg.VERIFIER_STAFF: roles_stats["verifiers"].append(data)
            elif mem.role_in_org == OrganizationMember.RoleInOrg.MANAGER: roles_stats["managers"].append(data)

        creds = Credential.objects.filter(organization=organization)
        member_ids = members.values_list("user_id", flat=True)
        
        return Response({
            "organization": {"id": str(organization.id), "name": organization.name, "organization_type": organization.organization_type.name, "organization_did": organization.organization_did, "created_at": organization.created_at},
            "members": {"total": len(members), **{k: {"count": len(v), "list": v} for k, v in roles_stats.items()}},
            "credentials": {"total_issued": creds.count(), "active": creds.filter(status="ACTIVE").count(), "revoked": creds.filter(status="REVOKED").count(), "unique_holders": creds.values("holder_did").distinct().count()},
            "credential_types": {"created": CredentialType.objects.filter(created_by_id__in=member_ids, is_active=True).count()},
            "verification": {
                "requests": VerificationRequest.objects.filter(verifier_org=organization).count(),
                "fulfilled": VerificationRequest.objects.filter(verifier_org=organization, is_fulfilled=True).count(),
                "presentations": Presentation.objects.filter(verifier_org=organization).count(),
                "verified": Presentation.objects.filter(verifier_org=organization, verification_result__status="success").distinct().count()
            }
        })
