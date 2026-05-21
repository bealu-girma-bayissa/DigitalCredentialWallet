import { CredentialSchema, CredentialType } from '@/src/types/credential';
import { ApiClient } from '../api/client';
import { getApiConfig } from '../api/config';
import type { CredentialStatus, OrganizationSummary, OrganizationType } from '../api/types';
import { authService } from '../auth';
import * as HolderAuth from '../auth/holderAuth';
import { ErrorService } from '../errorHandling/errorService';

export interface HolderCredentialSummary {
    credential_id: string;
    type: string;
    option?: string;
    issued_at: string;
    status: 'active' | 'revoked' | 'expired' | string;
}

export interface HolderCredentialDetail {
    credential_id: string;
    claims: Record<string, unknown>;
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
    credential_option_id?: string | null;
    submission_method?: 'holder' | 'form';
    additional_claims: Record<string, unknown>;
}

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

export interface OpenIdCredentialIssuerMetadata {
    credential_issuer: string;
    credential_endpoint?: string;
    token_endpoint?: string;
    jwks_uri?: string;
    [key: string]: unknown;
}

export interface OpenIdConfiguration {
    issuer: string;
    authorization_endpoint?: string;
    token_endpoint?: string;
    jwks_uri?: string;
    [key: string]: unknown;
}

class CredentialApi {
    private apiClient: ApiClient;

    constructor() {
        const config = getApiConfig();
        this.apiClient = new ApiClient(config);
    }

    private getApiOrigin(): string {
        const config = this.apiClient.getConfig();
        return new URL(config.baseUrl).origin;
    }

    async listCredentials(status?: CredentialStatus, page: number = 1, pageSize: number = 50, walletId?: string): Promise<{ credentials: any[]; hasMore: boolean; total?: number }> {
        const token = await authService.getToken();
        if (!token) {
          console.debug('[CredentialApi] No token available - offline or not authenticated');
          return { credentials: [], hasMore: false };
        }

        const statusParam = status ? `status=${status}&` : '';
        const walletParam = walletId ? `wallet_id=${walletId}&` : '';
        const paginationParams = `page=${page}&page_size=${pageSize}`;

        const path = `/holder/my-credentials/?${walletParam}${statusParam}${paginationParams}`;

        try {
            const response = await this.apiClient.get<any>(path, token);

            // Handle paginated response
            if (response && typeof response === 'object') {
                if ('results' in response && Array.isArray(response.results)) {
                    return {
                        credentials: response.results,
                        hasMore: !!response.next,
                        total: response.count,
                    };
                }
                if ('data' in response && Array.isArray(response.data)) {
                    return {
                        credentials: response.data,
                        hasMore: response.has_more || false,
                        total: response.total,
                    };
                }
            }

            // Handle non-paginated response (backward compatibility)
            if (Array.isArray(response)) {
                return {
                    credentials: response,
                    hasMore: false,
                    total: response.length,
                };
            }
        } catch (error) {
            const friendly = ErrorService.toUserFriendlyError(error, `listCredentials path ${path}`);
            if (friendly.type !== 'offline' && friendly.type !== 'network') {
                console.warn(`[CredentialApi] Path ${path} failed:`, friendly.message);
            } else {
                console.debug(`[CredentialApi] Offline - cannot fetch credentials`);
            }
        }

        return { credentials: [], hasMore: false };
    }

    async listWalletCredentials(walletId: string, status?: CredentialStatus, page: number = 1, pageSize: number = 50): Promise<{ credentials: any[]; hasMore: boolean; total?: number }> {
        return this.listCredentials(status, page, pageSize, walletId);
    }

    async getCredential(id: string): Promise<any> {
        const token = await authService.getToken();
        if (!token) {
            console.debug('[CredentialApi] No token available - offline');
            return null;
        }

        try {
            return await this.apiClient.get(`/holder/my-credentials/${id}/`, token);
        } catch (error) {
            const friendly = ErrorService.toUserFriendlyError(error, `getCredential ${id}`);
            // Only log non-offline errors
            if (friendly.type !== 'offline' && friendly.type !== 'network') {
                console.warn(`[CredentialApi] Failed to fetch credential ${id}:`, friendly.message);
            }
            return null;
        }
    }

