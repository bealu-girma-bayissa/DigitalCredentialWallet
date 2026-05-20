# Generated migration for user notifications

from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion
import django.utils.timezone
import uuid


class Migration(migrations.Migration):

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
        ('admin_portal', '0002_rename_admin_audit_admin_u_action_idx_admin_audit_admin_u_88e344_idx_and_more'),
    ]

    operations = [
        migrations.CreateModel(
            name='UserNotification',
            fields=[
                ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ('title', models.CharField(max_length=255)),
                ('message', models.TextField()),
                ('recipient_type', models.CharField(choices=[('all_users', 'All Users'), ('all_holders', 'All Holders'), ('all_issuers', 'All Issuers'), ('all_verifiers', 'All Verifiers'), ('specific_user', 'Specific User'), ('specific_organization', 'Specific Organization')], max_length=50)),
                ('target_user_id', models.UUIDField(blank=True, null=True)),
                ('target_organization_id', models.UUIDField(blank=True, null=True)),
                ('status', models.CharField(choices=[('pending', 'Pending'), ('sent', 'Sent'), ('failed', 'Failed')], default='pending', max_length=20)),
                ('recipients_count', models.IntegerField(default=0)),
                ('sent_count', models.IntegerField(default=0)),
                ('failed_count', models.IntegerField(default=0)),
                ('created_at', models.DateTimeField(default=django.utils.timezone.now)),
                ('sent_at', models.DateTimeField(blank=True, null=True)),
                ('admin_user', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='sent_notifications', to=settings.AUTH_USER_MODEL)),
            ],
            options={
                'db_table': 'user_notifications',
                'ordering': ['-created_at'],
            },
        ),
        migrations.CreateModel(
            name='UserNotificationRecipient',
            fields=[
                ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ('status', models.CharField(choices=[('pending', 'Pending'), ('delivered', 'Delivered'), ('read', 'Read'), ('failed', 'Failed')], default='pending', max_length=20)),
                ('delivered_at', models.DateTimeField(blank=True, null=True)),
                ('read_at', models.DateTimeField(blank=True, null=True)),
                ('notification', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='recipients', to='admin_portal.usernotification')),
                ('recipient_user', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='received_notifications', to=settings.AUTH_USER_MODEL)),
            ],
            options={
                'db_table': 'user_notification_recipients',
                'unique_together': {('notification', 'recipient_user')},
            },
        ),
        migrations.AddIndex(
            model_name='usernotification',
            index=models.Index(fields=['admin_user', 'status'], name='admin_portal_admin_u_status_idx'),
        ),
        migrations.AddIndex(
            model_name='usernotification',
            index=models.Index(fields=['recipient_type'], name='admin_portal_recipie_idx'),
        ),
        migrations.AddIndex(
            model_name='usernotificationrecipient',
            index=models.Index(fields=['recipient_user', 'status'], name='admin_portal_recipie_status_idx'),
        ),
    ]
