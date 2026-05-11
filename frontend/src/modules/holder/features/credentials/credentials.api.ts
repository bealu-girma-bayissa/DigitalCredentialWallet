import { baseClient } from '@/core/api';
import { authService } from '@/core/auth/authService';
import type { 
    HolderCredentialSummary, HolderCredentialDetail, HolderCredentialRender,
    HolderCredentialRequestPayload, HolderRequestCatalogResponse, 
    OrganizationType, OrganizationSummary, CredentialType, CredentialSchema, CredentialStatus
} from './credentials.types';

// Mock HolderAuth if not present
const HolderAuth = {
    ensureAccessToken: async () => {
        // Assume authService handles token validity
        return;
    }
};

const ErrorService = {
    toUserFriendlyError: (error: any, context: string) => {
        return { type: 'api_error', message: error.message || 'An error occurred' };
    }
};

function buildHolderRequestPayload(payload: HolderCredentialRequestPayload): Record<string, unknown> {
    const normalized: Record<string, unknown> = {
        organization_id: payload.organization_id,
        credential_type_id: payload.credential_type_id,
        submission_method: payload.submission_method ?? 'holder',
        additional_claims: payload.additional_claims ?? {},
    };

    if (payload.credential_option_id && payload.credential_option_id.trim().length > 0) {
        normalized.credential_option_id = payload.credential_option_id;
    }

    return normalized;
}

export class CredentialApi {
    async listCredentials(status?: CredentialStatus, page: number = 1, pageSize: number = 50): Promise<{ credentials: any[]; hasMore: boolean; total?: number }> {
        const token = localStorage.getItem('authToken') || localStorage.getItem('auth_token');
        if (!token) {
          console.debug('[CredentialApi] No token available - offline or not authenticated');
          return { credentials: [], hasMore: false };
        }

        const statusParam = status ? `status=${status}&` : '';
        const paginationParams = `page=${page}&page_size=${pageSize}`;

        const endpoints = [
            `/holder/credentials/?${statusParam}${paginationParams}`
        ];

        for (const path of endpoints) {
            try {
                const response = await baseClient.get<any>(path);
                const data = response.data;

                // Handle paginated response
                if (data && typeof data === 'object') {
                    if ('results' in data && Array.isArray(data.results)) {
                        return {
                            credentials: data.results,
                            hasMore: !!data.next,
                            total: data.count,
                        };
                    }
                    if ('data' in data && Array.isArray(data.data)) {
                        return {
                            credentials: data.data,
                            hasMore: data.has_more || false,
                            total: data.total,
                        };
                    }
                }

                // Handle non-paginated response (backward compatibility)
                if (Array.isArray(data)) {
                    return {
                        credentials: data,
                        hasMore: false,
                        total: data.length,
                    };
                }
            } catch (error) {
                const friendly = ErrorService.toUserFriendlyError(error, `listCredentials path ${path}`);
                if (friendly.type !== 'offline' && friendly.type !== 'network') {
                  console.warn(`[CredentialApi] Path ${path} failed:`, friendly.message);
                }
            }
        }

        return { credentials: [], hasMore: false };
    }

    async getCredential(id: string): Promise<any> {
        try {
            const response = await baseClient.get(`/holder/credentials/${id}/`);
            return response.data;
        } catch (error) {
            const friendly = ErrorService.toUserFriendlyError(error, `getCredential ${id}`);
            if (friendly.type !== 'offline' && friendly.type !== 'network') {
                console.warn(`[CredentialApi] Failed to fetch credential ${id}:`, friendly.message);
            }
            return null;
        }
    }

    async listCredentialTypes(organizationType?: string): Promise<CredentialType[]> {
        const path = organizationType
            ? `/issuer/credential-types/?organization_type=${organizationType}`
            : '/issuer/credential-types/';

        try {
            const response = await baseClient.get<any>(path);
            const data = response.data;
            return Array.isArray(data) ? data : (data.results || []);
        } catch (error) {
            const friendly = ErrorService.toUserFriendlyError(error, `listCredentialTypes ${path}`);
            if (friendly.type !== 'offline' && friendly.type !== 'network') {
                console.warn('[CredentialApi] Error listing credential types:', friendly.message);
            }
            try {
                const fallbackPath = '/credentials/types/';
                const legacyResponse = await baseClient.get<any>(fallbackPath);
                const data = legacyResponse.data;
                return Array.isArray(data) ? data : (data.results || []);
            } catch (fallbackError) {
                console.debug('[CredentialApi] Fallback credential types fetch failed');
                return [];
            }
        }
    }