    async listCredentialTypes(organizationType?: string): Promise<CredentialType[]> {
        const token = await authService.getToken();
        if (!token) {
            console.debug('[CredentialApi] No token available - offline');
            return [];
        }

        const path = organizationType
            ? `/issuer/credential-types/?organization_type=${organizationType}`
            : '/issuer/credential-types/';

        try {
            const response = await this.apiClient.get<any>(path, token);
            return Array.isArray(response) ? response : (response.results || []);
        } catch (error) {
            const friendly = ErrorService.toUserFriendlyError(error, `listCredentialTypes ${path}`);
            if (friendly.type !== 'offline' && friendly.type !== 'network') {
                console.warn('[CredentialApi] Error listing credential types:', friendly.message);
            }
            // Fallback: try endpoint without filter if new one fails
            try {
                const fallbackPath = '/credentials/types/';
                const legacyResponse = await this.apiClient.get<any>(fallbackPath, token);
                return Array.isArray(legacyResponse) ? legacyResponse : (legacyResponse.results || []);
            } catch (fallbackError) {
                console.debug('[CredentialApi] Fallback credential types fetch failed');
                return [];
            }
        }
    }

    async getCredentialOptions(typeId: string): Promise<any[]> {
        const token = await authService.getToken();
        if (!token) {
            console.debug('[CredentialApi] No token available - offline');
            return [];
        }

        try {
            const response = await this.apiClient.get<any>(`/issuer/credential-types/${typeId}/options/`, token);
            return Array.isArray(response) ? response : (response.results || []);
        } catch (error) {
            const friendly = ErrorService.toUserFriendlyError(error, `getCredentialOptions ${typeId}`);
            if (friendly.type !== 'offline' && friendly.type !== 'network') {
                console.warn('[CredentialApi] Error listing options:', friendly.message);
            }
            return [];
        }
    }

