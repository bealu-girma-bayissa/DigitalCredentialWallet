import { ApiError } from '../api/client';
import type { CreatePresentationRequest, Presentation } from '../api/types';
import { presentationApi } from './presentationApi';
import { generateShareCode, generateShareLink } from './presentationUtils';

class PresentationService {
    /**
     * List all presentations for the authenticated user
     */
    async listPresentations(): Promise<Presentation[]> {
        try {
            return await presentationApi.listPresentations();
        } catch (error) {
            console.error('PresentationService: List presentations error:', error);
            this.handleError(error, 'list presentations');
            throw error;
        }
    }

    /**
     * Create a new presentation with selective disclosure
     */
    async createPresentation(
        credentialIds: string[],
        verifierOrgId?: string | null,
        verificationRequestId?: string | null,
        disclosedClaims?: string[],
        disclosedClaimValues?: Record<string, unknown>
    ): Promise<Presentation> {
        try {
            if (!credentialIds.length) throw new Error('No credential selected.');

            const disclosedClaimsObject: Record<string, unknown> = disclosedClaimValues
                ?? (disclosedClaims || []).reduce<Record<string, unknown>>((acc, claim) => {
                    acc[claim] = true;
                    return acc;
                }, {});

            const optionalFields: Partial<CreatePresentationRequest> = {};
            if (verifierOrgId) optionalFields.verifier_org_id = verifierOrgId;
            if (verificationRequestId) optionalFields.verification_request_id = verificationRequestId;

            const credentialId = credentialIds[0];
            const payloads: CreatePresentationRequest[] = [
                { credential_id: credentialId, disclosed_claims: disclosedClaimsObject, ...optionalFields },
                { credential_id: credentialId, disclosed_claims: disclosedClaims || disclosedClaimsObject, ...optionalFields },
                { credential_ids: credentialIds, disclosed_claims: disclosedClaims || disclosedClaimsObject, ...optionalFields },
                { credential_ids: credentialIds, disclosed_claims: disclosedClaimsObject, ...optionalFields },
            ];

            // De-duplicate payloads
            const seen = new Set<string>();
            const uniquePayloads = payloads.filter(p => {
                const key = JSON.stringify(p);
                if (seen.has(key)) return false;
                seen.add(key);
                return true;
            });

            let lastBadRequest: ApiError | undefined;
            for (const payload of uniquePayloads) {
                try {
                    return await presentationApi.postPresentation(payload);
                } catch (error) {
                    if (error instanceof ApiError && error.status === 400) {
                        lastBadRequest = error;
                        continue;
                    }
                    throw error;
                }
            }

            if (lastBadRequest) throw lastBadRequest;
            throw new Error('Unsupported request format.');
        } catch (error) {
            console.error('PresentationService: Create presentation error:', error);
            this.handleError(error, 'create presentation');
            throw error;
        }
    }

    /**
     * Get presentation details by ID
     */
    async getPresentation(id: string): Promise<Presentation> {
        try {
            return await presentationApi.getPresentation(id);
        } catch (error) {
            this.handleError(error, 'get presentation');
            throw error;
        }
    }

    generateShareLink(id: string): string {
        return generateShareLink(id);
    }

    generateShareCode(id: string): string {
        return generateShareCode(id);
    }

    private handleError(error: any, context: string) {
        if (error instanceof ApiError) {
            if (error.status === 401) throw new Error('Authentication expired.');
            if (error.status === 404) throw new Error(`${context} not found.`);
            if (error.status === -1) throw new Error('Network error.');
            if (error.status === 400 && error.body?.errors) {
                const msg = Object.entries(error.body.errors)
                    .map(([f, e]) => `${f}: ${Array.isArray(e) ? e.join(', ') : e}`)
                    .join('; ');
                throw new Error(`Validation failed: ${msg}`);
            }
            throw new Error(error.body?.detail || error.body?.error || `Failed to ${context.toLowerCase()}`);
        }
    }
}

export const presentationService = new PresentationService();
export * from './presentationUtils';
