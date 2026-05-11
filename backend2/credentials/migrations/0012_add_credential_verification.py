# Generated migration for credential verification models

from django.db import migrations, models
import django.db.models.deletion
import django.utils.timezone
import uuid


class Migration(migrations.Migration):

    dependencies = [
        ('credentials', '0011_add_credential_templates'),
    ]

    operations = [
        migrations.CreateModel(
            name='CredentialVerification',
            fields=[
                ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ('verification_url', models.CharField(db_index=True, help_text='Unique URL for credential verification', max_length=500, unique=True)),
                ('verification_token', models.CharField(db_index=True, help_text='Secure token for verification', max_length=255, unique=True)),
                ('verification_count', models.PositiveIntegerField(default=0, help_text='Number of times this credential has been verified')),
                ('last_verified_at', models.DateTimeField(blank=True, help_text='Last time this credential was verified', null=True)),
                ('is_verifiable', models.BooleanField(default=True, help_text='Whether this credential can still be verified')),
                ('created_at', models.DateTimeField(default=django.utils.timezone.now)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('credential', models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, related_name='verification_tracking', to='credentials.credential')),
            ],
            options={
                'verbose_name': 'Credential Verification',
                'verbose_name_plural': 'Credential Verifications',
                'db_table': 'credential_verifications',
            },
        ),
        migrations.CreateModel(
            name='CredentialVerificationLog',
            fields=[
                ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ('verified_at', models.DateTimeField(default=django.utils.timezone.now)),
                ('verification_method', models.CharField(choices=[('url', 'Verification URL'), ('qr', 'QR Code Scan'), ('api', 'API Call'), ('manual', 'Manual Verification')], default='url', max_length=50)),
                ('ip_address', models.GenericIPAddressField(blank=True, null=True)),
                ('user_agent', models.TextField(blank=True, null=True)),
                ('is_valid', models.BooleanField(default=True)),
                ('verification_status', models.CharField(choices=[('active', 'Active'), ('revoked', 'Revoked'), ('expired', 'Expired'), ('invalid', 'Invalid')], default='active', max_length=50)),
                ('credential', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='verification_logs', to='credentials.credential')),
            ],
            options={
                'verbose_name': 'Credential Verification Log',
                'verbose_name_plural': 'Credential Verification Logs',
                'db_table': 'credential_verification_logs',
                'ordering': ['-verified_at'],
            },
        ),
        migrations.AddIndex(
            model_name='credentialverificationlog',
            index=models.Index(fields=['credential', 'verified_at'], name='credential_v_credent_idx'),
        ),
        migrations.AddIndex(
            model_name='credentialverificationlog',
            index=models.Index(fields=['verified_at'], name='credential_v_verified_idx'),
        ),
    ]