    async getCredentialOptions(typeId: string): Promise<any[]> {
        try {
            const response = await baseClient.get<any>(`/issuer/credential-types/${typeId}/options/`);
            const data = response.data;
            return Array.isArray(data) ? data : (data.results || []);
        } catch (error) {
            const friendly = ErrorService.toUserFriendlyError(error, `getCredentialOptions ${typeId}`);
            if (friendly.type !== 'offline' && friendly.type !== 'network') {
                console.warn('[CredentialApi] Error listing options:', friendly.message);
            }
            return [];
        }
    }

    async getActiveSchema(typeId: string, optionId?: string): Promise<CredentialSchema> {
        console.log('[CredentialApi] Deriving schema from credential types metadata...');
        try {
            const types = await this.listCredentialTypes();
            const type = types.find(t => t.id === typeId);
            
            if (type && (type as any).schema_json) {
                return {
                    id: typeId,
                    type_id: typeId,
                    option_id: optionId,
                    fields: (type as any).schema_json.fields || []
                };
            }

            return {
                id: typeId,
                type_id: typeId,
                option_id: optionId,
                fields: []
            };
        } catch (error) {
            console.error('[CredentialApi] Failed to resolve schema:', error);
            return {
                id: typeId,
                type_id: typeId,
                option_id: optionId,
                fields: []
            };
        }
    }

    async createCredentialRequest(data: Record<string, unknown>): Promise<any> {
        try {
            await HolderAuth.ensureAccessToken();
        } catch (error) {
            console.warn('[CredentialApi] Failed to ensure access token:', error);
        }
        
        const response = await baseClient.post('/holder/requests/', data);
        return response.data;
    }

    async createHolderCredentialRequest(payload: HolderCredentialRequestPayload): Promise<{ request_id: string; status: string }> {
        try {
            await HolderAuth.ensureAccessToken();
        } catch (error) {
            console.warn('[CredentialApi] Failed to ensure access token:', error);
        }

        const requestPayload = buildHolderRequestPayload(payload);
        const response = await baseClient.post('/holder/requests/', requestPayload);
        return response.data;
    }

    async getRequestCatalog(params?: { organization_type?: string; organization_id?: string }): Promise<HolderRequestCatalogResponse> {
        try {
            await HolderAuth.ensureAccessToken();
        } catch (error) {
            console.warn('[CredentialApi] Failed to ensure access token:', error);
        }
        
        const query = new URLSearchParams();
        if (params?.organization_type) query.set('organization_type', params.organization_type);
        if (params?.organization_id) query.set('organization_id', params.organization_id);

        const path = query.toString() ? `/holder/request-catalog/?${query.toString()}` : '/holder/request-catalog/';
        const response = await baseClient.get<HolderRequestCatalogResponse>(path);
        return response.data;
    }

    async listHolderCredentials(): Promise<HolderCredentialSummary[]> {
        const response = await baseClient.get<any>('/holder/credentials/');
        const data = response.data;
        if (Array.isArray(data)) return data;
        if (data && typeof data === 'object') {
            if ('results' in data && Array.isArray(data.results)) return data.results;
            if ('data' in data && Array.isArray(data.data)) return data.data;
        }
        return [];
    }

    async getHolderCredential(credentialId: string): Promise<HolderCredentialDetail> {
        const response = await baseClient.get(`/holder/credentials/${credentialId}/`);
        return response.data;
    }

    async getHolderCredentialRender(credentialId: string): Promise<HolderCredentialRender> {
        const response = await baseClient.get(`/holder/credentials/${credentialId}/render/`);
        return response.data;
    }

    async getCredentialDisplay(credentialId: string): Promise<any> {
        const response = await baseClient.get(`/credentials/display/${credentialId}/`);
        return response.data;
    }

    async acceptOffer(offerId: string, holderDid: string): Promise<any> {
        const response = await baseClient.post(
            `/credentials/offers/${offerId}/accept/`, 
            { holder_did: holderDid }
        );
        return response.data;
    }

    async deleteCredential(id: string): Promise<{ message: string }> {
        try {
            // Note: Backend does not support credential deletion yet
            // This is a placeholder for future implementation
            console.warn('[CredentialApi] Credential deletion not supported by backend');
            throw new Error('Credential deletion is not supported');
        } catch (error) {
            const friendly = ErrorService.toUserFriendlyError(error, `deleteCredential ${id}`);
            throw new Error(friendly.message);
        }
    }

