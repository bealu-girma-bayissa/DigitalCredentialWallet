"""
Initial migration for admin_portal app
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
    ]

    operations = [
        migrations.CreateModel(
            name='AdminNotification',
            fields=[
                ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ('notification_type', models.CharField(choices=[('issuer_application', 'New Issuer Application'), ('issuer_approved', 'Issuer Approved'), ('issuer_revoked', 'Issuer Revoked'), ('credential_revoked', 'Credential Revoked'), ('verification_anomaly', 'Verification Anomaly'), ('system_alert', 'System Alert')], max_length=50)),
                ('title', models.CharField(max_length=255)),
                ('message', models.TextField()),
                ('related_object_id', models.UUIDField(blank=True, null=True)),
                ('related_object_type', models.CharField(blank=True, max_length=50, null=True)),
                ('is_read', models.BooleanField(default=False)),
                ('created_at', models.DateTimeField(default=django.utils.timezone.now)),
                ('admin_user', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='admin_notifications', to=settings.AUTH_USER_MODEL)),
            ],
            options={
                'db_table': 'admin_notifications',
                'ordering': ['-created_at'],
            },
        ),
        migrations.CreateModel(
            name='AdminAuditLog',
            fields=[
                ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ('action_type', models.CharField(choices=[('issuer_approved', 'Issuer Approved'), ('issuer_revoked', 'Issuer Revoked'), ('issuer_suspended', 'Issuer Suspended'), ('user_suspended', 'User Suspended'), ('user_reactivated', 'User Reactivated'), ('credential_suspended', 'Credential Suspended'), ('system_config_changed', 'System Config Changed')], max_length=50)),
                ('description', models.TextField()),
                ('related_object_id', models.UUIDField(blank=True, null=True)),
                ('related_object_type', models.CharField(blank=True, max_length=50, null=True)),
                ('changes', models.JSONField(blank=True, default=dict)),
                ('ip_address', models.GenericIPAddressField(blank=True, null=True)),
                ('created_at', models.DateTimeField(default=django.utils.timezone.now)),
                ('admin_user', models.ForeignKey(null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='admin_audit_logs', to=settings.AUTH_USER_MODEL)),
            ],
            options={
                'db_table': 'admin_audit_logs',
                'ordering': ['-created_at'],
            },
        ),
        migrations.CreateModel(
            name='PlatformStatistics',
            fields=[
                ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ('date', models.DateField(default=django.utils.timezone.now, unique=True)),
                ('total_issuers', models.IntegerField(default=0)),
                ('active_issuers', models.IntegerField(default=0)),
                ('pending_issuers', models.IntegerField(default=0)),
                ('revoked_issuers', models.IntegerField(default=0)),
                ('total_credentials_issued', models.IntegerField(default=0)),
                ('active_credentials', models.IntegerField(default=0)),
                ('revoked_credentials', models.IntegerField(default=0)),
                ('expired_credentials', models.IntegerField(default=0)),
                ('total_verifications', models.IntegerField(default=0)),
                ('successful_verifications', models.IntegerField(default=0)),
                ('failed_verifications', models.IntegerField(default=0)),
                ('total_holders', models.IntegerField(default=0)),
                ('total_verifiers', models.IntegerField(default=0)),
                ('created_at', models.DateTimeField(default=django.utils.timezone.now)),
            ],
            options={
                'db_table': 'platform_statistics',
                'ordering': ['-date'],
            },
        ),
        migrations.AddIndex(
            model_name='adminnotification',
            index=models.Index(fields=['admin_user', 'is_read'], name='admin_notif_admin_u_is_rea_idx'),
        ),
        migrations.AddIndex(
            model_name='adminnotification',
            index=models.Index(fields=['notification_type'], name='admin_notif_notifi_type_idx'),
        ),
        migrations.AddIndex(
            model_name='adminauditlog',
            index=models.Index(fields=['admin_user', 'action_type'], name='admin_audit_admin_u_action_idx'),
        ),
        migrations.AddIndex(
            model_name='adminauditlog',
            index=models.Index(fields=['created_at'], name='admin_audit_created_idx'),
        ),
    ]
