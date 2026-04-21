import { ApiError } from '../api/client';
import type { HolderRequestHistoryItem } from '../api/types';
import { credentialRequestApi } from './credentialRequestApi';
import { ErrorService } from '../errorHandling/errorService';

class CredentialRequestService {
    /**
     * List all credential requests
     */
    async listRequests() {
        try {
            return await credentialRequestApi.listRequests();
        } catch (error) {
            // Silent error handling - don't expose technical details
            // Caller should use error context to show friendly message if needed
            return [];
        }
    }

    async listRequestHistory(): Promise<HolderRequestHistoryItem[]> {
        try {
            return await credentialRequestApi.listRequestHistory();
        } catch (error) {
            // Silent error handling - don't expose technical details
            return [];
        }
    }

    /**
     * Create a new credential request
     */
    async createRequest(
        organizationId: string,
        credentialTypeId: string,
        credentialOptionId?: string,
        additionalClaims: Record<string, unknown> = {}
    ) {
        try {
            return await credentialRequestApi.createRequest(
                organizationId,
                credentialTypeId,
                credentialOptionId,
                additionalClaims
            );
        } catch (error) {
            // Throw error for caller to handle with error context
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
            // Throw error for caller to handle with error context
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
