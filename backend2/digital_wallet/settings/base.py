import os
from pathlib import Path
# pyrefly: ignore [missing-import]
from dotenv import load_dotenv
from django.core.exceptions import ImproperlyConfigured

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent.parent.parent
DEFAULT_SECRET_KEY = 'django-insecure-default-key-change-in-production'
ENVIRONMENT = os.getenv('DJANGO_ENV', 'development').lower()


def _get_bool(name: str, default: bool) -> bool:
    value = os.getenv(name)
    if value is None:
        return default
    return value.strip().lower() in {'1', 'true', 'yes', 'on'}


def _get_list(name: str, default: list[str]) -> list[str]:
    raw = os.getenv(name)
    if raw is None:
        return default
    return [item.strip() for item in raw.split(',') if item.strip()]


def _validate_runtime_settings() -> None:
    if ENVIRONMENT != 'production':
        return

    if SECRET_KEY == DEFAULT_SECRET_KEY:
        raise ImproperlyConfigured('Production requires SECRET_KEY to be set explicitly.')

    if DEBUG:
        raise ImproperlyConfigured('Production requires DEBUG=False.')

    if not ALLOWED_HOSTS or '*' in ALLOWED_HOSTS:
        raise ImproperlyConfigured('Production requires explicit ALLOWED_HOSTS.')

SECRET_KEY = os.getenv('SECRET_KEY', DEFAULT_SECRET_KEY)
DEBUG = _get_bool('DEBUG', ENVIRONMENT != 'production')
ALLOWED_HOSTS = _get_list('ALLOWED_HOSTS', ['*'] if ENVIRONMENT != 'production' else ['localhost', '127.0.0.1', '[::1]'])

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    
    'rest_framework',
    'rest_framework_simplejwt',
    'drf_spectacular',
    'corsheaders',
    
    'identity',
    'organizations',
    'common',
    'dids',
    'credentials',
    'verification',
    'audit',
    'trust_registry',
    'admin_portal',
]

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'corsheaders.middleware.CorsMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'digital_wallet.urls'
WSGI_APPLICATION = 'digital_wallet.wsgi.application'
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'
AUTH_USER_MODEL = 'identity.User'

# When True, issuance requires valid IssuerAccreditation (and type auth if configured).
TRUST_REGISTRY_ENFORCE_ISSUANCE = _get_bool('TRUST_REGISTRY_ENFORCE_ISSUANCE', True)

# Public base URL for W3C status list credentials embedded in issued VCs.
API_PUBLIC_BASE_URL = os.getenv('API_PUBLIC_BASE_URL', 'http://localhost:8000/api').rstrip('/')

_validate_runtime_settings()
