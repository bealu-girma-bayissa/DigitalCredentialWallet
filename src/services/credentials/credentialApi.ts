import { ApiClient } from '../api/client';
import { getApiConfig } from '../api/config';
import type { Credential, CredentialStatus } from '../api/types';
import { authService } from '../auth';

class CredentialApi {
    private apiClient: ApiClient;

    constructor() {
        const config = getApiConfig();
        this.apiClient = new ApiClient(config);
    }

    async listCredentials(status?: CredentialStatus): Promise<Credential[]> {
        const token = await authService.getToken();
        if (!token) return [];

        const path = status ? `/credentials/?status=${status}` : '/credentials/';
        const response = await this.apiClient.get<Credential[] | { results?: Credential[]; data?: Credential[] }>(path, token);

        if (Array.isArray(response)) return response;
        if (response && typeof response === 'object') {
            if ('results' in response && Array.isArray(response.results)) return response.results;
            if ('data' in response && Array.isArray(response.data)) return response.data;
        }
        return [];
    }

    async getCredential(id: string): Promise<Credential> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        return await this.apiClient.get<Credential>(`/credentials/${id}/`, token);
    }

    async listOrganizationTypes(): Promise<any[]> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        const response = await this.apiClient.get<any>('/organizations/types/?is_active=true', token);

        if (Array.isArray(response)) return response;
        if (response && typeof response === 'object') {
            if ('results' in response && Array.isArray(response.results)) return response.results;
            if ('data' in response && Array.isArray(response.data)) return response.data;
        }
        return [];
    }

    async listOrganizations(typeId?: string): Promise<any[]> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        const path = typeId ? `/organizations/?organization_type_id=${typeId}&is_active=true` : '/organizations/?is_active=true';
        const response = await this.apiClient.get<any>(path, token);

        if (Array.isArray(response)) return response;
        if (response && typeof response === 'object') {
            if ('results' in response && Array.isArray(response.results)) return response.results;
            if ('data' in response && Array.isArray(response.data)) return response.data;
        }
        return [];
    }

    async listCredentialTypes(typeId?: string): Promise<any[]> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        const path = typeId ? `/credentials/types/?organization_type_id=${typeId}` : '/credentials/types/';
        const response = await this.apiClient.get<any>(path, token);

        if (Array.isArray(response)) return response;
        if (response && typeof response === 'object') {
            if ('results' in response && Array.isArray(response.results)) return response.results;
            if ('data' in response && Array.isArray(response.data)) return response.data;
        }
        return [];
    }

    /**
     * Accepts a credential offer from the issuer.
     * Returns the signed JWT and rendering metadata.
     */
    async acceptOffer(offerId: string, holderDid: string): Promise<any> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        
        return await this.apiClient.post<any>(
            `/credentials/requests/${offerId}/approve/`, // Aligning with the request lifecycle logic
            { holder_did: holderDid },
            token
        );
    }

    /**
     * Discovery - Gets fields for a specific credential type.
     */
    async getCredentialSchemaFields(typeId: string): Promise<any> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        return await this.apiClient.get<any>(`/credentials/schemas/${typeId}/fields/`, token);
    }

    /**
     * Retrieval - Gets a holder-friendly display representation of a credential.
     */
    async getHolderFriendlyDisplay(credentialId: string): Promise<any> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        return await this.apiClient.get<any>(`/credentials/display/${credentialId}/`, token);
    }
}

export const credentialApi = new CredentialApi();