    async archiveCredential(id: string): Promise<{ message: string }> {
        try {
            // Note: Backend does not support credential archiving yet
            console.warn('[CredentialApi] Credential archiving not supported by backend');
            throw new Error('Credential archiving is not supported');
        } catch (error) {
            const friendly = ErrorService.toUserFriendlyError(error, `archiveCredential ${id}`);
            throw new Error(friendly.message);
        }
    }

    async restoreCredential(id: string): Promise<{ message: string }> {
        try {
            // Note: Backend does not support credential restoration yet
            console.warn('[CredentialApi] Credential restoration not supported by backend');
            throw new Error('Credential restoration is not supported');
        } catch (error) {
            const friendly = ErrorService.toUserFriendlyError(error, `restoreCredential ${id}`);
            throw new Error(friendly.message);
        }
    }

    async getCredentialStats(): Promise<{ total: number; active: number; expired: number; revoked: number }> {
        try {
            // Note: Backend does not support credential stats endpoint yet
            console.warn('[CredentialApi] Credential stats not supported by backend');
            // Return mock data for now
            return { total: 0, active: 0, expired: 0, revoked: 0 };
        } catch (error) {
            const friendly = ErrorService.toUserFriendlyError(error, 'getCredentialStats');
            throw new Error(friendly.message);
        }
    }

    async listOrganizationTypes(): Promise<OrganizationType[]> {
        try {
            await HolderAuth.ensureAccessToken();
        } catch (error) {
            console.warn('[CredentialApi] Failed to ensure access token:', error);
        }
        
        const response = await baseClient.get<any>('/organizations/types/');
        const data = response.data;
        if (Array.isArray(data)) return data;
        if (data && typeof data === 'object') {
            if ('results' in data && Array.isArray(data.results)) return data.results;
        }
        return [];
    }

    async listOrganizations(organizationTypeId: string): Promise<OrganizationSummary[]> {
        try {
            await HolderAuth.ensureAccessToken();
        } catch (error) {
            console.warn('[CredentialApi] Failed to ensure access token:', error);
        }
        
        const response = await baseClient.get<any>(
            `/organizations/?organization_type_id=${organizationTypeId}`
        );
        const data = response.data;
        if (Array.isArray(data)) return data;
        if (data && typeof data === 'object') {
            if ('results' in data && Array.isArray(data.results)) return data.results;
        }
        return [];
    }

    async listCredentialTypesByOrgType(organizationTypeId: string): Promise<any[]> {
        try {
            await HolderAuth.ensureAccessToken();
        } catch (error) {
            console.warn('[CredentialApi] Failed to ensure access token:', error);
        }
        
        // Use issuer credential types endpoint - filters by organization type
        const response = await baseClient.get<any>(
            `/issuer/credential-types/?organization_type=${organizationTypeId}`
        );
        const data = response.data;
        if (Array.isArray(data)) return data;
        if (data && typeof data === 'object') {
            if ('results' in data && Array.isArray(data.results)) return data.results;
        }
        return [];
    }

    /**
     * List presentation history for the authenticated holder
     */
    async listPresentationHistory(page: number = 1, pageSize: number = 50): Promise<{ presentations: any[]; hasMore: boolean; total?: number }> {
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
        } catch (error) {
            const friendly = ErrorService.toUserFriendlyError(error, 'listPresentationHistory');
            if (friendly.type !== 'offline' && friendly.type !== 'network') {
                console.warn('[CredentialApi] Error listing presentations:', friendly.message);
            }
        }

        return { presentations: [], hasMore: false };
    }

    /**
     * Get presentation details by ID
     */
    async getPresentation(presentationId: string): Promise<any> {
        try {
            const response = await baseClient.get(`/presentations/${presentationId}/`);
            return response.data;
        } catch (error) {
            const friendly = ErrorService.toUserFriendlyError(error, `getPresentation ${presentationId}`);
            if (friendly.type !== 'offline' && friendly.type !== 'network') {
                console.warn(`[CredentialApi] Failed to fetch presentation ${presentationId}:`, friendly.message);
            }
            return null;
        }
    }

    /**
     * Get verification result for a presentation
     */
    async getVerificationResult(presentationId: string): Promise<any> {
        try {
            const response = await baseClient.get(`/presentations/${presentationId}/verification-result/`);
            return response.data;
        } catch (error) {
            const friendly = ErrorService.toUserFriendlyError(error, `getVerificationResult ${presentationId}`);
            if (friendly.type !== 'offline' && friendly.type !== 'network') {
                console.warn(`[CredentialApi] Failed to fetch verification result:`, friendly.message);
            }
            return null;
        }
    }
}

export const credentialsApi = new CredentialApi();
