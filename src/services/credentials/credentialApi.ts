import { ApiClient } from '../api/client';
import { getApiConfig } from '../api/config';
import type { CredentialStatus, OrganizationType, OrganizationSummary } from '../api/types';
import { authService } from '../auth';
import { CredentialType, CredentialSchema } from '@/src/types/credential';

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
    type_id: string;
    option_id?: string;
    identifier: Record<string, string>;
    data: Record<string, unknown>;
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

        const path = status ? `/credentials/?status=${status}` : '/credentials/';
        const response = await this.apiClient.get<any>(path, token);

        if (Array.isArray(response)) return response;
        if (response && typeof response === 'object') {
            if ('results' in response && Array.isArray(response.results)) return response.results;
            if ('data' in response && Array.isArray(response.data)) return response.data;
        }
        return [];
    }

    async getCredential(id: string): Promise<any> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        return await this.apiClient.get(`/credentials/${id}/`, token);
    }

    async listCredentialTypes(): Promise<CredentialType[]> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        
        const response = await this.apiClient.get<any>('/credentials/types/', token);
        return Array.isArray(response) ? response : (response.results || []);
    }

    /**
     * Discovery - Gets fields for dynamic form pre-filling.
     */
    async getActiveSchema(typeId: string, optionId?: string): Promise<CredentialSchema> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        
        let path = `/credentials/schemas/active/?type_id=${typeId}`;
        if (optionId) path += `&option_id=${optionId}`;
        
        return await this.apiClient.get<CredentialSchema>(path, token);
    }

    async createCredentialRequest(data: {
        type_id: string;
        option_id?: string;
        additional_claims: Record<string, any>;
        holder_did: string;
    }): Promise<any> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        
        return await this.apiClient.post('/credentials/requests/', data, token);
    }

    async createHolderCredentialRequest(payload: HolderCredentialRequestPayload): Promise<{ request_id: string; status: string }> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        return await this.apiClient.post('/holder/requests/', payload, token);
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
