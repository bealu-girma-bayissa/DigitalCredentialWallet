/**
 * src/services/sync/index.ts
 * Manages background and manual synchronization between online and offline states.
 */
import { credentialService } from '../credentials';
import { activityService } from '../activity';

class SyncService {
    private isSyncing = false;

    /**
     * Performs a full synchronization:
     * 1. Fetches all credentials assigned to this holder from the cloud.
     * 2. Identifies any not yet held in the secure local vault.
     * 3. Automatically secures new credentials for offline use.
     */
    async syncAll(): Promise<{ synchronized: number; total: number }> {
        if (this.isSyncing) return { synchronized: 0, total: 0 };
        this.isSyncing = true;
        
        try {
            // Fetch online state (from Issuer Portal / Cloud)
            const onlineCreds = await credentialService.listCredentials();
            // Fetch offline state (Secure local storage)
            const localCreds = await credentialService.getStoredCredentials();
            const localIds = new Set(localCreds.map(c => c.id));

            let syncCount = 0;

            for (const online of onlineCreds) {
                if (!localIds.has(online.id)) {
                    // This was found online but isn't stored securely offline yet
                    try {
                        // Secure the credential locally: One-line sync
                        await credentialService.syncCredential(online.id, online.holder_did);
                        syncCount++;
                    } catch (e) {
                        console.error(`SyncService: Failed to secure ${online.id}`, e);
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
                );
            }

            return { synchronized: syncCount, total: onlineCreds.length };
        } catch (error) {
            console.error('SyncService: Full sync failed:', error);
            throw error;
        } finally {
            this.isSyncing = false;
        }
    }
}

export const syncService = new SyncService();
