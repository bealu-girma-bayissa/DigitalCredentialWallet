import { CredentialSync } from './credentialSync';
import { RequestSync } from './requestSync';
import { SyncOptions, SyncResults } from './types';

/**
 * Unified synchronization orchestrator for the mobile wallet.
 * This is the primary bridge between the offline vault 
 * and the remote issuer/relying-party systems.
 */
class SyncService {
    private readonly credentialSync: CredentialSync;
    private readonly requestSync: RequestSync;
    
    constructor() {
        this.credentialSync = new CredentialSync();
        this.requestSync = new RequestSync();
    }

    /**
     * Executes a full synchronization of the holder's wallet data with the server.
     * 1. Reconciles local status against backend revocations.
     * 2. Polls for 'issued' requests and auto-imports them to decentralized storage.
     * 
     * @param options Configuration for this sync pass.
     * @returns Summary of all changes made during the sync.
     */
    async syncAll(options: SyncOptions = { includeRequests: true, includeRevocations: true }): Promise<SyncResults> {
        let credentialsUpdatedCount = 0;
        let requestsIssuedCount = 0;
        const allErrors: string[] = [];

        try {
            // 1. Sync Credential Revocations
            if (options.includeRevocations) {
                credentialsUpdatedCount = await this.credentialSync.sync(options);
                allErrors.push(...this.credentialSync.getErrors());
            }

            // 2. Sync Pending Requests (Auto-Accept Issued)
            if (options.includeRequests) {
                requestsIssuedCount = await this.requestSync.sync(options);
                allErrors.push(...this.requestSync.getErrors());
            }

            return {
                credentialsUpdated: credentialsUpdatedCount,
                requestsIssued: requestsIssuedCount,
                revokedFound: credentialsUpdatedCount, // Status changed to revoked or similar
                errors: allErrors,
                timestamp: new Date().toISOString(),
            };
        } catch (error) {
            console.error('Unified SyncService: syncAll failed:', error);
            return {
                credentialsUpdated: 0,
                requestsIssued: 0,
                revokedFound: 0,
                errors: ['Sync process interrupted by system error.'],
                timestamp: new Date().toISOString(),
            };
        }
    }
}

// Composition Root
export const syncService = new SyncService();
export * from './types';
