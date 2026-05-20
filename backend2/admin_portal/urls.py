"""
Admin Portal URLs
"""

from django.urls import path
from rest_framework.routers import DefaultRouter
from . import views
from . import settings_views
from . import reports_views
from . import notification_views

router = DefaultRouter()
router.register(r'notifications', views.AdminNotificationViewSet, basename='admin-notification')
router.register(r'audit-logs', views.AdminAuditLogViewSet, basename='admin-audit-log')
router.register(r'user-notifications', notification_views.UserNotificationViewSet, basename='user-notification')
router.register(r'notification-recipients', notification_views.NotificationRecipientViewSet, basename='notification-recipient')
router.register(r'organization-types', views.AdminOrganizationTypeViewSet, basename='admin-organization-type')

urlpatterns = [
    # Dashboard
    path('dashboard/', views.AdminDashboardView.as_view(), name='admin-dashboard'),
    
    # Issuer Management
    path('issuers/', views.AdminIssuerListView.as_view(), name='admin-issuer-list'),
    path('issuers/<uuid:pk>/', views.AdminIssuerDetailView.as_view(), name='admin-issuer-detail'),
    path('issuers/<uuid:pk>/approve/', views.AdminIssuerApproveView.as_view(), name='admin-issuer-approve'),
    path('issuers/<uuid:pk>/revoke/', views.AdminIssuerRevokeView.as_view(), name='admin-issuer-revoke'),
    
    # Credential Management
    path('credentials/', views.AdminCredentialListView.as_view(), name='admin-credential-list'),
    path('credentials/stats/', views.AdminCredentialStatsView.as_view(), name='admin-credential-stats'),
    
    # Verification Logs
    path('verifications/', views.AdminVerificationLogListView.as_view(), name='admin-verification-list'),
    path('verifications/stats/', views.AdminVerificationStatsView.as_view(), name='admin-verification-stats'),
    
    # User Management
    path('users/', views.AdminUserListView.as_view(), name='admin-user-list'),
    path('users/<uuid:pk>/suspend/', views.AdminUserSuspendView.as_view(), name='admin-user-suspend'),
    path('users/<uuid:pk>/reactivate/', views.AdminUserReactivateView.as_view(), name='admin-user-reactivate'),
    path('users/stats/', views.AdminUserStatsView.as_view(), name='admin-user-stats'),
    
    # Platform Statistics
    path('platform-stats/', views.AdminPlatformStatsView.as_view(), name='admin-platform-stats'),
    
    # Settings
    path('profile/', settings_views.AdminProfileView.as_view(), name='admin-profile'),
    path('password/change/', settings_views.AdminPasswordChangeView.as_view(), name='admin-password-change'),
    path('notifications/preferences/', settings_views.AdminNotificationPreferencesView.as_view(), name='admin-notification-preferences'),
    path('security/settings/', settings_views.AdminSecuritySettingsView.as_view(), name='admin-security-settings'),
    path('security/sessions/', settings_views.AdminActiveSessionsView.as_view(), name='admin-active-sessions'),
    path('2fa/enable/', settings_views.AdminTwoFactorEnableView.as_view(), name='admin-2fa-enable'),
    path('2fa/verify/', settings_views.AdminTwoFactorVerifyView.as_view(), name='admin-2fa-verify'),
    path('2fa/disable/', settings_views.AdminTwoFactorDisableView.as_view(), name='admin-2fa-disable'),
    
    # Reports
    path('reports/overview/', reports_views.AdminOverviewReportView.as_view(), name='admin-report-overview'),
    path('reports/issuers/', reports_views.AdminIssuerMetricsView.as_view(), name='admin-report-issuers'),
    path('reports/credentials/', reports_views.AdminCredentialMetricsView.as_view(), name='admin-report-credentials'),
    path('reports/verifications/', reports_views.AdminVerificationMetricsView.as_view(), name='admin-report-verifications'),
    path('reports/users/', reports_views.AdminUserMetricsView.as_view(), name='admin-report-users'),
    path('reports/<str:report_type>/export/', reports_views.AdminReportExportView.as_view(), name='admin-report-export'),
] + router.urls