    /**
     * Discovery - Gets fields for dynamic form pre-filling.
     * Updated to avoid hitting the non-existent active schema endpoint.
     */
    async getActiveSchema(typeId: string, optionId?: string): Promise<CredentialSchema> {
        const token = await authService.getToken();
        if (!token) {
            console.warn('[CredentialApi] No token available - cannot get active schema');
            return {
                id: typeId,
                type_id: typeId,
                option_id: optionId,
                fields: []
            };
        }
        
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
            return {
                id: typeId,
                type_id: typeId,
                option_id: optionId,
                fields: []
            };
        }
    }

    async createCredentialRequest(data: HolderCredentialRequestPayload): Promise<any> {
        // Ensure we have an access token (refresh if needed)
        try {
            await HolderAuth.ensureAccessToken();
        } catch (error) {
            if (error instanceof Error && (error.message.includes('Connection failed') || error.message.includes('unreachable'))) {
                console.debug('[CredentialApi] Token ensure paused for createCredentialRequest: network unreachable');
            } else {
                console.warn('[CredentialApi] Failed to ensure access token:', error);
            }
        }
        
        const token = await authService.getToken();
        if (!token) {
            console.warn('[CredentialApi] No token available - cannot create credential request');
            throw new Error('You must be authenticated to create credential requests. Please log in and try again.');
        }

        const payload = buildHolderRequestPayload(data);
        return await this.apiClient.post('/holder/requests/', payload, token);
    }

    async createHolderCredentialRequest(payload: HolderCredentialRequestPayload): Promise<{ request_id: string; status: string }> {
        // Ensure we have an access token (refresh if needed)
        try {
            await HolderAuth.ensureAccessToken();
        } catch (error) {
            if (error instanceof Error && (error.message.includes('Connection failed') || error.message.includes('unreachable'))) {
                console.debug('[CredentialApi] Token ensure paused for createHolderCredentialRequest: network unreachable');
            } else {
                console.warn('[CredentialApi] Failed to ensure access token:', error);
            }
        }
        
        const token = await authService.getToken();
        if (!token) {
            console.warn('[CredentialApi] No token available - cannot create holder credential request');
            throw new Error('You must be authenticated to create credential requests. Please log in and try again.');
        }

        const requestPayload = buildHolderRequestPayload(payload);
        return await this.apiClient.post('/holder/requests/', requestPayload, token);
    }

    async getRequestCatalog(params?: { organization_type?: string; organization_id?: string }): Promise<HolderRequestCatalogResponse> {
        // Ensure we have an access token (refresh if needed)
        try {
            await HolderAuth.ensureAccessToken();
        } catch (error) {
            // Check if it's a session expired error - these should be thrown
            if (error instanceof Error && error.message.includes('SESSION_EXPIRED')) {
                throw error;
            }
            // For other errors (network, etc), log at debug level
            console.debug('[CredentialApi] Could not refresh access token:', error);
        }
        
        const token = await authService.getToken();
        if (!token) {
            // This is an auth error - create an error that will be properly categorized
            const authError = new Error('AUTH_REQUIRED');
            (authError as any).status = 401;
            (authError as any).isAuthError = true;
            console.debug('[CredentialApi] No token available - user needs to authenticate');
            throw authError;
        }

        const query = new URLSearchParams();
        if (params?.organization_type) query.set('organization_type', params.organization_type);
        if (params?.organization_id) query.set('organization_id', params.organization_id);

        const path = query.toString() ? `/holder/request-catalog/?${query.toString()}` : '/holder/request-catalog/';
        return await this.apiClient.get<HolderRequestCatalogResponse>(path, token);
    }

    /** Delegate to new listHolderCredentials(filters) for backward compatibility */
    async listHolderCredentials(): Promise<any[]> {
        const response = await this.listHolderCredentialsWithFilters();
        if (!response) return [];
        if (Array.isArray(response)) return response;
        if ('results' in response && Array.isArray(response.results)) return response.results;
        return [];
    }

    async getHolderCredential(credentialId: string): Promise<any> {
        const token = await authService.getToken();
        if (!token) {
            console.warn('[CredentialApi] No token available - cannot get holder credential');
            throw new Error('Cannot fetch credential detail offline. Please go online and try again.');
        }
        return await this.apiClient.get(`/holder/my-credentials/${credentialId}/`, token);
    }

    async getHolderCredentialRender(credentialId: string): Promise<HolderCredentialRender> {
        const token = await authService.getToken();
        if (!token) {
            console.warn('[CredentialApi] No token available - cannot render credential');
            throw new Error('Cannot render credential offline. Please go online and try again.');
        }
        const legacy = await this.apiClient
            .get<HolderCredentialRender>(`/holder/credentials/${credentialId}/render/`, token)
            .catch(() => null);
        if (legacy?.svg) {
            return legacy;
        }
        const detail = await this.apiClient.get<any>(`/holder/my-credentials/${credentialId}/`, token);
        const svg = detail?.render_metadata?.svg_rendered || detail?.svg_rendered;
        return { svg: svg || '' };
    }

    /**
     * Retrieval - Gets a holder-friendly display representation.
     */
    async getCredentialDisplay(credentialId: string): Promise<any> {
        const token = await authService.getToken();
        if (!token) {
            console.warn('[CredentialApi] No token available - cannot get credential display');
            throw new Error('Cannot fetch credential display offline. Please go online and try again.');
        }
        return await this.apiClient.get(`/credentials/display/${credentialId}/`, token);
    }

    /**
     * Legacy offer accept — credentials are delivered when the issuer issues.
     * Refresh the holder wallet list instead of calling a removed endpoint.
     */
    async acceptOffer(_offerId: string, _holderDid: string): Promise<any> {
        const list = await this.listHolderCredentialsWithFilters();
        return {
            success: true,
            message: 'Credential is issued to your wallet when the issuer completes approval. List refreshed.',
            credentials: list,
        };
    }

    /**
     * Fetches all organization types (sectors) from the backend.
     * Used to drive the first step of the credential request flow.
     */
    async listOrganizationTypes(): Promise<OrganizationType[]> {
        // Ensure we have an access token (refresh if needed)
        try {
            await HolderAuth.ensureAccessToken();
        } catch (error) {
            console.warn('[CredentialApi] Failed to ensure access token:', error);
        }
        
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
        // Ensure we have an access token (refresh if needed)
        try {
            await HolderAuth.ensureAccessToken();
        } catch (error) {
            console.warn('[CredentialApi] Failed to ensure access token:', error);
        }
        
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
        // Ensure we have an access token (refresh if needed)
        try {
            await HolderAuth.ensureAccessToken();
        } catch (error) {
            console.warn('[CredentialApi] Failed to ensure access token:', error);
        }
        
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

    /**
     * List presentation history for the authenticated holder
     */
    async listPresentationHistory(page: number = 1, pageSize: number = 50): Promise<{ presentations: any[]; hasMore: boolean; total?: number }> {
        const token = await authService.getToken();
        if (!token) {
            console.debug('[CredentialApi] No token available - offline');
            return { presentations: [], hasMore: false };
        }

        try {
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
        const token = await authService.getToken();
        if (!token) {
            console.debug('[CredentialApi] No token available - offline');
            return null;
        }

        try {
            return await this.apiClient.get(`/verification/presentations/${presentationId}/`, token);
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
        const token = await authService.getToken();
        if (!token) {
            console.debug('[CredentialApi] No token available - offline');
            return null;
        }

        try {
            return await this.apiClient.get(`/verification/presentations/${presentationId}/verification-result/`, token);
        } catch (error) {
            const friendly = ErrorService.toUserFriendlyError(error, `getVerificationResult ${presentationId}`);
            if (friendly.type !== 'offline' && friendly.type !== 'network') {
                console.warn(`[CredentialApi] Failed to fetch verification result:`, friendly.message);
            }
            return null;
        }
    }

    // ============================================
    // Holder Credential Management APIs (New)
    // ============================================

    /**
     * Get holder's credential statistics
     * GET /holder/my-credentials/stats/
     */
    async getHolderCredentialStats(): Promise<any> {
        const token = await authService.getToken();
        if (!token) {
            console.debug('[CredentialApi] No token available - offline');
            return null;
        }

        try {
            return await this.apiClient.get(`/holder/my-credentials/stats/`, token);
        } catch (error) {
            const friendly = ErrorService.toUserFriendlyError(error, 'getHolderCredentialStats');
            if (friendly.type !== 'offline' && friendly.type !== 'network') {
                console.warn(`[CredentialApi] Failed to fetch credential stats:`, friendly.message);
            }
            return null;
        }
    }

    /** Frontend-aligned alias */
    async getCredentialStats(): Promise<any> {
        return await this.getHolderCredentialStats();
    }

    /**
     * Get verification activity for a specific credential
     * GET /holder/my-credentials/{credentialId}/verification-activity/
     */
    async getCredentialVerificationActivity(credentialId: string): Promise<any> {
        const token = await authService.getToken();
        if (!token) {
            console.debug('[CredentialApi] No token available - offline');
            return null;
        }

        try {
            return await this.apiClient.get(
                `/holder/my-credentials/${credentialId}/verification-activity/`,
                token
            );
        } catch (error) {
            const friendly = ErrorService.toUserFriendlyError(error, `getCredentialVerificationActivity ${credentialId}`);
            if (friendly.type !== 'offline' && friendly.type !== 'network') {
                console.warn(`[CredentialApi] Failed to fetch verification activity:`, friendly.message);
            }
            return null;
        }
    }

    /**
     * Get verification summary for all holder's credentials
     * GET /holder/my-credentials/verification-summary/
     */
    async getHolderVerificationSummary(): Promise<any> {
        const token = await authService.getToken();
        if (!token) {
            console.debug('[CredentialApi] No token available - offline');
            return null;
        }

        try {
            return await this.apiClient.get(`/holder/my-credentials/verification-summary/`, token);
        } catch (error) {
            const friendly = ErrorService.toUserFriendlyError(error, 'getHolderVerificationSummary');
            if (friendly.type !== 'offline' && friendly.type !== 'network') {
                console.warn(`[CredentialApi] Failed to fetch verification summary:`, friendly.message);
            }
            return null;
        }
    }

    /** Frontend-aligned alias */
    async getVerificationSummary(): Promise<any> {
        return await this.getHolderVerificationSummary();
    }

    /**
     * Download credential as PDF
     * GET /holder/my-credentials/{credentialId}/download/
     */
    async downloadCredential(credentialId: string): Promise<any> {
        const token = await authService.getToken();
        if (!token) {
            console.debug('[CredentialApi] No token available - offline');
            return null;
        }

        try {
            return await this.apiClient.get(
                `/holder/my-credentials/${credentialId}/download/`,
                token
            );
        } catch (error) {
            const friendly = ErrorService.toUserFriendlyError(error, `downloadCredential ${credentialId}`);
            if (friendly.type !== 'offline' && friendly.type !== 'network') {
                console.warn(`[CredentialApi] Failed to download credential:`, friendly.message);
            }
            return null;
        }
    }

    /**
     * Get holder's credentials with optional filters
     * GET /holder/my-credentials/
     * 
     * Query parameters:
     * - status: Filter by status (active, revoked, expired)
     * - template_id: Filter by template
     * - start_date: Filter by issue date (from)
     * - end_date: Filter by issue date (to)
     */
    async listHolderCredentialsWithFilters(filters?: {
        status?: 'active' | 'revoked' | 'expired';
        template_id?: string;
        start_date?: string;
        end_date?: string;
    }): Promise<any> {
        const token = await authService.getToken();
        if (!token) {
            console.debug('[CredentialApi] No token available - offline');
            return null;
        }

        try {
            const params = new URLSearchParams();
            if (filters?.status) params.append('status', filters.status);
            if (filters?.template_id) params.append('template_id', filters.template_id);
            if (filters?.start_date) params.append('start_date', filters.start_date);
            if (filters?.end_date) params.append('end_date', filters.end_date);

            const queryString = params.toString();
            const url = `/holder/my-credentials/${queryString ? '?' + queryString : ''}`;
            
            return await this.apiClient.get(url, token);
        } catch (error) {
            const friendly = ErrorService.toUserFriendlyError(error, 'listHolderCredentials');
            if (friendly.type !== 'offline' && friendly.type !== 'network') {
                console.warn(`[CredentialApi] Failed to list holder credentials:`, friendly.message);
            }
            return null;
        }
    }

    /** Frontend-aligned alias */
    async listCredentialsWithFilters(filters?: {
        status?: 'active' | 'revoked' | 'expired';
        template_id?: string;
        start_date?: string;
        end_date?: string;
    }): Promise<any> {
        return await this.listHolderCredentialsWithFilters(filters);
    }

    /**
     * Get detailed information about a specific credential
     * GET /holder/my-credentials/{credentialId}/
     */
    async getHolderCredentialDetail(credentialId: string): Promise<any> {
        const token = await authService.getToken();
        if (!token) {
            console.debug('[CredentialApi] No token available - offline');
            return null;
        }

        try {
            return await this.apiClient.get(
                `/holder/my-credentials/${credentialId}/`,
                token
            );
        } catch (error) {
            const friendly = ErrorService.toUserFriendlyError(error, `getHolderCredentialDetail ${credentialId}`);
            if (friendly.type !== 'offline' && friendly.type !== 'network') {
                console.warn(`[CredentialApi] Failed to fetch credential detail:`, friendly.message);
            }
            return null;
        }
    }

    /** Frontend-aligned alias */
    async getCredentialDetail(credentialId: string): Promise<any> {
        return await this.getHolderCredentialDetail(credentialId);
    }

    /**
     * OID4VCI metadata discovery for holder interoperability.
     * GET /credentials/oid4vci/.well-known/openid-credential-issuer
     */
    async getCredentialIssuerMetadata(): Promise<OpenIdCredentialIssuerMetadata | null> {
        try {
            return await this.apiClient.get<OpenIdCredentialIssuerMetadata>(
                '/credentials/oid4vci/.well-known/openid-credential-issuer'
            );
        } catch (error) {
            const friendly = ErrorService.toUserFriendlyError(error, 'getCredentialIssuerMetadata');
            if (friendly.type !== 'offline' && friendly.type !== 'network') {
                console.warn('[CredentialApi] Failed to fetch OID4VCI metadata:', friendly.message);
            }
            return null;
        }
    }

    /**
     * Standard OIDC discovery endpoint.
     * GET /.well-known/openid-configuration
     */
    async getOpenIdConfiguration(): Promise<OpenIdConfiguration | null> {
        try {
            const response = await fetch(`${this.getApiOrigin()}/.well-known/openid-configuration`, {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                },
            });
            if (!response.ok) {
                throw new Error(`OIDC discovery failed with status ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            const friendly = ErrorService.toUserFriendlyError(error, 'getOpenIdConfiguration');
            if (friendly.type !== 'offline' && friendly.type !== 'network') {
                console.warn('[CredentialApi] Failed to fetch OIDC discovery metadata:', friendly.message);
            }
            return null;
        }
    }
}

export const credentialApi = new CredentialApi();
