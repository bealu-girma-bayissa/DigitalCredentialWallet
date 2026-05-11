# Data migration to backfill wallet_id for existing credentials

from django.db import migrations
from django.db.models import Q


def backfill_wallet(apps, schema_editor):
    """
    For each credential, resolve wallet via holder_did → DID → Wallet.
    Process in batches to avoid memory issues.
    """
    Credential = apps.get_model('credentials', 'Credential')
    DID = apps.get_model('identity', 'DID')
    
    batch_size = 1000
    unresolved = []
    processed = 0
    
    # Get all credentials without wallet binding
    credentials_to_backfill = Credential.objects.filter(wallet__isnull=True).order_by('id')
    total = credentials_to_backfill.count()
    
    print(f"[Backfill] Starting backfill of {total} credentials...")
    
    for i in range(0, total, batch_size):
        batch = credentials_to_backfill[i:i+batch_size]
        
        for credential in batch:
            try:
                # Resolve wallet via holder_did → DID → Wallet
                did = DID.objects.select_related('wallet').get(did=credential.holder_did)
                credential.wallet = did.wallet
                credential.save(update_fields=['wallet'])
                processed += 1
            except DID.DoesNotExist:
                unresolved.append(str(credential.id))
                print(f"[Backfill] WARNING: Could not resolve DID for credential {credential.id} (holder_did: {credential.holder_did})")
            except Exception as e:
                unresolved.append(str(credential.id))
                print(f"[Backfill] ERROR: Failed to backfill credential {credential.id}: {str(e)}")
        
        print(f"[Backfill] Processed {min(i + batch_size, total)}/{total} credentials...")
    
    if unresolved:
        print(f"[Backfill] WARNING: {len(unresolved)} credentials could not be resolved")
        print(f"[Backfill] Unresolved credential IDs: {unresolved[:10]}{'...' if len(unresolved) > 10 else ''}")
    
    print(f"[Backfill] Backfill complete. Processed: {processed}, Unresolved: {len(unresolved)}")


def reverse_backfill(apps, schema_editor):
    """
    Reverse operation: clear wallet_id for all credentials.
    """
    Credential = apps.get_model('credentials', 'Credential')
    Credential.objects.all().update(wallet=None)
    print("[Backfill] Reversed: cleared all wallet bindings")


class Migration(migrations.Migration):

    dependencies = [
        ('credentials', '0003_credential_add_wallet'),
    ]

    operations = [
        migrations.RunPython(backfill_wallet, reverse_backfill),
    ]
