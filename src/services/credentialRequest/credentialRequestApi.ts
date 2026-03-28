import { ApiClient } from '../api/client';
import { getApiConfig } from '../api/config';
import type { CredentialRequest } from '../api/types';
import { authService } from '../auth';

class CredentialRequestApi {
    private apiClient: ApiClient;

    constructor() {
        const config = getApiConfig();
        this.apiClient = new ApiClient(config);
    }

    private async getToken(): Promise<string> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        return token;
    }

    async listRequests(): Promise<CredentialRequest[]> {
        const token = await this.getToken();
        const response = await this.apiClient.get<CredentialRequest[] | { results?: CredentialRequest[]; data?: CredentialRequest[] }>('/credentials/requests/', token);

        if (Array.isArray(response)) return response;
        if (response && typeof response === 'object') {
            if ('results' in response && Array.isArray(response.results)) return response.results;
            if ('data' in response && Array.isArray(response.data)) return response.data;
        }
        return [];
    }

    async createRequest(orgId: string, typeId: string, data: Record<string, unknown>): Promise<CredentialRequest> {
        const token = await this.getToken();
        return await this.apiClient.post<CredentialRequest>(
            '/credentials/requests/',
            { organization_id: orgId, credential_type_id: typeId, request_data: data },
            token
        );
    }

    async getRequest(id: string): Promise<CredentialRequest> {
        const token = await this.getToken();
        return await this.apiClient.get<CredentialRequest>(`/credentials/requests/${id}/`, token);
    }
}

export const credentialRequestApi = new CredentialRequestApi();
