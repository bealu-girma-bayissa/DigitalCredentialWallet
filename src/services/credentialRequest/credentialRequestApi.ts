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
        
        // Prioritize the holder-namespaced requests endpoint.
        const paths = [
            '/holder/requests/',             // Primary endpoint
            '/credentials/requests/',        // Standard list fallback
        ];
        
        for (const path of paths) {
            try {
                const response = await this.apiClient.get<any>(path, token);
                if (response) {
                    if (Array.isArray(response)) return response;
                    if (typeof response === 'object') {
                        if ('results' in response && Array.isArray(response.results)) return response.results;
                        if ('data' in response && Array.isArray(response.data)) return response.data;
                    }
                }
            } catch (error) {
                // Ignore 404/405 during polling but log others
                if (error instanceof Error && !error.message.includes('404') && !error.message.includes('405')) {
                    console.warn(`[CredentialRequestApi] Unexpected error at ${path}:`, error.message);
                }
            }
        }

        return [];
    }

    async createRequest(
        orgId: string,
        typeId: string,
        optionId?: string,
        claims: Record<string, any> = {},
        method: 'form' | 'qr' = 'form'
    ): Promise<CredentialRequest> {
        const token = await this.getToken();
        
        // Match EXACT backend expectation from instructions:
        // POST /api/holder/requests/
        // Body: { organization_id, type_id, option_id, data }
        return await this.apiClient.post<CredentialRequest>('/holder/requests/', {
            organization_id: orgId,
            type_id: typeId,
            option_id: optionId,
            data: claims, // Guide specifies "data" field for the claims
        }, token);
    }

    async getRequest(id: string): Promise<CredentialRequest> {
        const token = await this.getToken();
        try {
            return await this.apiClient.get<CredentialRequest>(`/holder/requests/${id}/`, token);
        } catch {
            return await this.apiClient.get<CredentialRequest>(`/credentials/requests/${id}/`, token);
        }
    }
}

export const credentialRequestApi = new CredentialRequestApi();
