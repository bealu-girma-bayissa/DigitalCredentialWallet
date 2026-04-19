/**
 * src/services/sync/index.ts
 * Manages background and manual synchronization between online and offline states.
 */
import { credentialService } from '../credentials';
import { activityService } from '../activity';
import { notificationService } from '../notifications/notificationService';

class SyncService {
  private isSyncing = false;
  private lastSyncResult: { synchronized: number; total: number; errors: string[] } | null = null;

  /**
   * Get the last sync result including any errors
   */
  getLastSyncResult(): { synchronized: number; total: number; errors: string[] } | null {
    return this.lastSyncResult;
  }

  /**
   * Performs a full synchronization:
   * 1. Fetches all credentials assigned to this holder from the cloud.
   * 2. Identifies any not yet held in the secure local vault.
   * 3. Automatically secures new credentials for offline use.
   */
  async syncAll(): Promise<{ synchronized: number; total: number; errors: string[] }> {
    if (this.isSyncing) return { synchronized: 0, total: 0, errors: [] };
    this.isSyncing = true;
    const errors: string[] = [];

    try {
      // Fetch online state (from Issuer Portal / Cloud)
      const onlineCreds = await credentialService.listCredentials();
      // Fetch offline state (Secure local storage)
      const localCreds = await credentialService.getStoredCredentials();
      const localIds = new Set(localCreds.map(c => c.id));

      let syncCount = 0;
      let newlySyncedCreds: Array<{ title: string; issuer: string }> = [];

      for (const online of onlineCreds) {
        if (!localIds.has(online.id)) {
          // This was found online but isn't stored securely offline yet
          try {
            // Secure the credential locally: One-line sync
            await credentialService.syncCredential(online.id, online.holder_did);
            syncCount++;
            newlySyncedCreds.push({
              title: online.render_metadata?.title || online.type || 'Credential',
              issuer: online.render_metadata?.issuer_name || 'Issuer',
            });
          } catch (e) {
            // Only log actual failures, not expected offline scenarios
            const errorMsg = `Failed to sync ${online.id}: ${e instanceof Error ? e.message : 'Unknown error'}`;
            // Don't spam logs for expected errors
            if (!(e instanceof Error && e.message.includes('offline'))) {
              console.debug(`[SyncService] ${errorMsg}`);
            }
            errors.push(errorMsg);
          }
        }
      }

      if (syncCount > 0) {
        activityService.recordActivity(
          'credential_added',
          'Cloud Sync Successful',
          `Successfully secured ${syncCount} new credentials offline.`,
          undefined,
          'SYSTEM'
        ).catch(() => { /* non-critical */ });

        // Send notifications for new credentials (max 3 individual + summary if more)
        newlySyncedCreds.forEach((cred, idx) => {
          if (idx < 3) {
            notificationService
              .notifyCredentialReceived(cred.title, cred.issuer)
              .catch((err) => console.debug('[SyncService] Notification failed:', err));
          }
        });

        if (newlySyncedCreds.length > 3) {
          notificationService
            .sendLocalNotification({
              type: 'sync_complete',
              title: 'Sync Complete',
              body: `${newlySyncedCreds.length} credentials synchronized`,
              data: { count: newlySyncedCreds.length },
            })
            .catch(() => {});
        }
      }

      // Notify if there were sync errors
      if (errors.length > 0) {
        notificationService.notifySyncError(errors.length).catch(() => {});
      }

      this.lastSyncResult = { synchronized: syncCount, total: onlineCreds.length, errors };
      return { synchronized: syncCount, total: onlineCreds.length, errors };
    } catch (error) {
      // Only log unexpected errors (e.g., API failure beyond single credentials)
      const errorMsg = error instanceof Error ? error.message : 'Unknown sync error';
      console.debug('[SyncService] Full sync failed:', errorMsg);
      errors.push(errorMsg);
      this.lastSyncResult = { synchronized: 0, total: 0, errors };
      throw error;
    } finally {
      this.isSyncing = false;
    }
  }
}

export const syncService = new SyncService();
