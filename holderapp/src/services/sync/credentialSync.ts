import { DecentralizedCredential } from '@/holderapp/src/types/credential';
import { credentialService } from '../credentials';
import { credentialApi } from '../credentials/credentialApi';
import { ISyncModule, SyncOptions } from './types';
import { backgroundSyncErrorHandler } from '../errorHandling/backgroundSyncErrorHandler';

/**
 * Logic module to reconcile local credential status with the backend.
 * Checks for revocations and expiration state changes.
 */
export class CredentialSync implements ISyncModule {
    private errors: string[] = [];

    /**
     * Checks all locally stored credentials against the server's current status.
     * Only updates the status, not the immutable `credential_jwt`.
     */
    async sync(options: SyncOptions): Promise<number> {
        this.errors = [];
        let updatedCount = 0;

        try {
            const localCredentials = await credentialService.getStoredCredentials();
            
            for (const localCred of localCredentials) {
                try {
                    // 1. Fetch current status from backend (Online Req)
                    // We check the single source of truth for revocation/validity
                    const remoteCred = await credentialApi.getCredential(localCred.id);
                    
                    if (!remoteCred) continue;

                    // 2. Diff local vs remote status 
                    // (Ignoring case to ensure alignment between API 'active' and Local 'ACTIVE')
                    if (remoteCred.status.toUpperCase() !== localCred.status.toUpperCase()) {
                        
                        // 3. Update local vault status while preserving immutable JWT and fields
                        const updatedCred: DecentralizedCredential = { 
                            ...localCred, 
                            status: remoteCred.status.toUpperCase() as any 
                        };
                        
                        await credentialService.saveCredential(updatedCred);
                        updatedCount++;
                    }
                } catch (err) {
                    // Silent error handling for individual credential sync
                    backgroundSyncErrorHandler.handleError(
                        `credential-sync-${localCred.id}`,
                        err,
                        0
                    );
                }
            }

            return updatedCount;
        } catch (error) {
            // Silent error handling for credential sync operation
            backgroundSyncErrorHandler.handleError(
                'credential-sync',
                error,
                0
            );
            return 0;
        }
    }

    getErrors(): string[] {
        return this.errors;
    }
}
