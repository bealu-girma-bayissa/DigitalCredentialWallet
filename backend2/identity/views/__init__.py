"""Identity views package.

Exposes views from sub-modules.
"""

from .auth import (
    login_view,
    logout_view,
    register_holder_legacy_view,
    register_base_user_view,
    UserDetailView,
    forgot_password_view,
    reset_password_view,
    change_password_view,
    register_mobile_holder_view,
    did_auth_challenge_view,
    did_auth_verify_view
)

from .holder_views import (
    request_otp_view,
    register_holder_view,
    register_web_holder_view,
    sync_data_view,
    device_auth_view,
    check_registration_status_view,
    get_holder_profile_view
)

from . import registration_views

from .admin_views import (
    UserAdminListView,
    UserAdminDetailView,
    activate_holder_view,
    deactivate_holder_view,
    search_holder_by_national_id_view
)

from .nid_integration import (
    nid_initiate_view,
    nid_verify_otp_view,
    nid_get_profile_view
)

from .wallets import (
    WalletListView,
    WalletDetailView,
    WalletCreateView
)

from .dids import (
    DIDListView
)

from .roles import (
    RoleListView
)

from .device_views import (
    DeviceListView,
    DeviceDetailView,
    LogoutAllDevicesView
)
