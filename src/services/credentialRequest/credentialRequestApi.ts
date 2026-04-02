import { ApiClient } from '../api/client';
import { ApiError } from '../api/client';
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
        let response: CredentialRequest[] | { results?: CredentialRequest[]; data?: CredentialRequest[] } | null = null;

        try {
            response = await this.apiClient.get<CredentialRequest[] | { results?: CredentialRequest[]; data?: CredentialRequest[] }>('/holder/requests/', token);
        } catch (error) {
            // Some backends expose only request creation for holders (POST) and not list retrieval.
            // In that case, fall back to legacy endpoint and finally return an empty list.
            if (error instanceof ApiError && (error.status === 404 || error.status === 405 || error.status === 403)) {
                try {
                    response = await this.apiClient.get<CredentialRequest[] | { results?: CredentialRequest[]; data?: CredentialRequest[] }>('/credentials/requests/', token);
                } catch (fallbackError) {
                    if (fallbackError instanceof ApiError && (fallbackError.status === 404 || fallbackError.status === 405 || fallbackError.status === 403)) {
                        return [];
                    }
                    throw fallbackError;
                }
            } else if (error instanceof ApiError && error.status === -1) {
                // Offline/network issue: keep UI usable with empty pending-requests list.
                return [];
            } else {
                throw error;
            }
        }

        if (!response) return [];

        if (Array.isArray(response)) return response;
        if (response && typeof response === 'object') {
            if ('results' in response && Array.isArray(response.results)) return response.results;
            if ('data' in response && Array.isArray(response.data)) return response.data;
        }
        return [];
    }

    async createRequest(orgId: string, typeId: string, data: Record<string, unknown>): Promise<CredentialRequest> {
        const token = await this.getToken();
        return await this.apiClient.post<CredentialRequest>('/holder/requests/', {
            organization_id: orgId,
            type_id: typeId,
            data,
        }, token);
    }

    async getRequest(id: string): Promise<CredentialRequest> {
        const token = await this.getToken();
        return await this.apiClient.get<CredentialRequest>(`/credentials/requests/${id}/`, token);
    }
}

export const credentialRequestApi = new CredentialRequestApi();
