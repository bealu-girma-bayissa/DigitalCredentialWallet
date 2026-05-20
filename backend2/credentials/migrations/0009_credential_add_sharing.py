# Generated migration for credential sharing features

from django.db import migrations, models
import uuid


class Migration(migrations.Migration):

    dependencies = [
        ('credentials', '0008_add_allocated_count_to_statuslist'),
    ]

    operations = [
        migrations.AddField(
            model_name='credential',
            name='share_token',
            field=models.CharField(
                max_length=64,
                unique=True,
                null=True,
                blank=True,
                db_index=True,
                help_text='Unique token for public credential sharing'
            ),
        ),
        migrations.AddField(
            model_name='credential',
            name='is_shareable',
            field=models.BooleanField(
                default=False,
                help_text='Whether this credential can be publicly shared'
            ),
        ),
        migrations.AddField(
            model_name='credential',
            name='share_created_at',
            field=models.DateTimeField(
                null=True,
                blank=True,
                help_text='When the credential was made shareable'
            ),
        ),
        migrations.AddField(
            model_name='credential',
            name='share_metadata',
            field=models.JSONField(
                default=dict,
                blank=True,
                help_text='Metadata for public sharing (title, description, etc.)'
            ),
        ),
        migrations.AddIndex(
            model_name='credential',
            index=models.Index(fields=['share_token'], name='credentials_share_token_idx'),
        ),
    ]
