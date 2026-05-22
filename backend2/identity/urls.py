from django.urls import path
from . import views

urlpatterns = [
    # --- AUTH & REGISTRATION ---
    path('auth/login/', views.login_view, name='login'),
    path('auth/logout/', views.logout_view, name='logout'),
    path('auth/forgot-password/', views.forgot_password_view, name='forgot-password'),
    path('auth/reset-password/', views.reset_password_view, name='reset-password'),
    path('auth/change-password/', views.change_password_view, name='change-password'),
    
    # --- HOLDER REGISTRATION (National ID + OTP - NO Email/Password) ---
    path('auth/holder/request-otp/', views.request_otp_view, name='holder-request-otp'),
    path('auth/holder/register/', views.register_holder_view, name='holder-register'),
    path('auth/holder/web/register/', views.register_web_holder_view, name='holder-web-register'),
    path('auth/holder/check-status/', views.check_registration_status_view, name='holder-check-status'),
    path('auth/holder/profile/', views.get_holder_profile_view, name='holder-profile'),
    
    # --- LEGACY (Keep for backward compatibility) ---
    path('auth/register-holder/', views.register_holder_legacy_view, name='register-holder-legacy'),
    path('auth/register-user/', views.register_base_user_view, name='register-user'),
    
    path('users/profile/', views.UserDetailView.as_view(), name='user-profile'),

    # --- MOBILE SYNC & DEVICE AUTH ---
    path('sync/', views.sync_data_view, name='sync-data'),
    path('auth/device/', views.device_auth_view, name='device-auth'),
    path('auth/device/list/', views.DeviceListView.as_view(), name='device-list'),
    path('auth/device/<uuid:pk>/', views.DeviceDetailView.as_view(), name='device-detail'),
    path('auth/device/logout-all/', views.LogoutAllDevicesView.as_view(), name='device-logout-all'),
    
    # --- MOBILE HOLDER AUTH (DID-based - Alternative) ---
    path('auth/mobile/register/', views.register_mobile_holder_view, name='mobile-register-holder'),
    path('auth/mobile/challenge/', views.did_auth_challenge_view, name='did-auth-challenge'),
    path('auth/mobile/verify/', views.did_auth_verify_view, name='did-auth-verify'),

    # --- WALLETS & DIDs ---
    path('wallets/', views.WalletListView.as_view(), name='wallet-list'),
    path('wallets/create/', views.WalletCreateView.as_view(), name='wallet-create'),
    path('wallets/<uuid:pk>/', views.WalletDetailView.as_view(), name='wallet-detail'),
    path('wallet/dids/', views.DIDListView.as_view(), name='wallet-did-list'),
    # Deprecated alias — registry DIDs live at /api/dids/
    path('dids/', views.DIDListView.as_view(), name='did-list'),

    # --- REGISTRATION STEPS ---
    path('registration/status/', views.registration_views.RegistrationStatusView.as_view(), name='registration-status'),
    path('registration/reset/', views.registration_views.RegistrationResetView.as_view(), name='registration-reset'),

    # --- ADMIN MANAGEMENT ---
    path('users/manage/', views.UserAdminListView.as_view(), name='user-admin-list'),
    path('users/manage/<uuid:pk>/', views.UserAdminDetailView.as_view(), name='user-admin-detail'),
    path('admin/holders/search/', views.search_holder_by_national_id_view, name='admin-search-holder'),
    path('admin/holders/<uuid:user_id>/activate/', views.activate_holder_view, name='admin-activate-holder'),
    path('admin/holders/<uuid:user_id>/deactivate/', views.deactivate_holder_view, name='admin-deactivate-holder'),
    
    # --- HOLDER PROFILE ---
    path('holder/profile/', views.get_holder_profile_view, name='holder-profile'),

    # --- NATIONAL ID INTEGRATION ---
    path('nid/initiate/', views.nid_initiate_view, name='nid-initiate'),
    path('nid/verify/', views.nid_verify_otp_view, name='nid-verify'),
    path('nid/get-profile/', views.nid_get_profile_view, name='nid-get-profile'),
    
    # --- ROLES ---
    path('roles/', views.RoleListView.as_view(), name='role-list'),
]
