from django.urls import path
from credentials.views import (
    CredentialTypeListCreateView,
    CredentialTypeDetailView,
    CredentialOptionListCreateView,
    CredentialOptionDetailView,
    CredentialSchemaListCreateView,
    CredentialRequestListCreateView,
    CredentialRequestDetailView,
    CredentialRequestUpdateView,
    approve_credential_request_view,
    reject_credential_request_view,
    TemplateDetailView,
    TemplateStatusView,
    HolderRequestCatalogView,
    CredentialIssueView,
    IssuerCredentialListView,
    IssuerCredentialDetailView,
    IssuerCredentialStatsView,
    revoke_credential_view,
    HolderCredentialListView,
    HolderCredentialDetailView,
    HolderCredentialRenderView,
    HolderCredentialRequestCreateView,
)
from credentials.views.sharing_views import (
    get_shared_credential,
    verify_shared_credential,
    get_shared_credential_qr,
    scan_credential_qr,
)
from credentials.views.sharing_management_views import (
    CredentialSharingManagementViewSet,
)
from credentials.views.issuer_template_views import (
    IssuerTemplateListCreateView,
    IssuerTemplateDetailView,
    IssuerTemplatePreviewView,
    IssuerBulkUploadView,
    IssuerBulkValidateView,
)

urlpatterns = [
    # Public API: /api/credentials/...
    path('types/', CredentialTypeListCreateView.as_view(), name='credential-type-list-public'),

    # Public Sharing APIs (no authentication required)
    path('share/<str:share_token>/', get_shared_credential, name='public-shared-credential'),
    path('share/<str:share_token>/verify/', verify_shared_credential, name='public-verify-credential'),
    path('share/<str:share_token>/qr/', get_shared_credential_qr, name='public-credential-qr'),
    path('share/scan/', scan_credential_qr, name='public-scan-qr'),

    # Issuer Template Management APIs
    path('issuer/templates/', IssuerTemplateListCreateView.as_view(), name='issuer-template-list-create'),
    path('issuer/templates/<uuid:pk>/', IssuerTemplateDetailView.as_view(), name='issuer-template-detail'),
    path('issuer/templates/<uuid:pk>/preview/', IssuerTemplatePreviewView.as_view(), name='issuer-template-preview'),
    path('issuer/bulk/validate/', IssuerBulkValidateView.as_view(), name='issuer-bulk-validate'),
    path('issuer/bulk/upload/', IssuerBulkUploadView.as_view(), name='issuer-bulk-upload'),

    # Issuer APIs: /api/v1/issuer/...
    path('issuer/credential-types/', CredentialTypeListCreateView.as_view(), name='issuer-credential-type-list-create'),
    path('issuer/credential-types/<uuid:pk>/', CredentialTypeDetailView.as_view(), name='issuer-credential-type-detail'),
    path('issuer/credential-options/', CredentialOptionListCreateView.as_view(), name='issuer-credential-option-list-create'),
    path('issuer/credential-types/<uuid:type_id>/options/', CredentialOptionListCreateView.as_view(), name='issuer-credential-options-by-type'),
    path('issuer/credential-options/<uuid:option_id>/', CredentialOptionDetailView.as_view(), name='issuer-credential-option-detail'),
    path('issuer/credentials/issue/', CredentialIssueView.as_view(), name='issuer-credential-issue'),
    path('issuer/credentials/stats/', IssuerCredentialStatsView.as_view(), name='issuer-credential-stats'),
    path('issuer/credentials/', IssuerCredentialListView.as_view(), name='issuer-credential-list'),
    path('issuer/credentials/<uuid:pk>/', IssuerCredentialDetailView.as_view(), name='issuer-credential-detail'),
    path('issuer/credentials/<uuid:pk>/revoke/', revoke_credential_view, name='issuer-credential-revoke'),
    
    # Issuer Requests APIs
    path('issuer/requests/', CredentialRequestListCreateView.as_view(), name='issuer-request-list'),
    path('issuer/requests/<uuid:pk>/', CredentialRequestDetailView.as_view(), name='issuer-request-detail'),
    path('issuer/requests/<uuid:pk>/status/', CredentialRequestUpdateView.as_view(), name='issuer-request-status-update'),
    path('issuer/requests/<uuid:pk>/approve/', approve_credential_request_view, name='issuer-request-approve'),
    path('issuer/requests/<uuid:pk>/reject/', reject_credential_request_view, name='issuer-request-reject'),

    # Holder APIs: /api/v1/holder/...
    path('holder/request-catalog/', HolderRequestCatalogView.as_view(), name='holder-request-catalog'),
    path('holder/credentials/', HolderCredentialListView.as_view(), name='holder-credential-list'),
    path('holder/credentials/<uuid:pk>/', HolderCredentialDetailView.as_view(), name='holder-credential-detail'),
    path('holder/credentials/<uuid:pk>/render/', HolderCredentialRenderView.as_view(), name='holder-credential-render'),
    path('holder/requests/', HolderCredentialRequestCreateView.as_view(), name='holder-credential-request-create'),
    path('holder/requests/history/', CredentialRequestListCreateView.as_view(), name='holder-request-history'),
    
    # Holder Sharing Management APIs
    path('holder/sharing/enable/', CredentialSharingManagementViewSet.as_view({'post': 'enable_sharing'}), name='holder-enable-sharing'),
    path('holder/sharing/disable/', CredentialSharingManagementViewSet.as_view({'post': 'disable_sharing'}), name='holder-disable-sharing'),
    path('holder/sharing/link/', CredentialSharingManagementViewSet.as_view({'get': 'get_share_link'}), name='holder-get-share-link'),
    path('holder/sharing/stats/', CredentialSharingManagementViewSet.as_view({'get': 'get_share_stats'}), name='holder-get-share-stats'),
]
