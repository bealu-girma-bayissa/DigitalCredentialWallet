"""
URL configuration for verification app.

Route map (prefix: /api/verification/):
    Verifier Registration & Profile (Role 4A):
        POST   verifier/register/           — register as verifier
        GET    verifier/profile/            — get verifier profile
        PATCH  verifier/profile/update/     — update verifier profile
        GET    verifier/dashboard/          — get verifier dashboard
    
    Verification History (Role 4A):
        GET    verifier/history/list/       — list verification history
        GET    verifier/history/detail/     — get verification detail
        GET    verifier/history/search/     — search verification history
        GET    verifier/history/statistics/ — get verification statistics
    
    Public Verification (Role 4B):
        POST   public/verify/               — verify credential (public)
        GET    public/verify-by-token/      — verify by token (public)
    
    Credential Verification:
        POST   credentials/verify/          — verify credential by token
        GET    credentials/verify-by-id/    — verify credential by ID
        GET    credentials/status/          — get credential verification status
        GET    credentials/history/         — get credential verification history
        GET    credentials/statistics/      — get credential verification statistics
    
    Verification Requests (Verifier creates before showing QR):
        GET/POST  requests/           — list / create verification requests
        GET       requests/<pk>/      — detail (readable by holders via QR)

    Presentations (Holder shares credentials):
        GET/POST  presentations/      — list / create presentations
        GET       presentations/<pk>/ — retrieve one presentation

    Verification (Verifier checks a presentation):
        POST      (root)              — trigger verification of a presentation
        GET       results/            — list results for the verifier's orgs
        GET       results/<pk>/       — full result detail
        GET       results/<pk>/summary/ — required-claims-only business summary
"""
from django.urls import path
from rest_framework.routers import DefaultRouter
from verification.views import (
    # Verification Requests
    VerificationRequestListCreateView,
    VerificationRequestDetailView,
    # Presentations
    PresentationListCreateView,
    PresentationDetailView,
    PresentationVerificationResultView,
    # Verification Results
    VerificationCreateView,
    VerificationListView,
    VerificationDetailView,
    VerificationResultSummaryView,
    VerifiedPresentationView,
    # Analytics
    VerificationAnalyticsSummaryView,
    VerificationAnalyticsTrendsView,
    # Bulk
    BulkVerificationView,
    BulkVerificationJobView,
    BulkVerificationResultsView,
    # QR
    VerificationRequestQRView,
    VerificationRequestQRDownloadView,
    # Holder-Initiated
    HolderPresentationGenerateView,
    VerifierPresentationScanView,
    HolderVerificationHistoryView,
    VerifierVerifiedHoldersView,
    VerifierVerifiedHolderDetailView,
    # API Keys
    ApiKeyListCreateView,
    ApiKeyDetailView,
    ApiKeyUsageView,
    ApiKeyRegenerateView,
    # Credential Verification
    CredentialVerificationViewSet,
    # Verifier Views
    VerifierProfileViewSet,
    VerificationHistoryViewSet,
    PublicVerificationViewSet,
)

# Create router for viewsets
router = DefaultRouter()
router.register(r'credentials', CredentialVerificationViewSet, basename='credential-verification')
router.register(r'verifier/profile', VerifierProfileViewSet, basename='verifier-profile')
router.register(r'verifier/history', VerificationHistoryViewSet, basename='verification-history')
router.register(r'public', PublicVerificationViewSet, basename='public-verification')

