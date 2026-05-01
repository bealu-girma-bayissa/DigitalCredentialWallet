import { ApiClient } from '../api/client';
import { getApiConfig } from '../api/config';
import type { CreatePresentationRequest, Presentation } from '../api/types';
import { authService } from '../auth';
import { requireOnline } from '../connectivity';

class PresentationApi {
    private apiClient: ApiClient;

    constructor() {
        const config = getApiConfig();
        this.apiClient = new ApiClient(config);
    }

    async listPresentations(): Promise<Presentation[]> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        return await this.apiClient.get<Presentation[]>('/verifications/presentations/', token);
    }

    async postPresentation(payload: CreatePresentationRequest): Promise<Presentation> {
        // Check if online - sharing requires internet
        await requireOnline('Credential sharing');
        
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        return await this.apiClient.post<Presentation>('/verifications/presentations/', payload, token);
    }

    async getPresentation(id: string): Promise<Presentation> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        return await this.apiClient.get<Presentation>(`/verifications/presentations/${id}/`, token);
    }
}

export const presentationApi = new PresentationApi();
