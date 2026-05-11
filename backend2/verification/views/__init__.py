"""
verification/views/__init__.py

Re-exports every view class so that verification/urls.py can import from
a single location.
"""
from .presentation_views import PresentationListCreateView, PresentationDetailView
from .holder_initiated_views import (
    HolderPresentationGenerateView,
    VerifierPresentationScanView,
    HolderVerificationHistoryView,
    VerifierVerifiedHoldersView,
    VerifierVerifiedHolderDetailView,
)
from .verification_request_views import (
    VerificationRequestListCreateView,
    VerificationRequestDetailView,
)  # Old references
from .request_views import (
    VerificationRequestListCreateView as NewRequestListCreateView,
    VerificationRequestDetailView as NewRequestDetailView,
)  # Update as needed or use request_views.py
from .verification_result_views import (
    VerificationCreateView,
    VerificationListView,
    VerificationDetailView,
    VerificationResultSummaryView,
    VerifiedPresentationView,
)
from .analytics_views import VerificationAnalyticsSummaryView, VerificationAnalyticsTrendsView
from .bulk_views import BulkVerificationView, BulkVerificationJobView, BulkVerificationResultsView
from .qr_views import VerificationRequestQRView, VerificationRequestQRDownloadView
from .api_key_views import (
    ApiKeyListCreateView,
    ApiKeyDetailView,
    ApiKeyUsageView,
    ApiKeyRegenerateView,
)
from .credential_verification_views import CredentialVerificationViewSet
from .verifier_views import (
    VerifierProfileViewSet,
    VerificationHistoryViewSet,
    PublicVerificationViewSet,
)

__all__ = [
    "PresentationListCreateView",
    "PresentationDetailView",
    "VerificationRequestListCreateView",
    "VerificationRequestDetailView",
    "VerificationCreateView",
    "VerificationListView",
    "VerificationDetailView",
    "VerificationResultSummaryView",
    "VerifiedPresentationView",
    "VerificationAnalyticsSummaryView",
    "VerificationAnalyticsTrendsView",
    "BulkVerificationView",
    "BulkVerificationJobView",
    "BulkVerificationResultsView",
    "VerificationRequestQRView",
    "VerificationRequestQRDownloadView",
    "HolderPresentationGenerateView",
    "VerifierPresentationScanView",
    "HolderVerificationHistoryView",
    "VerifierVerifiedHoldersView",
    "VerifierVerifiedHolderDetailView",
    "ApiKeyListCreateView",
    "ApiKeyDetailView",
    "ApiKeyUsageView",
    "ApiKeyRegenerateView",
    "CredentialVerificationViewSet",
    "VerifierProfileViewSet",
    "VerificationHistoryViewSet",
    "PublicVerificationViewSet",
]
