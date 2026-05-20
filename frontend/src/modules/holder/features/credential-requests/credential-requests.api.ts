/**
 * Credential Requests API
 * 
 * Handles credential request operations for the holder
 */

import { baseClient } from '@/core/api';
import type {
    CredentialRequestPayload,
    CredentialRequestResponse,
    CredentialRequestHistory,
    CredentialRequestDetail,
    RequestCatalogResponse,
    RequestCatalogCredentialType,
    RequestCatalogOrganization,
    RequestCatalogOrganizationType,
} from './credential-requests.types';

class CredentialRequestsApi {
    /**
     * Create a new credential request
     */
    async createRequest(payload: CredentialRequestPayload): Promise<CredentialRequestResponse> {
        const normalized = this.normalizePayload(payload);
        const response = await baseClient.post('/holder/requests/', normalized);
        return response.data;
    }

    /**
     * Create a dynamic credential request with identity claims
     */
    async createDynamicRequest(
        organizationId: string,
        credentialTypeId: string,
        credentialOptionId?: string | null,
        identityClaims?: Record<string, unknown>,
        additionalClaims?: Record<string, unknown>
    ): Promise<CredentialRequestResponse> {
        const payload: CredentialRequestPayload = {
            organization_id: organizationId,
            credential_type_id: credentialTypeId,
            credential_option_id: credentialOptionId,
            submission_method: 'holder',
            identity_claims: identityClaims || {},
            additional_claims: additionalClaims || {},
        };
        return this.createRequest(payload);
    }

    /**
     * Get credential request history
     */
    async listRequestHistory(limit?: number, offset?: number): Promise<CredentialRequestHistory[]> {
        const params = new URLSearchParams();
        if (limit) params.set('limit', limit.toString());
        if (offset) params.set('offset', offset.toString());

        const path = params.toString() 
            ? `/holder/requests/history/?${params.toString()}`
            : '/holder/requests/history/';

        const response = await baseClient.get<any>(path);
        const data = response.data;

        return this.normalizeHistoryResponse(data);
    }

    /**
     * Get a specific credential request
     */
    async getRequest(requestId: string): Promise<CredentialRequestDetail> {
        const response = await baseClient.get(`/holder/requests/${requestId}/`);
        return response.data;
    }

    /**
     * Get the request catalog (organizations, types, options)
     */
    async getRequestCatalog(params?: {
        organization_type?: string;
        organization_id?: string;
    }): Promise<RequestCatalogResponse> {
        const query = new URLSearchParams();
        if (params?.organization_type) query.set('organization_type', params.organization_type);
        if (params?.organization_id) query.set('organization_id', params.organization_id);

        const path = query.toString()
            ? `/holder/request-catalog/?${query.toString()}`
            : '/holder/request-catalog/';

        const response = await baseClient.get<RequestCatalogResponse>(path);
        return response.data;
    }

    /**
     * List all organization types (sectors)
     */
    async listOrganizationTypes(): Promise<RequestCatalogOrganizationType[]> {
        const response = await baseClient.get<any>('/organizations/types/');
        const data = response.data;

        if (Array.isArray(data)) return data;
        if (data?.results && Array.isArray(data.results)) return data.results;
        if (data?.organization_types && Array.isArray(data.organization_types)) return data.organization_types;

        return [];
    }

    /**
     * List organizations by type
     */
    async listOrganizationsByType(organizationTypeId: string): Promise<RequestCatalogOrganization[]> {
        const response = await baseClient.get<any>(
            `/organizations/?organization_type_id=${organizationTypeId}`
        );
        const data = response.data;

        if (Array.isArray(data)) return data;
        if (data?.results && Array.isArray(data.results)) return data.results;
        if (data?.organizations && Array.isArray(data.organizations)) return data.organizations;

        return [];
    }

    /**
     * List credential types by organization type
     */
    async listCredentialTypesByOrgType(organizationTypeId: string): Promise<RequestCatalogCredentialType[]> {
        // Use issuer credential types endpoint - filters by organization type
        const response = await baseClient.get<any>(
            `/issuer/credential-types/?organization_type=${organizationTypeId}`
        );
        const data = response.data;

        if (Array.isArray(data)) return data;
        if (data?.results && Array.isArray(data.results)) return data.results;
        if (data?.credential_types && Array.isArray(data.credential_types)) return data.credential_types;

        return [];
    }

    /**
     * List credential types by organization
     * Gets credential types that are allowed/offered by a specific organization
     */
    async listCredentialTypesByOrganization(organizationId: string): Promise<RequestCatalogCredentialType[]> {
        try {
            const response = await baseClient.get<any>(
                `/issuer/credential-types/?organization_id=${organizationId}`
            );
            const data = response.data;

            if (Array.isArray(data)) return data;
            if (data?.results && Array.isArray(data.results)) return data.results;
            if (data?.credential_types && Array.isArray(data.credential_types)) return data.credential_types;

            return [];
        } catch (error) {
            console.error('Error fetching credential types for organization:', error);
            return [];
        }
    }

    /**
     * Private helper: Normalize request payload
     */
    private normalizePayload(payload: CredentialRequestPayload): Record<string, unknown> {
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

    /**
     * Private helper: Normalize history response
     */
    private normalizeHistoryResponse(data: any): CredentialRequestHistory[] {
        if (Array.isArray(data)) return data;
        if (data?.results && Array.isArray(data.results)) return data.results;
        if (data?.data && Array.isArray(data.data)) return data.data;
        if (data?.requests && Array.isArray(data.requests)) return data.requests;

        return [];
    }
}

export const credentialRequestsApi = new CredentialRequestsApi();