urlpatterns = [
    # ── Verifier Registration & Profile (Role 4A - Registered Verifier) ──
    path('verifier/register/', VerifierProfileViewSet.as_view({'post': 'register'}), name='verifier-register'),
    path('verifier/profile/', VerifierProfileViewSet.as_view({'get': 'profile'}), name='verifier-profile'),
    path('verifier/profile/update/', VerifierProfileViewSet.as_view({'patch': 'update_profile'}), name='verifier-profile-update'),
    path('verifier/dashboard/', VerifierProfileViewSet.as_view({'get': 'dashboard'}), name='verifier-dashboard'),
    
    # ── Verification History (Role 4A - Registered Verifier) ──────────────
    path('verifier/history/list/', VerificationHistoryViewSet.as_view({'get': 'list_history'}), name='verification-history-list'),
    path('verifier/history/detail/', VerificationHistoryViewSet.as_view({'get': 'detail'}), name='verification-history-detail'),
    path('verifier/history/search/', VerificationHistoryViewSet.as_view({'get': 'search'}), name='verification-history-search'),
    path('verifier/history/statistics/', VerificationHistoryViewSet.as_view({'get': 'statistics'}), name='verification-history-statistics'),
    
    # ── Public Verification (Role 4B - Guest Verifier) ────────────────────
    path('public/verify/', PublicVerificationViewSet.as_view({'post': 'verify_public'}), name='public-verify'),
    path('public/verify-by-token/', PublicVerificationViewSet.as_view({'get': 'verify_by_token'}), name='public-verify-by-token'),
    
    # ── Holder-Initiated Verification ──────────────────────────────────
    path('holder/generate/', HolderPresentationGenerateView.as_view(), name='holder-presentation-generate'),
    path('verifier/scan/', VerifierPresentationScanView.as_view(), name='verifier-presentation-scan'),
    path('holder/history/', HolderVerificationHistoryView.as_view(), name='holder-verification-history'),
    path('verifier/verified-holders/', VerifierVerifiedHoldersView.as_view(), name='verifier-verified-holders'),
    path('verifier/verified-holders/<uuid:pk>/', VerifierVerifiedHolderDetailView.as_view(), name='verifier-verified-holder-detail'),

    # ── Verification Requests ──────────────────────────────────────────
    path('requests/', VerificationRequestListCreateView.as_view(), name='verification-request-list-create'),
    path('requests/<uuid:pk>/', VerificationRequestDetailView.as_view(), name='verification-request-detail'),

    # ── Presentations ──────────────────────────────────────────────────
    path('presentations/', PresentationListCreateView.as_view(), name='presentation-list-create'),
    path('presentations/<uuid:pk>/', PresentationDetailView.as_view(), name='presentation-detail'),
    path('presentations/<uuid:pk>/verification-result/', PresentationVerificationResultView.as_view(), name='presentation-verification-result'),

    # ── Verification Results ───────────────────────────────────────────
    path('', VerificationCreateView.as_view(), name='verification-create'),
    path('results/', VerificationListView.as_view(), name='verification-list'),
    path('results/<uuid:pk>/', VerificationDetailView.as_view(), name='verification-detail'),
    path('results/<uuid:pk>/summary/', VerificationResultSummaryView.as_view(), name='verification-summary'),
    path('verify/<uuid:presentation_id>/', VerifiedPresentationView.as_view(), name='verify-presentation'),

    # ── Analytics ─────────────────────────────────────────────────────
    path('analytics/summary/', VerificationAnalyticsSummaryView.as_view(), name='verification-analytics-summary'),
    path('analytics/trends/', VerificationAnalyticsTrendsView.as_view(), name='verification-analytics-trends'),

    # ── Bulk Verification ──────────────────────────────────────────────
    path('bulk/', BulkVerificationView.as_view(), name='bulk-verification'),
    path('bulk/<str:job_id>/', BulkVerificationJobView.as_view(), name='bulk-verification-job'),
    path('bulk/<str:job_id>/results/', BulkVerificationResultsView.as_view(), name='bulk-verification-results'),

    # ── QR Code Generation ─────────────────────────────────────────────
    path('requests/<uuid:pk>/qr/', VerificationRequestQRView.as_view(), name='verification-request-qr'),
    path('requests/<uuid:pk>/qr/download/', VerificationRequestQRDownloadView.as_view(), name='verification-request-qr-download'),
    
    # ── API Key Management ─────────────────────────────────────────────
    path('verifier/api-keys/', ApiKeyListCreateView.as_view(), name='api-key-list-create'),
    path('verifier/api-keys/<uuid:pk>/', ApiKeyDetailView.as_view(), name='api-key-detail'),
    path('verifier/api-keys/<uuid:pk>/usage/', ApiKeyUsageView.as_view(), name='api-key-usage'),
    path('verifier/api-keys/<uuid:pk>/regenerate/', ApiKeyRegenerateView.as_view(), name='api-key-regenerate'),
] + router.urls
