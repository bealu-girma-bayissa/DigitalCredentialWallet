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
    TemplateViewSet,
    TemplateFieldViewSet,
    TemplateIssuanceViewSet,
    IssuanceStatsViewSet,
    HolderCredentialViewSet,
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

    # Template Management APIs (Issuer)
    path('issuer/templates/', TemplateViewSet.as_view({'get': 'list', 'post': 'create'}), name='issuer-template-list-create'),
    path('issuer/templates/<uuid:pk>/', TemplateViewSet.as_view({'get': 'retrieve', 'patch': 'partial_update', 'delete': 'destroy'}), name='issuer-template-detail'),
    path('issuer/templates/<uuid:pk>/preview/', TemplateViewSet.as_view({'post': 'preview'}), name='issuer-template-preview'),
    path('issuer/templates/<uuid:template_id>/fields/', TemplateFieldViewSet.as_view({'get': 'list', 'post': 'create'}), name='issuer-template-fields-list-create'),
    path('issuer/templates/<uuid:template_id>/fields/<uuid:pk>/', TemplateFieldViewSet.as_view({'patch': 'partial_update', 'delete': 'destroy'}), name='issuer-template-field-detail'),

    # Issuer Template Management APIs (Legacy - for compatibility)
    path('issuer/templates-legacy/', IssuerTemplateListCreateView.as_view(), name='issuer-template-list-create-legacy'),
    path('issuer/templates-legacy/<uuid:pk>/', IssuerTemplateDetailView.as_view(), name='issuer-template-detail-legacy'),
    path('issuer/templates-legacy/<uuid:pk>/preview/', IssuerTemplatePreviewView.as_view(), name='issuer-template-preview-legacy'),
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
    
    # Template-based Issuance APIs
    path('issuer/templates/<uuid:template_id>/issue/', TemplateIssuanceViewSet.as_view({'post': 'issue_single'}), name='issuer-template-issue-single'),
    path('issuer/templates/<uuid:template_id>/bulk-validate/', TemplateIssuanceViewSet.as_view({'post': 'bulk_validate'}), name='issuer-template-bulk-validate'),
    path('issuer/templates/<uuid:template_id>/bulk-issue/', TemplateIssuanceViewSet.as_view({'post': 'bulk_issue'}), name='issuer-template-bulk-issue'),
    path('issuer/issuance/credentials/', TemplateIssuanceViewSet.as_view({'get': 'list_issued'}), name='issuer-issuance-list'),
    path('issuer/issuance/credentials/<uuid:credential_id>/', TemplateIssuanceViewSet.as_view({'get': 'get_credential'}), name='issuer-issuance-detail'),
    path('issuer/issuance/credentials/<uuid:credential_id>/revoke/', TemplateIssuanceViewSet.as_view({'post': 'revoke'}), name='issuer-issuance-revoke'),
    path('issuer/issuance/credentials/<uuid:credential_id>/expire/', TemplateIssuanceViewSet.as_view({'post': 'expire'}), name='issuer-issuance-expire'),
    path('issuer/issuance/credentials/<uuid:credential_id>/set-expiry/', TemplateIssuanceViewSet.as_view({'post': 'set_expiry'}), name='issuer-issuance-set-expiry'),
    
    # Issuance Statistics APIs
    path('issuer/stats/organization/', IssuanceStatsViewSet.as_view({'get': 'organization'}), name='issuer-stats-organization'),
    path('issuer/stats/templates/<uuid:template_id>/', IssuanceStatsViewSet.as_view({'get': 'template_stats'}), name='issuer-stats-template'),
    path('issuer/stats/bulk-jobs/', IssuanceStatsViewSet.as_view({'get': 'bulk_jobs'}), name='issuer-stats-bulk-jobs'),
    path('issuer/stats/holders/', IssuanceStatsViewSet.as_view({'get': 'holders'}), name='issuer-stats-holders'),
    path('issuer/stats/revocations/', IssuanceStatsViewSet.as_view({'get': 'revocations'}), name='issuer-stats-revocations'),
    path('issuer/stats/performance/', IssuanceStatsViewSet.as_view({'get': 'performance'}), name='issuer-stats-performance'),
    
    # Holder Credential Management APIs (Mobile & Web)
    path('holder/my-credentials/', HolderCredentialViewSet.as_view({'get': 'list'}), name='holder-my-credentials-list'),
    path('holder/my-credentials/<uuid:pk>/', HolderCredentialViewSet.as_view({'get': 'retrieve'}), name='holder-my-credentials-detail'),
    path('holder/my-credentials/<uuid:pk>/download/', HolderCredentialViewSet.as_view({'get': 'download'}), name='holder-my-credentials-download'),
    path('holder/my-credentials/<uuid:pk>/verification-activity/', HolderCredentialViewSet.as_view({'get': 'verification_activity'}), name='holder-my-credentials-verification-activity'),
    path('holder/my-credentials/stats/', HolderCredentialViewSet.as_view({'get': 'stats'}), name='holder-my-credentials-stats'),
    path('holder/my-credentials/verification-summary/', HolderCredentialViewSet.as_view({'get': 'verification_summary'}), name='holder-my-credentials-verification-summary'),
]
