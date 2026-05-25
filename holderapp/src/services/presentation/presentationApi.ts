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
        return await this.apiClient.get<Presentation[]>('/verification/presentations/', token);
    }

    async listPresentationHistory(page: number = 1, pageSize: number = 50): Promise<{ presentations: Presentation[]; hasMore: boolean; total?: number }> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        
        const response = await this.apiClient.get<any>(
            `/verification/presentations/?page=${page}&page_size=${pageSize}`,
            token
        );

        if (response && typeof response === 'object') {
            if ('results' in response && Array.isArray(response.results)) {
                return {
                    presentations: response.results,
                    hasMore: !!response.next,
                    total: response.count,
                };
            }
            if ('data' in response && Array.isArray(response.data)) {
                return {
                    presentations: response.data,
                    hasMore: response.has_more || false,
                    total: response.total,
                };
            }
        }

        if (Array.isArray(response)) {
            return {
                presentations: response,
                hasMore: false,
                total: response.length,
            };
        }

        throw new Error('Invalid response format');
    }

    async postPresentation(payload: CreatePresentationRequest): Promise<Presentation> {
        // Check if online - sharing requires internet
        await requireOnline('Credential sharing');
        
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        return await this.apiClient.post<Presentation>('/verification/presentations/', payload, token);
    }

    async getPresentation(id: string): Promise<Presentation> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        return await this.apiClient.get<Presentation>(`/verification/presentations/${id}/`, token);
    }

    async getVerificationResult(presentationId: string): Promise<any> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        return await this.apiClient.get<any>(`/verification/presentations/${presentationId}/verification-result/`, token);
    }

    async verifyPresentation(presentationId: string): Promise<any> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        return await this.apiClient.get<any>(`/verification/verify/${presentationId}/`, token);
    }
}

export const presentationApi = new PresentationApi();
