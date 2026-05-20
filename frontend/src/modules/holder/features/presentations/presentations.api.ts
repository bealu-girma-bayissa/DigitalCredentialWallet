import { baseClient } from '@/core/api';

export interface CreatePresentationRequest {
    credential_id?: string;
    credential_ids?: string[];
    disclosed_claims?: Record<string, unknown> | string[];
    verifier_org_id?: string;
    verification_request_id?: string;
}

export interface Presentation {
    id: string;
    credential_id?: string;
    credential_ids?: string[];
    status: 'pending' | 'verified' | 'failed' | 'expired' | string;
    created_at: string;
    disclosed_claims?: Record<string, unknown>;
    verifier_org_name?: string;
    verification_result?: {
        is_valid: boolean;
        verified_at?: string;
        error?: string;
    };
}

export class PresentationApi {
    /**
     * List all presentations for the authenticated user
     */
    async listPresentations(): Promise<Presentation[]> {
        try {
            const response = await baseClient.get<any>('/presentations/');
            const data = response.data;
            return Array.isArray(data) ? data : (data.results || data.data || []);
        } catch (error) {
            console.warn('[PresentationApi] Error listing presentations:', error);
            return [];
        }
    }

    /**
     * List presentation history with pagination
     */
    async listPresentationHistory(page: number = 1, pageSize: number = 50): Promise<{ presentations: Presentation[]; hasMore: boolean; total?: number }> {
        try {
            const response = await baseClient.get<any>(
                `/presentations/?page=${page}&page_size=${pageSize}`
            );
            const data = response.data;

            if (data && typeof data === 'object') {
                if ('results' in data && Array.isArray(data.results)) {
                    return {
                        presentations: data.results,
                        hasMore: !!data.next,
                        total: data.count,
                    };
                }
                if ('data' in data && Array.isArray(data.data)) {
                    return {
                        presentations: data.data,
                        hasMore: data.has_more || false,
                        total: data.total,
                    };
                }
            }

            if (Array.isArray(data)) {
                return {
                    presentations: data,
                    hasMore: false,
                    total: data.length,
                };
            }

            throw new Error('Invalid response format');
        } catch (error) {
            console.warn('[PresentationApi] Error listing presentation history:', error);
            return { presentations: [], hasMore: false };
        }
    }

    /**
     * Create a new presentation with selective disclosure
     */
    async createPresentation(payload: CreatePresentationRequest): Promise<Presentation> {
        try {
            const response = await baseClient.post<Presentation>('/presentations/', payload);
            return response.data;
        } catch (error) {
            console.error('[PresentationApi] Error creating presentation:', error);
            throw error;
        }
    }

    /**
     * Get presentation details by ID
     */
    async getPresentation(id: string): Promise<Presentation> {
        try {
            const response = await baseClient.get<Presentation>(`/presentations/${id}/`);
            return response.data;
        } catch (error) {
            console.error('[PresentationApi] Error fetching presentation:', error);
            throw error;
        }
    }

    /**
     * Get verification result for a presentation
     */
    async getVerificationResult(presentationId: string): Promise<any> {
        try {
            const response = await baseClient.get<any>(`/presentations/${presentationId}/verification-result/`);
            return response.data;
        } catch (error) {
            console.warn('[PresentationApi] Error fetching verification result:', error);
            return null;
        }
    }
}

export const presentationApi = new PresentationApi();
