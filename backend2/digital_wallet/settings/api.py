from datetime import timedelta
from .base import SECRET_KEY, os, ENVIRONMENT


def _get_list(name: str) -> list[str]:
    raw = os.getenv(name, '')
    return [item.strip() for item in raw.split(',') if item.strip()]

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': ('rest_framework_simplejwt.authentication.JWTAuthentication',),
    'DEFAULT_PERMISSION_CLASSES': ('rest_framework.permissions.IsAuthenticated',),
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 20,
    'DEFAULT_SCHEMA_CLASS': 'drf_spectacular.openapi.AutoSchema',
}

SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=int(os.getenv('JWT_ACCESS_TOKEN_LIFETIME_MINUTES', '60'))),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=int(os.getenv('JWT_REFRESH_TOKEN_LIFETIME_DAYS', '7'))),
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
    'UPDATE_LAST_LOGIN': True,
    'SIGNING_KEY': SECRET_KEY,
    'AUTH_HEADER_TYPES': ('Bearer',),
    'TOKEN_REFRESH_SERIALIZER': 'identity.serializers.jwt_serializers.SafeTokenRefreshSerializer',
}

SPECTACULAR_SETTINGS = {
    'TITLE': 'Digital Wallet API',
    'DESCRIPTION': 'Django REST Framework backend for a national digital wallet system',
    'VERSION': '2.0.0',
    'SERVE_INCLUDE_SCHEMA': False,
    'COMPONENT_SPLIT_REQUEST': True,
}

CORS_ALLOW_ALL_ORIGINS = (ENVIRONMENT != 'production') or (os.getenv('CORS_ALLOW_ALL_ORIGINS', 'False').lower() == 'true')
CORS_ALLOW_CREDENTIALS = True
_raw_origins = _get_list('CORS_ALLOWED_ORIGINS')
_valid_origins = [o for o in _raw_origins if o and ('://' in o)]
CORS_ALLOWED_ORIGINS = _valid_origins or [
    'http://localhost:3000',
    'http://localhost:5173',
    'http://localhost:8081',
    'http://10.0.2.2:8081',
    'http://192.168.137.101:8000',
    'http://192.168.137.101:5173',
    'http://192.168.137.101:8081',
    'http://192.168.137.101:3000',
    'http://10.28.98.158:5173'
    
]
CSRF_TRUSTED_ORIGINS = _get_list('CSRF_TRUSTED_ORIGINS')

NID_SERVICE_URL = os.getenv('NID_SERVICE_URL', 'http://localhost:8001/nid')

# --- Email Configuration ---
EMAIL_BACKEND = os.getenv('EMAIL_BACKEND', 'django.core.mail.backends.console.EmailBackend')
EMAIL_HOST = os.getenv('EMAIL_HOST', '')
EMAIL_PORT = int(os.getenv('EMAIL_PORT', '587'))
EMAIL_USE_TLS = os.getenv('EMAIL_USE_TLS', 'True').lower() in ('true', '1', 'yes')
EMAIL_HOST_USER = os.getenv('EMAIL_HOST_USER', '')
EMAIL_HOST_PASSWORD = os.getenv('EMAIL_HOST_PASSWORD', '')
DEFAULT_FROM_EMAIL = os.getenv('DEFAULT_FROM_EMAIL', 'noreply@digitalwallet.gov')

# --- CAPTCHA Configuration ---
RECAPTCHA_SITE_KEY = os.getenv('RECAPTCHA_SITE_KEY', '')
RECAPTCHA_SECRET_KEY = os.getenv('RECAPTCHA_SECRET_KEY', '')

# --- Encryption ---
# Optional: explicit encryption key for private key storage.
# If not set, a key is derived from SECRET_KEY via HKDF.
ENCRYPTION_KEY = os.getenv('ENCRYPTION_KEY', '')

# --- Public sharing ---
# Lifetime for credential share tokens to limit link replay windows.
CREDENTIAL_SHARE_TOKEN_TTL_MINUTES = int(os.getenv('CREDENTIAL_SHARE_TOKEN_TTL_MINUTES', '60'))
