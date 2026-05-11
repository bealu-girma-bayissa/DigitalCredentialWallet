"""
Initial migration for common models.

Creates StoredKey and SignatureAuditLog models for cryptography infrastructure.
"""

from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion
import django.utils.timezone
import uuid


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
        ('organizations', '0001_initial'),
    ]

    operations = [
        migrations.CreateModel(
            name='StoredKey',
            fields=[
                ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ('key_id', models.CharField(db_index=True, max_length=255, unique=True)),
                ('key_type', models.CharField(choices=[('Ed25519', 'Ed25519'), ('secp256k1', 'secp256k1'), ('RSA', 'RSA')], default='Ed25519', max_length=50)),
                ('encrypted_private_key', models.BinaryField(help_text='Encrypted private key using Fernet')),
                ('public_key', models.TextField(help_text='Public key in PEM format')),
                ('is_active', models.BooleanField(db_index=True, default=True)),
                ('rotated_at', models.DateTimeField(blank=True, null=True)),
                ('purpose', models.CharField(choices=[('signing', 'Signing'), ('encryption', 'Encryption'), ('authentication', 'Authentication')], default='signing', max_length=50)),
                ('metadata', models.JSONField(blank=True, default=dict)),
                ('created_at', models.DateTimeField(default=django.utils.timezone.now)),
                ('created_by', models.ForeignKey(null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='created_keys', to=settings.AUTH_USER_MODEL)),
                ('owner_organization', models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.CASCADE, related_name='stored_keys', to='organizations.organization')),
                ('owner_user', models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.CASCADE, related_name='stored_keys', to=settings.AUTH_USER_MODEL)),
            ],
            options={
                'db_table': 'stored_keys',
                'ordering': ['-created_at'],
            },
        ),
        migrations.CreateModel(
            name='SignatureAuditLog',
            fields=[
                ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ('operation', models.CharField(choices=[('sign_credential', 'Sign Credential'), ('sign_presentation', 'Sign Presentation'), ('verify_credential', 'Verify Credential'), ('verify_presentation', 'Verify Presentation'), ('sign_data', 'Sign Data'), ('verify_data', 'Verify Data')], db_index=True, max_length=50)),
                ('key_id', models.CharField(db_index=True, max_length=255)),
                ('key_type', models.CharField(max_length=50)),
                ('subject_type', models.CharField(choices=[('credential', 'Credential'), ('presentation', 'Presentation'), ('data', 'Data')], max_length=50)),
                ('subject_id', models.CharField(db_index=True, max_length=255)),
                ('success', models.BooleanField(db_index=True)),
                ('error_message', models.TextField(blank=True)),
                ('ip_address', models.GenericIPAddressField(blank=True, null=True)),
                ('user_agent', models.TextField(blank=True)),
                ('created_at', models.DateTimeField(db_index=True, default=django.utils.timezone.now)),
                ('actor', models.ForeignKey(null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='signature_audits', to=settings.AUTH_USER_MODEL)),
            ],
            options={
                'db_table': 'signature_audit_logs',
                'ordering': ['-created_at'],
            },
        ),
        migrations.AddIndex(
            model_name='storedkey',
            index=models.Index(fields=['owner_user', 'is_active'], name='stored_keys_owner_user_is_active_idx'),
        ),
        migrations.AddIndex(
            model_name='storedkey',
            index=models.Index(fields=['owner_organization', 'is_active'], name='stored_keys_owner_organization_is_active_idx'),
        ),
        migrations.AddIndex(
            model_name='storedkey',
            index=models.Index(fields=['created_at'], name='stored_keys_created_at_idx'),
        ),
        migrations.AddIndex(
            model_name='signatureauditlog',
            index=models.Index(fields=['key_id', 'created_at'], name='signature_audit_logs_key_id_created_at_idx'),
        ),
        migrations.AddIndex(
            model_name='signatureauditlog',
            index=models.Index(fields=['subject_id', 'created_at'], name='signature_audit_logs_subject_id_created_at_idx'),
        ),
        migrations.AddIndex(
            model_name='signatureauditlog',
            index=models.Index(fields=['operation', 'success'], name='signature_audit_logs_operation_success_idx'),
        ),
    ]
