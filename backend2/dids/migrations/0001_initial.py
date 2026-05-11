"""
Initial migration for DIDs app.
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
            name='DID',
            fields=[
                ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ('did_string', models.CharField(db_index=True, max_length=500, unique=True)),
                ('method', models.CharField(choices=[('web', 'did:web'), ('ion', 'did:ion'), ('key', 'did:key')], max_length=50)),
                ('is_published', models.BooleanField(db_index=True, default=False)),
                ('published_at', models.DateTimeField(blank=True, null=True)),
                ('publication_url', models.URLField(blank=True, max_length=500, null=True)),
                ('metadata', models.JSONField(blank=True, default=dict)),
                ('created_at', models.DateTimeField(default=django.utils.timezone.now)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('owner_organization', models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.CASCADE, related_name='dids', to='organizations.organization')),
                ('owner_user', models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.CASCADE, related_name='dids', to=settings.AUTH_USER_MODEL)),
            ],
            options={
                'db_table': 'dids_registry',
                'ordering': ['-created_at'],
            },
        ),
        migrations.CreateModel(
            name='DIDDocument',
            fields=[
                ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ('document_json', models.JSONField(help_text='JSON-LD DID document')),
                ('version', models.CharField(default='1.0.0', max_length=50)),
                ('is_published', models.BooleanField(default=False)),
                ('published_at', models.DateTimeField(blank=True, null=True)),
                ('publication_url', models.URLField(blank=True, max_length=500, null=True)),
                ('created_at', models.DateTimeField(default=django.utils.timezone.now)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('did', models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, related_name='document', to='dids.did')),
                ('previous_version', models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='next_versions', to='dids.diddocument')),
            ],
            options={
                'db_table': 'did_documents_registry',
                'ordering': ['-created_at'],
            },
        ),
        migrations.CreateModel(
            name='KeyRotationEvent',
            fields=[
                ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ('old_key_id', models.CharField(max_length=255)),
                ('new_key_id', models.CharField(max_length=255)),
                ('reason', models.TextField(blank=True)),
                ('rotated_at', models.DateTimeField(default=django.utils.timezone.now)),
                ('did', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='key_rotations', to='dids.did')),
            ],
            options={
                'db_table': 'key_rotation_events_registry',
                'ordering': ['-rotated_at'],
            },
        ),
        migrations.CreateModel(
            name='DIDServiceEndpoint',
            fields=[
                ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ('service_id', models.CharField(max_length=255)),
                ('service_type', models.CharField(choices=[('CredentialDelivery', 'Credential Delivery'), ('CredentialStatus', 'Credential Status'), ('VerificationMethod', 'Verification Method'), ('LinkedDomains', 'Linked Domains')], max_length=255)),
                ('endpoint_url', models.URLField(max_length=500)),
                ('created_at', models.DateTimeField(default=django.utils.timezone.now)),
                ('did_document', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='service_endpoints', to='dids.diddocument')),
            ],
            options={
                'db_table': 'did_service_endpoints_registry',
                'ordering': ['created_at'],
            },
        ),
        migrations.CreateModel(
            name='DIDKey',
            fields=[
                ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ('key_id', models.CharField(max_length=255)),
                ('key_type', models.CharField(choices=[('Ed25519VerificationKey2020', 'Ed25519'), ('EcdsaSecp256k1VerificationKey2019', 'secp256k1'), ('RsaVerificationKey2018', 'RSA')], max_length=50)),
                ('public_key_pem', models.TextField(help_text='Public key in PEM format')),
                ('public_key_multibase', models.CharField(blank=True, max_length=500)),
                ('purposes', models.JSONField(default=list, help_text='List of key purposes')),
                ('is_active', models.BooleanField(default=True)),
                ('revoked_at', models.DateTimeField(blank=True, null=True)),
                ('created_at', models.DateTimeField(default=django.utils.timezone.now)),
                ('did_document', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='keys', to='dids.diddocument')),
            ],
            options={
                'db_table': 'did_keys_registry',
                'ordering': ['-created_at'],
            },
        ),
        migrations.AddIndex(
            model_name='did',
            index=models.Index(fields=['did_string'], name='dids_did_string_idx'),
        ),
        migrations.AddIndex(
            model_name='did',
            index=models.Index(fields=['owner_user', 'is_published'], name='dids_owner_user_is_published_idx'),
        ),
        migrations.AddIndex(
            model_name='did',
            index=models.Index(fields=['owner_organization', 'is_published'], name='dids_owner_organization_is_published_idx'),
        ),
        migrations.AddIndex(
            model_name='did',
            index=models.Index(fields=['method'], name='dids_method_idx'),
        ),
        migrations.AddIndex(
            model_name='diddocument',
            index=models.Index(fields=['did', 'is_published'], name='did_documents_did_is_published_idx'),
        ),
        migrations.AddIndex(
            model_name='diddocument',
            index=models.Index(fields=['created_at'], name='did_documents_created_at_idx'),
        ),
        migrations.AddIndex(
            model_name='didkey',
            index=models.Index(fields=['did_document', 'is_active'], name='did_keys_did_document_is_active_idx'),
        ),
        migrations.AddIndex(
            model_name='didkey',
            index=models.Index(fields=['key_id'], name='did_keys_key_id_idx'),
        ),
        migrations.AddIndex(
            model_name='keyrotationevent',
            index=models.Index(fields=['did', 'rotated_at'], name='key_rotation_events_did_rotated_at_idx'),
        ),
        migrations.AlterUniqueTogether(
            name='didkey',
            unique_together={('did_document', 'key_id')},
        ),
        migrations.AlterUniqueTogether(
            name='didserviceendpoint',
            unique_together={('did_document', 'service_id')},
        ),
    ]
