"""
credentials/views/credential_views.py  —  Credential read-only views

Endpoints exposed:
    GET /api/credentials/          — list credentials visible to the user
    GET /api/credentials/<pk>/     — retrieve a single credential

Why separate from issuance_views?
    Reading and writing credentials are different concerns with different
    permission models.  Holders read their own credentials; issuers read
    credentails they issued.  Keeping reads separate makes each file easier
    to reason about independently.
"""
from __future__ import annotations

from django.db.models import QuerySet
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from identity.permissions import IsIssuer, IsHolder

from credentials.models.credentials import Credential
from credentials.models.types import CredentialSchema
from credentials.serializers import CredentialSerializer


class _CredentialAccessMixin:
    """
    Shared access-control helper for credential read endpoints.
    """

    def _scoped_queryset(self) -> QuerySet[Credential]:
        """Limit credentials based on caller role and ownership."""
        from identity.models import DID
        from organizations.models import OrganizationMember

        user = self.request.user
        base_queryset = Credential.objects.select_related(
            "organization",
            "issued_by_user",
            "credential_type",
        ).prefetch_related("claim_values")

        if user.role == "holder":
            # RECOVERY FIX: Include DIDs from ALL wallets owned by the user,
            # not just 'is_active=True' ones, as legacy credentials may be 
            # tied to DIDs from previous device registrations.
            holder_dids = DID.objects.filter(
                wallet__user=user
            ).values_list("did", flat=True)
            return base_queryset.filter(holder_did__in=holder_dids)

        if user.role == "issuer":
            org_ids = OrganizationMember.objects.filter(
                user=user, is_active=True
            ).values_list("organization_id", flat=True)
            return base_queryset.filter(organization_id__in=org_ids)

        if user.role == "admin":
            return base_queryset

        return Credential.objects.none()

    def get_queryset(self):
        """Scope credentials to what the caller is authorised to see."""
        return self._scoped_queryset()


class CredentialListView(_CredentialAccessMixin, generics.ListAPIView):
    """
    GET /api/credentials/

    Returns the credentials visible to the authenticated user:
        - Holder → credentials where holder_did matches their wallet DIDs.
        - Issuer → credentials issued by their organisation(s).
        - Others → empty queryset (no data leaked).
    """
    serializer_class = CredentialSerializer
    permission_classes = [IsAuthenticated]

    def list(self, request, *args, **kwargs):
        """List credentials using optional simple query filters."""
        queryset = self.filter_queryset(self.get_queryset())

        # Filter by holder_did
        holder_did = request.query_params.get("holder_did")
        if holder_did:
            queryset = queryset.filter(holder_did=holder_did)

        # Filter by organization (for issuers/admins)
        organization_id = request.query_params.get("organization_id")
        if organization_id and organization_id != "None":
            try:
                queryset = queryset.filter(organization_id=organization_id)
            except Exception:
                pass

        # Filter by credential type
        credential_type_id = request.query_params.get("credential_type_id")
        if credential_type_id:
            queryset = queryset.filter(credential_type_id=credential_type_id)

        page = self.paginate_queryset(queryset)
        serializer = self.get_serializer(page if page is not None else queryset, many=True)
        if page is not None:
            return self.get_paginated_response(serializer.data)
        return Response(serializer.data)


class CredentialDetailView(_CredentialAccessMixin, generics.RetrieveAPIView):
    """
    GET /api/credentials/<pk>/

    Retrieve the full details of a single credential.
    Object-level access control is inherited from `get_queryset`.
    """
    serializer_class = CredentialSerializer
    permission_classes = [IsAuthenticated]

    pass


class IssuerCredentialListView(CredentialListView):
    """Issuer-only list view for /api/v1/issuer/credentials."""

    permission_classes = [IsAuthenticated, IsIssuer]


class IssuerCredentialDetailView(CredentialDetailView):
    """Issuer-only detail view for /api/v1/issuer/credentials/<id>."""

    permission_classes = [IsAuthenticated, IsIssuer]


class _HolderCredentialResponseMixin(_CredentialAccessMixin):
    """Build clean holder response shapes."""

    def _extract_claims(self, credential: Credential) -> dict:
        import json

        try:
            token = json.loads(credential.credential_jwt or "{}")
            payload = token.get("payload", {})
            subject = payload.get("credentialSubject", {})
            if isinstance(subject, dict):
                claims = {k: v for k, v in subject.items() if k != "id"}
                holder_info = claims.get("holder_info") if isinstance(claims.get("holder_info"), dict) else {}
                credential_data = claims.get("credential_data") if isinstance(claims.get("credential_data"), dict) else {}
                national_id = claims.get("national_id") or holder_info.get("national_id") or credential_data.get("national_id")
                if national_id:
                    claims["national_id"] = national_id
                return claims
        except (TypeError, json.JSONDecodeError):
            pass
        return {row.claim_path: row.value for row in credential.claim_values.all()}

    def _template_used(self, credential: Credential) -> dict:
        schema = CredentialSchema.objects.filter(
            credential_type=credential.credential_type,
            version=credential.schema_version,
        ).select_related("credential_option").first()

        option_name = None
        if schema and schema.credential_option:
            option_name = schema.credential_option.name

        return {
            "type": credential.credential_type.name,
            "option": option_name,
            "version": f"v{credential.schema_version}",
        }


