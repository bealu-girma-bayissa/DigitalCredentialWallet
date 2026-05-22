import { baseClient } from '@/core/api';

export interface IssuanceRequest {
    id: string;
    credential_type_id: string;
    credential_type_name?: string;
    holder_did: string;
    status: 'pending' | 'issued' | 'failed' | string;
    created_at: string;
    issued_at?: string;
    error?: string;
}

export interface CreateIssuancePayload {
    credential_type_id: string;
    holder_did: string;
    claims: Record<string, unknown>;
}

export interface RevokeCredentialPayload {
    credential_id: string;
    reason?: string;
}

export interface CredentialRevocation {
    id: string;
    credential_id: string;
    revoked_at: string;
    reason?: string;
}

export class IssuanceApi {
    /**
     * Create an issuance request
     */
    async createIssuance(payload: CreateIssuancePayload): Promise<IssuanceRequest> {
        try {
            const response = await baseClient.post<IssuanceRequest>('/issuer/credentials/issue/', payload);
            return response.data;
        } catch (error) {
            console.error('[IssuanceApi] Error creating issuance:', error);
            throw error;
        }
    }

    /**
     * List issuance requests
     */
    async listIssuances(page: number = 1, pageSize: number = 50): Promise<{ issuances: IssuanceRequest[]; hasMore: boolean; total?: number }> {
        try {
            const response = await baseClient.get<any>(
                `/issuer/credentials/?page=${page}&page_size=${pageSize}`
            );
            const data = response.data;

            if (data && typeof data === 'object') {
                if ('results' in data && Array.isArray(data.results)) {
                    return {
                        issuances: data.results,
                        hasMore: !!data.next,
                        total: data.count,
                    };
                }
                if ('data' in data && Array.isArray(data.data)) {
                    return {
                        issuances: data.data,
                        hasMore: data.has_more || false,
                        total: data.total,
                    };
                }
            }

            if (Array.isArray(data)) {
                return {
                    issuances: data,
                    hasMore: false,
                    total: data.length,
                };
            }

            throw new Error('Invalid response format');
        } catch (error) {
            console.warn('[IssuanceApi] Error listing issuances:', error);
            return { issuances: [], hasMore: false };
        }
    }

    /**
     * Get issuance details
     */
    async getIssuance(id: string): Promise<IssuanceRequest> {
        try {
            const response = await baseClient.get<IssuanceRequest>(`/issuer/credentials/${id}/`);
            return response.data;
        } catch (error) {
            console.error('[IssuanceApi] Error fetching issuance:', error);
            throw error;
        }
    }

    /**
     * Revoke a credential
     */
    async revokeCredential(payload: RevokeCredentialPayload): Promise<CredentialRevocation> {
        try {
            const response = await baseClient.post<CredentialRevocation>(
                `/issuer/credentials/${payload.credential_id}/revoke/`,
                { reason: payload.reason }
            );
            return response.data;
        } catch (error) {
            console.error('[IssuanceApi] Error revoking credential:', error);
            throw error;
        }
    }

    /**
     * List revocations
     */
    async listRevocations(page: number = 1, pageSize: number = 50): Promise<{ revocations: CredentialRevocation[]; hasMore: boolean; total?: number }> {
        try {
            const response = await baseClient.get<any>(
                `/credentials/revocations/?page=${page}&page_size=${pageSize}`
            );
            const data = response.data;

            if (data && typeof data === 'object') {
                if ('results' in data && Array.isArray(data.results)) {
                    return {
                        revocations: data.results,
                        hasMore: !!data.next,
                        total: data.count,
                    };
                }
                if ('data' in data && Array.isArray(data.data)) {
                    return {
                        revocations: data.data,
                        hasMore: data.has_more || false,
                        total: data.total,
                    };
                }
            }

            if (Array.isArray(data)) {
                return {
                    revocations: data,
                    hasMore: false,
                    total: data.length,
                };
            }

            throw new Error('Invalid response format');
        } catch (error) {
            console.warn('[IssuanceApi] Error listing revocations:', error);
            return { revocations: [], hasMore: false };
        }
    }

    /**
     * Get status lists
     */
    async listStatusLists(page: number = 1, pageSize: number = 50): Promise<{ statusLists: any[]; hasMore: boolean; total?: number }> {
        try {
            const response = await baseClient.get<any>(
                `/status-lists/?page=${page}&page_size=${pageSize}`
            );
            const data = response.data;

            if (data && typeof data === 'object') {
                if ('results' in data && Array.isArray(data.results)) {
                    return {
                        statusLists: data.results,
                        hasMore: !!data.next,
                        total: data.count,
                    };
                }
                if ('data' in data && Array.isArray(data.data)) {
                    return {
                        statusLists: data.data,
                        hasMore: data.has_more || false,
                        total: data.total,
                    };
                }
            }

            if (Array.isArray(data)) {
                return {
                    statusLists: data,
                    hasMore: false,
                    total: data.length,
                };
            }

            throw new Error('Invalid response format');
        } catch (error) {
            console.warn('[IssuanceApi] Error listing status lists:', error);
            return { statusLists: [], hasMore: false };
        }
    }
}

export const issuanceApi = new IssuanceApi();
