import { baseClient } from '@/core/api';

export interface VerificationRequest {
    id: string;
    verifier_org_id: string;
    verifier_org_name?: string;
    required_claims?: string[];
    purpose?: string;
    expires_at?: string;
    created_at: string;
    status: 'pending' | 'completed' | 'expired' | string;
}

export interface CreateVerificationRequestPayload {
    required_claims?: string[];
    purpose?: string;
    expires_in_minutes?: number;
}

export interface VerificationResult {
    id: string;
    presentation_id: string;
    verification_request_id: string;
    is_valid: boolean;
    verified_at: string;
    error?: string;
    credential_type?: string;
    holder_did?: string;
    disclosed_claims?: Record<string, unknown>;
}

export class VerificationApi {
    /**
     * Create a verification request
     */
    async createVerificationRequest(payload: CreateVerificationRequestPayload): Promise<VerificationRequest> {
        try {
            const response = await baseClient.post<VerificationRequest>('/verifications/requests/', payload);
            return response.data;
        } catch (error) {
            console.error('[VerificationApi] Error creating verification request:', error);
            throw error;
        }
    }

    /**
     * List verification requests
     */
    async listVerificationRequests(page: number = 1, pageSize: number = 50): Promise<{ requests: VerificationRequest[]; hasMore: boolean; total?: number }> {
        try {
            const response = await baseClient.get<any>(
                `/verifications/requests/?page=${page}&page_size=${pageSize}`
            );
            const data = response.data;

            if (data && typeof data === 'object') {
                if ('results' in data && Array.isArray(data.results)) {
                    return {
                        requests: data.results,
                        hasMore: !!data.next,
                        total: data.count,
                    };
                }
                if ('data' in data && Array.isArray(data.data)) {
                    return {
                        requests: data.data,
                        hasMore: data.has_more || false,
                        total: data.total,
                    };
                }
            }

            if (Array.isArray(data)) {
                return {
                    requests: data,
                    hasMore: false,
                    total: data.length,
                };
            }

            throw new Error('Invalid response format');
        } catch (error) {
            console.warn('[VerificationApi] Error listing verification requests:', error);
            return { requests: [], hasMore: false };
        }
    }

    /**
     * Get verification request details
     */
    async getVerificationRequest(id: string): Promise<VerificationRequest> {
        try {
            const response = await baseClient.get<VerificationRequest>(`/verifications/requests/${id}/`);
            return response.data;
        } catch (error) {
            console.error('[VerificationApi] Error fetching verification request:', error);
            throw error;
        }
    }

    /**
     * List verification results
     */
    async listVerificationResults(page: number = 1, pageSize: number = 50): Promise<{ results: VerificationResult[]; hasMore: boolean; total?: number }> {
        try {
            const response = await baseClient.get<any>(
                `/verifications/results/?page=${page}&page_size=${pageSize}`
            );
            const data = response.data;

            if (data && typeof data === 'object') {
                if ('results' in data && Array.isArray(data.results)) {
                    return {
                        results: data.results,
                        hasMore: !!data.next,
                        total: data.count,
                    };
                }
                if ('data' in data && Array.isArray(data.data)) {
                    return {
                        results: data.data,
                        hasMore: data.has_more || false,
                        total: data.total,
                    };
                }
            }

            if (Array.isArray(data)) {
                return {
                    results: data,
                    hasMore: false,
                    total: data.length,
                };
            }

            throw new Error('Invalid response format');
        } catch (error) {
            console.warn('[VerificationApi] Error listing verification results:', error);
            return { results: [], hasMore: false };
        }
    }

    /**
     * Get verification result details
     */
    async getVerificationResult(id: string): Promise<VerificationResult> {
        try {
            const response = await baseClient.get<VerificationResult>(`/verifications/results/${id}/`);
            return response.data;
        } catch (error) {
            console.error('[VerificationApi] Error fetching verification result:', error);
            throw error;
        }
    }

    /**
     * Verify a presentation
     */
    async verifyPresentation(presentationId: string): Promise<VerificationResult> {
        try {
            const response = await baseClient.post<VerificationResult>(
                `/presentations/${presentationId}/verify/`,
                {}
            );
            return response.data;
        } catch (error) {
            console.error('[VerificationApi] Error verifying presentation:', error);
            throw error;
        }
    }
}

export const verificationApi = new VerificationApi();
