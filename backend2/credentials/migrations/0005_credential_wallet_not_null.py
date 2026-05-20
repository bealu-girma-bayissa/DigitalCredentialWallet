# Migration to enforce NOT NULL constraint on wallet field

from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ('credentials', '0004_credential_backfill_wallet'),
    ]

    operations = [
        migrations.AlterField(
            model_name='credential',
            name='wallet',
            field=models.ForeignKey(
                db_index=True,
                help_text='Explicit wallet ownership binding',
                on_delete=django.db.models.deletion.CASCADE,
                related_name='credentials',
                to='identity.wallet'
            ),
        ),
    ]
