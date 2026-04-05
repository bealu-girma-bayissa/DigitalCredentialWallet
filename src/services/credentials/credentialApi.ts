import { CredentialSchema, CredentialType } from '@/src/types/credential';
import { ApiClient } from '../api/client';
import { getApiConfig } from '../api/config';
import type { CredentialStatus, OrganizationSummary, OrganizationType } from '../api/types';
import { authService } from '../auth';

export interface HolderCredentialSummary {
    credential_id: string;
    type: string;
    option?: string;
    issued_at: string;
    status: 'active' | 'revoked' | 'expired' | string;
}

export interface HolderCredentialDetail {
    credential_id: string;
    claims: Record<string, string | number | boolean>;
    rendered_svg?: string;
    template_used?: {
        type?: string;
        option?: string;
        version?: string;
    };
    issued_at: string;
    status: 'active' | 'revoked' | 'expired' | string;
}

export interface HolderCredentialRender {
    credential_id: string;
    svg: string;
}

export interface HolderCredentialRequestPayload {
    organization_id: string;
    credential_type_id: string;
    credential_option_id?: string;
    submission_method: 'holder' | 'form';
    additional_claims: Record<string, unknown>;
}

export interface HolderRequestCatalogOption {
    id: string;
    name: string;
    code?: string;
    display_order?: number;
}

export interface HolderRequestCatalogCredentialType {
    id: string;
    name: string;
    description?: string;
    format?: string;
    allowed_organization_type?: string;
    issuing_organization_id?: string;
    options?: HolderRequestCatalogOption[];
}

export interface HolderRequestCatalogOrganization {
    id: string;
    name: string;
    organization_did?: string;
    credential_types?: HolderRequestCatalogCredentialType[];
}

export interface HolderRequestCatalogOrganizationType {
    id: string;
    name: string;
    description?: string;
    organizations?: HolderRequestCatalogOrganization[];
}

export interface HolderRequestCatalogResponse {
    organization_types: HolderRequestCatalogOrganizationType[];
    credential_types: HolderRequestCatalogCredentialType[];
}

class CredentialApi {
    private apiClient: ApiClient;

    constructor() {
        const config = getApiConfig();
        this.apiClient = new ApiClient(config);
    }

    async listCredentials(status?: CredentialStatus): Promise<any[]> {
        const token = await authService.getToken();
        if (!token) return [];

        const endpoints = status 
            ? [`/credentials/holder/credentials/?status=${status}`, `/credentials/?status=${status}`]
            : ['/credentials/holder/credentials/', '/credentials/'];

        for (const path of endpoints) {
            try {
                const response = await this.apiClient.get<any>(path, token);
                if (Array.isArray(response)) return response;
                if (response && typeof response === 'object') {
                    if ('results' in response && Array.isArray(response.results)) return response.results;
                    if ('data' in response && Array.isArray(response.data)) return response.data;
                }
            } catch (error) {
                console.warn(`[CredentialApi] Path ${path} failed, trying next...`);
            }
        }
        return [];
    }

