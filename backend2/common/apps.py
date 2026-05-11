"""
Django app configuration for common cryptography and key management services.
"""

from django.apps import AppConfig


class CommonConfig(AppConfig):
    """Configuration for the common app."""
    
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'common'
    verbose_name = 'Common Services'
