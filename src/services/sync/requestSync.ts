import { credentialRequestApi } from '../credentialRequest/credentialRequestApi';
import { credentialService } from '../credentials';
import { didService } from '../did';
import { ISyncModule, SyncOptions } from './types';
import { backgroundSyncErrorHandler } from '../errorHandling/backgroundSyncErrorHandler';

/**
 * Logic module to synchronize credential requests.
 * Automatically "Accepts" Issued vouchers/offers found on the server.
 */
export class RequestSync implements ISyncModule {
    private errors: string[] = [];

    /**
     * Polls the server for the current state of holder requests.
     * If an 'issued' or 'approved' request is found that isn't in local storage,
     * it initiates the decentralized 'Accept' flow.
     */
    async sync(options: SyncOptions): Promise<number> {
        this.errors = [];
        let acceptedCount = 0;

        try {
            // 1. Get remote requests (Online Req)
            const remoteRequests = await credentialRequestApi.listRequests();
            
            // 2. Identify requests that are ready to be imported
            // In this flow, 'issued' state means the backend has signed the VC.
            const issuableRequests = remoteRequests.filter(r => r.status === 'issued');
            
            if (issuableRequests.length === 0) return 0;

            // 3. Get local credentials to avoid duplicates
            const localCredentials = await credentialService.getStoredCredentials();
            const localCredentialIds = localCredentials.map(c => c.id);

            // 4. Get active DID for binding
            const dids = await didService.listDIDs();
            const primaryDid = dids.find(d => d.is_primary)?.did || dids[0]?.did;
            if (!primaryDid) throw new Error('No DID found to bind new credentials.');

            for (const request of issuableRequests) {
                // If the request ID is the credential ID or we can link them:
                if (!localCredentialIds.includes(request.id)) {
                    try {
                        // 5. Trigger the Decentralized Accept flow
                        // For the mock, we use the Request ID as the Offer ID.
                        await credentialService.acceptOffer(request.id, primaryDid);
                        acceptedCount++;
                    } catch (err) {
                        // Silent error handling for individual request acceptance
                        backgroundSyncErrorHandler.handleError(
                            `auto-accept-request-${request.id}`,
                            err,
                            0
                        );
                    }
                }
            }

            return acceptedCount;
        } catch (error: any) {
            // Silent error handling for sync operation
            backgroundSyncErrorHandler.handleError(
                'request-sync',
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
