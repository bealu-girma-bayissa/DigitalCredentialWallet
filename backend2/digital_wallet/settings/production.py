from django.core.exceptions import ImproperlyConfigured

from .base import ALLOWED_HOSTS, DEBUG, DEFAULT_SECRET_KEY, SECRET_KEY
from .api import CORS_ALLOW_ALL_ORIGINS, CORS_ALLOWED_ORIGINS


DEBUG = False
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_BROWSER_XSS_FILTER = True
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')

if SECRET_KEY == DEFAULT_SECRET_KEY:
    raise ImproperlyConfigured('Production settings require SECRET_KEY to be set.')

if not ALLOWED_HOSTS or '*' in ALLOWED_HOSTS:
    raise ImproperlyConfigured('Production settings require explicit ALLOWED_HOSTS.')

if CORS_ALLOW_ALL_ORIGINS:
    raise ImproperlyConfigured('Production settings cannot enable CORS_ALLOW_ALL_ORIGINS.')

if not CORS_ALLOWED_ORIGINS:
    raise ImproperlyConfigured('Production settings require explicit CORS_ALLOWED_ORIGINS.')
