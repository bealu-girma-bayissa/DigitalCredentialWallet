import { ApiError } from '../api/client';
import type { Credential, CredentialStatus } from '../api/types';
import { credentialApi } from './credentialApi';
import { cacheCredentials, getCachedCredentials } from './credentialCache';

class CredentialService {
    /**
     * List credentials from backend API with optional status filter
     */
    async listCredentials(status?: CredentialStatus): Promise<Credential[]> {
        try {
            const credentials = await credentialApi.listCredentials(status);
            if (credentials.length > 0) {
                await cacheCredentials(credentials);
            }
            return credentials;
        } catch (error) {
            console.error('CredentialService: List credentials error:', error);
            if (error instanceof ApiError) {
                if (error.status === -1) return await getCachedCredentials(status);
                if (error.status === 401) throw new Error('Authentication expired.');
                throw new Error(error.body?.detail || 'Failed to list credentials');
            }
            throw error;
        }
    }

    /**
     * Get credential details by ID
     */
    async getCredential(id: string): Promise<Credential> {
        try {
            return await credentialApi.getCredential(id);
        } catch (error) {
            this.handleError(error, 'Get credential');
            throw error;
        }
    }

    /**
     * List organization types
     */
    async listOrganizationTypes(): Promise<any[]> {
        try {
            return await credentialApi.listOrganizationTypes();
        } catch (error) {
            this.handleError(error, 'List organization types');
            return [];
        }
    }

    /**
     * List organizations
     */
    async listOrganizations(typeId?: string): Promise<any[]> {
        try {
            return await credentialApi.listOrganizations(typeId);
        } catch (error) {
            this.handleError(error, 'List organizations');
            return [];
        }
    }

    /**
     * List credential types
     */
    async listCredentialTypes(typeId?: string): Promise<any[]> {
        try {
            return await credentialApi.listCredentialTypes(typeId);
        } catch (error) {
            this.handleError(error, 'List credential types');
            return [];
        }
    }

    private handleError(error: any, context: string) {
        if (error instanceof ApiError) {
            if (error.status === 401) throw new Error('Authentication expired.');
            if (error.status === 404) throw new Error(`${context} not found.`);
            if (error.status === -1) throw new Error('Network error.');
            throw new Error(error.body?.detail || `Failed to ${context.toLowerCase()}`);
        }
    }
}

export const credentialService = new CredentialService();
