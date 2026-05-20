"""Holder-friendly display endpoint for credentials."""
from __future__ import annotations

from rest_framework import generics
from rest_framework.permissions import IsAuthenticated

from credentials.models.credentials import Credential
from credentials.serializers import FriendlyCredentialDisplaySerializer, HolderCredentialDownloadSerializer


class CredentialDisplayView(generics.RetrieveAPIView):
    """GET `/api/credentials/display/<credential_id>/` with readable fields."""

    serializer_class = FriendlyCredentialDisplaySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        """Apply strict access control with holder DID ownership checks."""
        from identity.models import DID
        from organizations.models import OrganizationMember

        base_queryset = Credential.objects.select_related(
            "organization",
            "credential_type",
        ).prefetch_related("claim_values")

        user = self.request.user
        if user.role == "holder":
            holder_dids = DID.objects.filter(
                wallet__user=user,
                wallet__is_active=True,
            ).values_list("did", flat=True)
            return base_queryset.filter(holder_did__in=holder_dids)

        if user.role == "issuer":
            org_ids = OrganizationMember.objects.filter(
                user=user,
                is_active=True,
            ).values_list("organization_id", flat=True)
            return base_queryset.filter(organization_id__in=org_ids)

        if user.role == "admin":
            return base_queryset

        return Credential.objects.none()


class CredentialDownloadView(CredentialDisplayView):
    """GET `/api/credentials/download/<id>/` for downloading raw JWT."""
    serializer_class = HolderCredentialDownloadSerializer
