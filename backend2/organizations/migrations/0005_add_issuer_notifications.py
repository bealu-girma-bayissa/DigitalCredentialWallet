# Generated migration for issuer notifications

from django.db import migrations, models
import django.db.models.deletion
import django.utils.timezone
import uuid


class Migration(migrations.Migration):

    dependencies = [
        ('organizations', '0004_add_issuer_branding_and_signatory'),
    ]

    operations = [
        # Create IssuerNotification model
        migrations.CreateModel(
            name='IssuerNotification',
            fields=[
                ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ('notification_type', models.CharField(
                    choices=[
                        ('credential_issued', 'Credential Issued'),
                        ('credential_revoked', 'Credential Revoked'),
                        ('bulk_job_complete', 'Bulk Job Complete'),
                        ('verification_activity', 'Verification Activity'),
                        ('account_status', 'Account Status'),
                        ('security_alert', 'Security Alert'),
                    ],
                    max_length=50
                )),
                ('title', models.CharField(max_length=255)),
                ('message', models.TextField()),
                ('status', models.CharField(
                    choices=[
                        ('unread', 'Unread'),
                        ('read', 'Read'),
                    ],
                    default='unread',
                    max_length=20
                )),
                ('related_object_id', models.UUIDField(blank=True, null=True)),
                ('related_object_type', models.CharField(blank=True, max_length=50, null=True)),
                ('created_at', models.DateTimeField(default=django.utils.timezone.now)),
                ('read_at', models.DateTimeField(blank=True, null=True)),
                ('organization', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='notifications', to='organizations.organization')),
            ],
            options={
                'db_table': 'issuer_notifications',
                'ordering': ['-created_at'],
            },
        ),
        
        # Add indexes for IssuerNotification
        migrations.AddIndex(
            model_name='issuernotification',
            index=models.Index(fields=['organization', 'status'], name='issuer_notif_org_status_idx'),
        ),
        migrations.AddIndex(
            model_name='issuernotification',
            index=models.Index(fields=['notification_type'], name='issuer_notif_type_idx'),
        ),
        migrations.AddIndex(
            model_name='issuernotification',
            index=models.Index(fields=['created_at'], name='issuer_notif_created_idx'),
        ),
    ]
