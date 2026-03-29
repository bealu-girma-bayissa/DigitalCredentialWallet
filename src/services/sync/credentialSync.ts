import { DecentralizedCredential } from '@/src/types/credential';
import { credentialService } from '../credentials';
import { credentialApi } from '../credentials/credentialApi';
import { ISyncModule, SyncOptions } from './types';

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
                    // If 404, it might mean the credential was deleted/revoked entirely from the issuer side
                    console.warn(`Could not sync status for credential ${localCred.id}`, err);
                    this.errors.push(`Sync failed for ${localCred.render_metadata.title}`);
                }
            }

            return updatedCount;
        } catch (error) {
            this.errors.push('Failed to reconcile local vault with the backend.');
            return 0;
        }
    }

    getErrors(): string[] {
        return this.errors;
    }
}