    async getCredential(id: string): Promise<any> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        
        try {
            return await this.apiClient.get(`/credentials/holder/credentials/${id}/`, token);
        } catch (error) {
            console.warn(`[CredentialApi] New credential path failed for ID ${id}, trying legacy...`);
            return await this.apiClient.get(`/credentials/${id}/`, token);
        }
    }

    async listCredentialTypes(organizationType?: string): Promise<CredentialType[]> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        
        const path = organizationType 
            ? `/issuer/credential-types/?organization_type=${organizationType}`
            : '/issuer/credential-types/';

        try {
            const response = await this.apiClient.get<any>(path, token);
            return Array.isArray(response) ? response : (response.results || []);
        } catch (error) {
            console.error('[CredentialApi] Error listing credential types:', error);
            // Fallback: try old endpoint without filter if new one fails
            try {
                const fallbackPath = '/credentials/types/';
                const legacyResponse = await this.apiClient.get<any>(fallbackPath, token);
                return Array.isArray(legacyResponse) ? legacyResponse : (legacyResponse.results || []);
            } catch (fallbackError) {
                return [];
            }
        }
    }

    async getCredentialOptions(typeId: string): Promise<any[]> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        
        try {
            const response = await this.apiClient.get<any>(`/issuer/credential-types/${typeId}/options/`, token);
            return Array.isArray(response) ? response : (response.results || []);
        } catch (error) {
            console.error('[CredentialApi] Error listing options:', error);
            return [];
        }
    }

    /**
     * Discovery - Gets fields for dynamic form pre-filling.
     * Updated to avoid hitting the non-existent active schema endpoint.
     */
    async getActiveSchema(typeId: string, optionId?: string): Promise<CredentialSchema> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        
        console.log('[CredentialApi] Deriving schema from credential types metadata...');
        
        try {
            // Instead of hitting /api/schemas/active/ (404), we rely on 
            // the schema embedded in the credential type descriptor.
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

            // If no schema is found in metadata, we attempt a fallback to a generic schema
            // or return an empty fields array to prevent UI crash.
            return {
                id: typeId,
                type_id: typeId,
                option_id: optionId,
                fields: []
            };
        } catch (error) {
            console.error('[CredentialApi] Failed to resolve schema:', error);
            throw error;
        }
    }

    async createCredentialRequest(data: HolderCredentialRequestPayload): Promise<any> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        
        return await this.apiClient.post('/holder/requests/', data, token);
    }

    async createHolderCredentialRequest(payload: HolderCredentialRequestPayload): Promise<{ request_id: string; status: string }> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        return await this.apiClient.post('/holder/requests/', payload, token);
    }

    async getRequestCatalog(params?: { organization_type?: string; organization_id?: string }): Promise<HolderRequestCatalogResponse> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');

        const query = new URLSearchParams();
        if (params?.organization_type) query.set('organization_type', params.organization_type);
        if (params?.organization_id) query.set('organization_id', params.organization_id);

        const path = query.toString() ? `/holder/request-catalog/?${query.toString()}` : '/holder/request-catalog/';
        return await this.apiClient.get<HolderRequestCatalogResponse>(path, token);
    }

    async listHolderCredentials(): Promise<HolderCredentialSummary[]> {
        const token = await authService.getToken();
        if (!token) return [];

        const response = await this.apiClient.get<any>('/holder/credentials/', token);
        if (Array.isArray(response)) return response;
        if (response && typeof response === 'object') {
            if ('results' in response && Array.isArray(response.results)) return response.results;
            if ('data' in response && Array.isArray(response.data)) return response.data;
        }
        return [];
    }

    async getHolderCredential(credentialId: string): Promise<HolderCredentialDetail> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        return await this.apiClient.get(`/holder/credentials/${credentialId}/`, token);
    }

    async getHolderCredentialRender(credentialId: string): Promise<HolderCredentialRender> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        return await this.apiClient.get(`/holder/credentials/${credentialId}/render/`, token);
    }

    /**
     * Retrieval - Gets a holder-friendly display representation.
     */
    async getCredentialDisplay(credentialId: string): Promise<any> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        return await this.apiClient.get(`/credentials/display/${credentialId}/`, token);
    }

    /**
     * Accepts a credential from a verified offer.
     */
    async acceptOffer(offerId: string, holderDid: string): Promise<any> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        
        return await this.apiClient.post(
            `/credentials/offers/${offerId}/accept/`, 
            { holder_did: holderDid },
            token
        );
    }

    /**
     * Fetches all organization types (sectors) from the backend.
     * Used to drive the first step of the credential request flow.
     */
    async listOrganizationTypes(): Promise<OrganizationType[]> {
        const token = await authService.getToken();
        if (!token) return [];

        const response = await this.apiClient.get<any>('/organizations/types/', token);
        if (Array.isArray(response)) return response;
        if (response && typeof response === 'object') {
            if ('results' in response && Array.isArray(response.results)) return response.results;
        }
        return [];
    }

    /**
     * Fetches organizations filtered by their type.
     * Used to drive the second step of the credential request flow.
     */
    async listOrganizations(organizationTypeId: string): Promise<OrganizationSummary[]> {
        const token = await authService.getToken();
        if (!token) return [];

        const response = await this.apiClient.get<any>(
            `/organizations/?organization_type_id=${organizationTypeId}`,
            token
        );
        if (Array.isArray(response)) return response;
        if (response && typeof response === 'object') {
            if ('results' in response && Array.isArray(response.results)) return response.results;
        }
        return [];
    }

    /**
     * Fetches credential types allowed for a given organization type.
     * Used to drive the third step of the credential request flow.
     */
    async listCredentialTypesByOrgType(organizationTypeId: string): Promise<any[]> {
        const token = await authService.getToken();
        if (!token) return [];

        const response = await this.apiClient.get<any>(
            `/credentials/types/?organization_type_id=${organizationTypeId}`,
            token
        );
        if (Array.isArray(response)) return response;
        if (response && typeof response === 'object') {
            if ('results' in response && Array.isArray(response.results)) return response.results;
        }
        return [];
    }
}

export const credentialApi = new CredentialApi();
