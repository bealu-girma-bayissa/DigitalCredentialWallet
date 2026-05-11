# Generated migration for adding wallet field to Credential model

from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ('credentials', '0002_initial'),
        ('identity', '0001_initial'),
    ]

    operations = [
        migrations.AddField(
            model_name='credential',
            name='wallet',
            field=models.ForeignKey(
                blank=True,
                db_index=True,
                help_text='Explicit wallet ownership binding',
                null=True,
                on_delete=django.db.models.deletion.CASCADE,
                related_name='credentials',
                to='identity.wallet'
            ),
        ),
        migrations.AddIndex(
            model_name='credential',
            index=models.Index(fields=['wallet', 'status'], name='credentials_wallet_status_idx'),
        ),
        migrations.AddIndex(
            model_name='credential',
            index=models.Index(fields=['wallet', 'credential_type', 'status'], name='credentials_wallet_type_status_idx'),
        ),
    ]
