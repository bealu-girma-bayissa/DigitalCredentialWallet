"""
URL configuration for digital_wallet project.
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularSwaggerView,
    SpectacularRedocView
)
from rest_framework_simplejwt.views import TokenRefreshView
from credentials.views import OIDCDiscoveryView

urlpatterns = [
    # Admin
    path('admin/', admin.site.urls),
    
    # JWT Token endpoints
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    
    # API endpoints (registry DIDs before identity so /api/dids/ lists the DID registry)
    path('api/dids/', include('dids.urls')),
    path('api/', include('identity.urls')),
    path('api/organizations/', include('organizations.urls')),
    path('api/', include('credentials.urls')),
    path('api/verification/', include('verification.urls')),
    path('api/trust-registry/', include('trust_registry.urls')),
    path('api/audit-logs/', include('audit.urls')),
    path('api/admin/', include('admin_portal.urls')),
    
    # API Documentation
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('api/redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),

    # OIDC Discovery
    path('.well-known/openid-configuration', OIDCDiscoveryView.as_view(), name='openid-configuration'),
]

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