class HolderCredentialListView(_HolderCredentialResponseMixin, generics.ListAPIView):
    """Holder-only list endpoint: GET /api/v1/holder/credentials."""

    permission_classes = [IsAuthenticated, IsHolder]
    serializer_class = CredentialSerializer

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        
        # Support wallet_id filtering for wallet-scoped queries
        wallet_id = request.query_params.get("wallet_id")
        if wallet_id:
            queryset = queryset.filter(wallet_id=wallet_id)
        
        # Support status filtering
        status = request.query_params.get("status")
        if status:
            queryset = queryset.filter(status=status)
        
        data = []
        for credential in queryset:
            template_used = self._template_used(credential)
            data.append(
                {
                    "credential_id": str(credential.id),
                    "type": template_used["type"],
                    "option": template_used["option"],
                    "issued_at": credential.issued_at,
                    "status": credential.status,
                }
            )
        return Response(data)


class HolderCredentialDetailView(_HolderCredentialResponseMixin, generics.RetrieveAPIView):
    """Holder-only detail endpoint: GET /api/v1/holder/credentials/{credential_id}."""

    permission_classes = [IsAuthenticated, IsHolder]
    serializer_class = CredentialSerializer

    def retrieve(self, request, *args, **kwargs):
        credential = self.get_object()
        return Response(
            {
                "credential_id": str(credential.id),
                "claims": self._extract_claims(credential),
                "rendered_svg": (credential.render_metadata or {}).get("svg_rendered"),
                "template_used": self._template_used(credential),
                "issued_at": credential.issued_at,
                "status": credential.status,
            }
        )


class HolderCredentialRenderView(_HolderCredentialResponseMixin, generics.RetrieveAPIView):
    """Holder-only render endpoint: GET /api/v1/holder/credentials/{credential_id}/render."""

    permission_classes = [IsAuthenticated, IsHolder]
    serializer_class = CredentialSerializer

    def retrieve(self, request, *args, **kwargs):
        credential = self.get_object()
        return Response(
            {
                "credential_id": str(credential.id),
                "svg": (credential.render_metadata or {}).get("svg_rendered"),
            }
        )


class IssuerCredentialStatsView(generics.GenericAPIView):
    """
    GET /api/issuer/credentials/stats/
    
    Returns statistics about credentials for the issuer's organization(s).
    """
    permission_classes = [IsAuthenticated, IsIssuer]
    
    def get(self, request, *args, **kwargs):
        from django.db.models import Count, Q
        from organizations.models import OrganizationMember
        from datetime import datetime, timedelta
        
        user = request.user
        
        # Get organizations the user belongs to
        org_ids = OrganizationMember.objects.filter(
            user=user, is_active=True
        ).values_list("organization_id", flat=True)
        
        # Base queryset for the issuer's credentials
        credentials = Credential.objects.filter(organization_id__in=org_ids)
        
        # Total credentials
        total_credentials = credentials.count()
        
        # Credentials by status
        active_credentials = credentials.filter(status=Credential.Status.ACTIVE).count()
        revoked_credentials = credentials.filter(status=Credential.Status.REVOKED).count()
        expired_credentials = credentials.filter(status=Credential.Status.EXPIRED).count()
        
        # Credentials issued in the last 30 days
        thirty_days_ago = datetime.now() - timedelta(days=30)
        recent_credentials = credentials.filter(issued_at__gte=thirty_days_ago).count()
        
        # Credentials by type
        credentials_by_type = list(
            credentials.values('credential_type__name')
            .annotate(count=Count('id'))
            .order_by('-count')
        )
        
        # Format credentials by type
        formatted_by_type = [
            {
                'type': item['credential_type__name'],
                'count': item['count']
            }
            for item in credentials_by_type
        ]
        
        return Response({
            'total_credentials': total_credentials,
            'active_credentials': active_credentials,
            'revoked_credentials': revoked_credentials,
            'expired_credentials': expired_credentials,
            'recent_credentials': recent_credentials,
            'credentials_by_type': formatted_by_type,
        })
