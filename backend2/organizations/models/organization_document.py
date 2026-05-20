from django.db import models
import uuid
from django.conf import settings
from .organization import Organization

class OrganizationDocument(models.Model):
    DOCUMENT_TYPES = [
        ('business_license', 'Business License'),
        ('tax_id', 'Tax ID'),
        ('registration_cert', 'Registration Certificate'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name='documents')
    document_type = models.CharField(max_length=50, choices=DOCUMENT_TYPES)
    file_url = models.CharField(max_length=255)
    file_name = models.CharField(max_length=255)
    uploaded_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='uploaded_documents')
    uploaded_at = models.DateTimeField(auto_now_add=True)
    is_verified = models.BooleanField(default=False)
    verified_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='verified_documents')
    verified_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'organization_documents'
        verbose_name = 'Organization Document'
        verbose_name_plural = 'Organization Documents'
