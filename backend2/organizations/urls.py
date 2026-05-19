"""
URL configuration for organizations app.
"""
from django.urls import path, re_path
from . import views
from .views import admin_org_views, registration_views, issuer_profile_views, issuer_settings_views, issuer_notification_views, verifier_views

urlpatterns = [
    # --- LANDING PAGES ---
    path('register/issuer/landing/', registration_views.IssuerLandingView.as_view(), name='issuer-landing'),
    path('register/verifier/landing/', registration_views.VerifierLandingView.as_view(), name='verifier-landing'),
    
    # --- REGISTRATION FLOW ---
    path('register/request-email-verification/', registration_views.RequestEmailVerificationView.as_view(), name='request-email-verification'),
    path('register/verify-email/', registration_views.VerifyEmailView.as_view(), name='verify-email'),
    path('register/account-creation/', registration_views.AccountCreationView.as_view(), name='account-creation'),
    path('register/organization-details/', registration_views.OrganizationDetailsView.as_view(), name='organization-details'),
    path('register/use-case/', registration_views.UseCaseDefinitionView.as_view(), name='use-case'),
    path('register/authorization/', registration_views.AuthorizationConfirmationView.as_view(), name='authorization'),
    path('register/upload-document/', registration_views.DocumentUploadView.as_view(), name='upload-document'),
    path('register/submit-application/', registration_views.ApplicationSubmissionView.as_view(), name='submit-application'),
    path('register/status/<uuid:organization_id>/', registration_views.RegistrationStatusView.as_view(), name='registration-status'),
    
    # --- PUBLIC ENDPOINTS ---
    path('register/types/', registration_views.OrganizationTypesPublicView.as_view(), name='register-types'),
    
    # --- ADMIN API (Matching Specification) ---
    path('admin/organizations/pending-list/', admin_org_views.AdminOrgPendingView.as_view(), name='admin-org-pending-list'),
    path('admin/organizations/approved-list/', admin_org_views.AdminOrgApprovedListView.as_view(), name='admin-org-approved-list'),
    path('admin/organizations/rejected-list/', admin_org_views.AdminOrgRejectedListView.as_view(), name='admin-org-rejected-list'),
    path('admin/organizations/suspended-list/', admin_org_views.AdminOrgSuspendedListView.as_view(), name='admin-org-suspended-list'),
    path('admin/organizations/all-list/', admin_org_views.AdminOrgAllListView.as_view(), name='admin-org-all-list'),
    path('admin/organizations/<uuid:pk>/reactivate/', admin_org_views.AdminOrgReactivateView.as_view(), name='admin-org-reactivate'),
    path('admin/organizations/verifier-list/', admin_org_views.AdminVerifierOrgListView.as_view(), name='admin-org-verifier-list'),
    path('admin/organizations/issuer-list/', admin_org_views.AdminIssuerOrgListView.as_view(), name='admin-org-issuer-list'),
    path('admin/organizations/<uuid:pk>/detail/', admin_org_views.AdminOrgDetailView.as_view(), name='admin-org-detail-view'),
    path('admin/organizations/<uuid:pk>/approve/', admin_org_views.AdminOrgApproveView.as_view(), name='admin-org-approve'),
    path('admin/organizations/<uuid:pk>/reject/', admin_org_views.AdminOrgRejectView.as_view(), name='admin-org-reject'),
    path('admin/organizations/<uuid:pk>/suspend/', admin_org_views.AdminOrgSuspendView.as_view(), name='admin-org-suspend'),
    path('admin/organizations/<uuid:pk>/members/', admin_org_views.AdminOrgMemberView.as_view(), name='admin-org-members'),
    path('admin/organizations/<uuid:pk>/members/<int:member_id>/', admin_org_views.AdminOrgMemberView.as_view(), name='admin-org-member-detail'),
    path('admin/organizations/<uuid:pk>/dids/', admin_org_views.AdminOrgDIDListView.as_view(), name='admin-org-dids'),
    path('admin/organizations/<uuid:pk>/trust-registry/', admin_org_views.AdminOrgTrustRegistryView.as_view(), name='admin-org-trust-registry'),
    
    # Organization Type endpoints
    path('types/', views.OrganizationTypeListCreateView.as_view(), name='organization-type-list-create'),
    path('types/<uuid:pk>/', views.OrganizationTypeDetailView.as_view(), name='organization-type-detail'),
    
    # Organization endpoints
    path('', views.OrganizationListCreateView.as_view(), name='organization-list-create'),
    path('<uuid:pk>/', views.OrganizationDetailView.as_view(), name='organization-detail'),
    path('<uuid:pk>/stats/', views.OrganizationStatsView.as_view(), name='organization-stats'),
    
    # --- ISSUER PROFILE ENDPOINTS (Phase 2A) ---
    path('issuer/profile/', issuer_profile_views.IssuerProfileViewSet.as_view({
        'get': 'list',
        'patch': 'partial_update',
    }), name='issuer-profile'),
    
    path('issuer/signatories/', issuer_profile_views.SignatoryViewSet.as_view({
        'post': 'create',
        'get': 'list',
    }), name='signatory-list'),
    
    path('issuer/signatories/<uuid:pk>/', issuer_profile_views.SignatoryViewSet.as_view({
        'patch': 'partial_update',
        'delete': 'destroy',
    }), name='signatory-detail'),
    
    path('issuer/signatories/<uuid:pk>/set-primary/', issuer_profile_views.SignatoryViewSet.as_view({
        'post': 'set_primary',
    }), name='signatory-set-primary'),
    
    # --- ISSUER SETTINGS ENDPOINTS (Phase 2 - Settings & Notifications) ---
    path('issuer/settings/', issuer_settings_views.IssuerSettingsViewSet.as_view({
        'get': 'list',
    }), name='issuer-settings'),
    
    path('issuer/settings/branding/', issuer_settings_views.IssuerSettingsViewSet.as_view({
        'patch': 'branding',
    }), name='issuer-settings-branding'),
    
    path('issuer/settings/contact/', issuer_settings_views.IssuerSettingsViewSet.as_view({
        'patch': 'contact',
    }), name='issuer-settings-contact'),
    
    path('issuer/settings/notifications/', issuer_settings_views.IssuerSettingsViewSet.as_view({
        'get': 'notifications',
        'patch': 'update_notifications',
    }), name='issuer-settings-notifications'),
    
    path('issuer/settings/security/', issuer_settings_views.IssuerSettingsViewSet.as_view({
        'get': 'security',
        'patch': 'update_security',
    }), name='issuer-settings-security'),
    
    path('issuer/settings/api-credentials/', issuer_settings_views.IssuerSettingsViewSet.as_view({
        'get': 'api_credentials',
    }), name='issuer-api-credentials'),
    
    path('issuer/settings/api-credentials/regenerate/', issuer_settings_views.IssuerSettingsViewSet.as_view({
        'post': 'regenerate_api_credentials',
    }), name='issuer-api-credentials-regenerate'),
    
    path('issuer/settings/audit-log/', issuer_settings_views.IssuerSettingsViewSet.as_view({
        'get': 'audit_log',
    }), name='issuer-audit-log'),
    
    # --- ISSUER NOTIFICATION ENDPOINTS ---
    path('issuer/notifications/', issuer_notification_views.IssuerNotificationViewSet.as_view({
        'get': 'list',
    }), name='issuer-notifications-list'),
    
    path('issuer/notifications/unread-count/', issuer_notification_views.IssuerNotificationViewSet.as_view({
        'get': 'unread_count',
    }), name='issuer-notifications-unread-count'),
    
    path('issuer/notifications/<uuid:pk>/mark-read/', issuer_notification_views.IssuerNotificationViewSet.as_view({
        'post': 'mark_read',
    }), name='issuer-notifications-mark-read'),
    
    path('issuer/notifications/mark-all-read/', issuer_notification_views.IssuerNotificationViewSet.as_view({
        'post': 'mark_all_read',
    }), name='issuer-notifications-mark-all-read'),
    
    path('issuer/notifications/<uuid:pk>/', issuer_notification_views.IssuerNotificationViewSet.as_view({
        'delete': 'destroy',
    }), name='issuer-notifications-delete'),
    
    # --- VERIFIER PROFILE ENDPOINTS ---
    path('verifier/profile/', verifier_views.VerifierProfileViewSet.as_view({
        'get': 'list',
        'patch': 'partial_update',
    }), name='verifier-profile'),
    
    path('verifier/api-keys/', verifier_views.VerifierProfileViewSet.as_view({
        'post': 'create_api_key',
        'get': 'list_api_keys',
    }), name='verifier-api-keys'),
    
    path('verifier/api-keys/<uuid:key_id>/', verifier_views.VerifierProfileViewSet.as_view({
        'delete': 'revoke_api_key',
    }), name='verifier-api-key-revoke'),
]
