import { ApiError } from '../api/client';
import { credentialRequestApi } from './credentialRequestApi';
import type { HolderRequestHistoryItem } from '../api/types';

class CredentialRequestService {
    /**
     * List all credential requests
     */
    async listRequests() {
        try {
            return await credentialRequestApi.listRequests();
        } catch (error) {
            console.error('CredentialRequestService: List requests error:', error);
            this.handleError(error, 'list credential requests');
            throw error;
        }
    }

    async listRequestHistory(): Promise<HolderRequestHistoryItem[]> {
        try {
            return await credentialRequestApi.listRequestHistory();
        } catch (error) {
            console.error('CredentialRequestService: List request history error:', error);
            this.handleError(error, 'list request history');
            throw error;
        }
    }

    /**
     * Create a new credential request
     */
    async createRequest(
        organizationId: string,
        credentialTypeId: string,
        credentialOptionId?: string,
        additionalClaims: Record<string, unknown> = {},
        submissionMethod: 'holder' | 'form' = 'holder'
    ) {
        try {
            return await credentialRequestApi.createRequest(
                organizationId,
                credentialTypeId,
                credentialOptionId,
                additionalClaims,
                submissionMethod
            );
        } catch (error) {
            console.error('CredentialRequestService: Create request error:', error);
            this.handleError(error, 'create credential request');
            throw error;
        }
    }

    /**
     * Get credential request details by ID
     */
    async getRequest(id: string) {
        try {
            return await credentialRequestApi.getRequest(id);
        } catch (error) {
            console.error('CredentialRequestService: Get request error:', error);
            this.handleError(error, 'get credential request');
            throw error;
        }
    }

    private handleError(error: any, context: string) {
        if (error instanceof ApiError) {
            if (error.status === 401) throw new Error('Authentication expired. Please login again.');
            if (error.status === 404) throw new Error('Credential request not found.');
            if (error.status === -1) throw new Error('Network error. Please check your connection.');
            if (error.status === 400 && error.body?.errors) {
                const messages = Object.entries(error.body.errors)
                    .map(([field, errors]) => `${field}: ${Array.isArray(errors) ? errors.join(', ') : errors}`)
                    .join('; ');
                throw new Error(`Validation failed: ${messages}`);
            }
            throw new Error(error.body?.detail || `Failed to ${context}`);
        }
    }
}

export const credentialRequestService = new CredentialRequestService();
