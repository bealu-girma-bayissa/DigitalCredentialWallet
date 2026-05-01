import { ApiClient } from '../api/client';
import { getApiConfig } from '../api/config';
import type { DIDSummary as DID } from '../api/types';
import { authService } from '../auth';

class DIDApi {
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

    async listDIDs(): Promise<DID[]> {
        const token = await this.getToken();
        return await this.apiClient.get<DID[]>('/identity/dids/', token);
    }

    async getDID(id: string): Promise<DID> {
        const token = await this.getToken();
        return await this.apiClient.get<DID>(`/identity/dids/${id}/`, token);
    }
}

export const didApi = new DIDApi();
