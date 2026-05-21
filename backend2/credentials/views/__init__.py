"""
credentials/views/__init__.py

Re-exports every view class and function so that `credentials/urls.py`
can import them with a single `from credentials.views import ...` statement.
"""
from .types import (
    CredentialTypeListCreateView,
    CredentialTypeDetailView,
)
from .schema_views import (
    HolderRequestCatalogView,
    CredentialSchemaListCreateView,
    CredentialClaimListCreateView,
    CredentialOptionListCreateView,
    CredentialOptionDetailView,
    TemplateDetailView,
    TemplateStatusView,
    SchemaDiscoveryView,
    TemplateDiscoveryByNameView,
)
from .request_views import (
    CredentialRequestListCreateView,
    CredentialRequestDetailView,
    CredentialRequestUpdateView,
    HolderCredentialRequestCreateView,
    approve_credential_request_view,
    reject_credential_request_view,
)
from .credential_views import (
    CredentialListView,
    CredentialDetailView,
    IssuerCredentialListView,
    IssuerCredentialDetailView,
    HolderCredentialListView,
    HolderCredentialDetailView,
    HolderCredentialRenderView,
    LegacyIssuerCredentialStatsView as IssuerCredentialStatsView,
)
from .issuance_views import (
    CredentialIssueView,
    OID4VCIMetadataView,
    OID4VCICredentialView,
    OID4VCIJWKSView,
    OIDCDiscoveryView,
    revoke_credential_view,
)
from .display_views import (
    CredentialDisplayView,
    CredentialDownloadView,
)
from .template_views import (
    TemplateViewSet,
    TemplateFieldViewSet,
)
from .template_issuance_views import (
    IssueSingleCredentialView,
    BulkValidateView,
    BulkIssueView,
    ListIssuedCredentialsView,
    GetIssuedCredentialView,
    RevokeIssuedCredentialView,
    ExpireIssuedCredentialView,
    SetCredentialExpiryView,
)
from .issuance_stats_views import (
    IssuanceStatsViewSet,
)
from .holder_credential_views import (
    HolderCredentialViewSet,
)

__all__ = [
    # Schema / Blueprint layer
    "CredentialTypeListCreateView",
    "CredentialTypeDetailView",
    "HolderRequestCatalogView",
    "CredentialSchemaListCreateView",
    "CredentialClaimListCreateView",
    "CredentialOptionListCreateView",
    "CredentialOptionDetailView",
    "TemplateDetailView",
    "TemplateStatusView",
    "SchemaDiscoveryView",
    # Request lifecycle
    "CredentialRequestListCreateView",
    "CredentialRequestDetailView",
    "CredentialRequestUpdateView",
    "HolderCredentialRequestCreateView",
    "approve_credential_request_view",
    "reject_credential_request_view",
    # Credential read
    "CredentialListView",
    "CredentialDetailView",
    "IssuerCredentialListView",
    "IssuerCredentialDetailView",
    "HolderCredentialListView",
    "HolderCredentialDetailView",
    "HolderCredentialRenderView",
    "IssuerCredentialStatsView",
    # Issuance & revocation
    "CredentialIssueView",
    "OID4VCIMetadataView",
    "OID4VCICredentialView",
    "OID4VCIJWKSView",
    "OIDCDiscoveryView",
    "revoke_credential_view",
    # Holder display
    "CredentialDisplayView",
    "CredentialDownloadView",
    # Template management
    "TemplateViewSet",
    "TemplateFieldViewSet",
    # Template-based issuance
    "TemplateIssuanceViewSet",
    # Issuance statistics
    "IssuanceStatsViewSet",
    # Holder credential management
    "HolderCredentialViewSet",
]
