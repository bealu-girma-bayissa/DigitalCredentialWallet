import { ApiClient, ApiError } from '../api/client';
import { getApiConfig } from '../api/config';
import type { CredentialRequest, HolderRequestHistoryItem } from '../api/types';
import { authService } from '../auth';
import { requireOnline } from '../connectivity';

class CredentialRequestApi {
    private apiClient: ApiClient;

    constructor() {
        const config = getApiConfig();
        this.apiClient = new ApiClient(config);
    }

    private async getToken(): Promise<string | undefined> {
        const token = await authService.getToken();
        return token ?? undefined;
    }

    private toLegacyRequest(item: HolderRequestHistoryItem): CredentialRequest {
        // Use friendly names if available, otherwise format the IDs
        const organizationName = item.organization_name || this.formatId(item.organization);
        const credentialTypeName = item.credential_type_name || this.formatId(item.credential_type);

        return {
            id: item.id,
            holder: '',
            holder_email: '',
            organization: item.organization,
            organization_name: organizationName,
            credential_type: item.credential_type,
            credential_type_name: credentialTypeName,
            request_data: {
                identity_claims: item.identity_claims || {},
                additional_claims: item.additional_claims || {},
                credential_option: item.credential_option || null,
                credential_option_name: item.credential_option_name || null,
                credential: item.credential || null,
            },
            status: item.status,
            created_at: item.created_at,
            updated_at: item.created_at,
        };
    }

    async listRequestHistory(): Promise<HolderRequestHistoryItem[]> {
        const token = await this.getToken();
        
        // If no token, return empty array (offline mode)
        if (!token) {
            console.warn('[CredentialRequestApi] No token available - returning empty requests (offline mode)');
            return [];
        }

        try {
            const response = await this.apiClient.get<any>('/holder/requests/history/', token);
            let items: HolderRequestHistoryItem[] = [];
            
            if (Array.isArray(response)) {
                items = response;
            } else if (response && typeof response === 'object') {
                if ('results' in response && Array.isArray(response.results)) {
                    items = response.results;
                } else if ('data' in response && Array.isArray(response.data)) {
                    items = response.data;
                }
            }
            
            // Ensure friendly names are available, provide fallbacks if missing
            return items.map(item => ({
                ...item,
                organization_name: item.organization_name || this.formatId(item.organization),
                credential_type_name: item.credential_type_name || this.formatId(item.credential_type),
                credential_option_name: item.credential_option_name || (item.credential_option ? this.formatId(item.credential_option) : null),
            }));
        } catch (error) {
            console.warn('[CredentialRequestApi] Failed to fetch requests:', error);
            // Return empty array on error (offline or network issue)
            if (error instanceof ApiError && (error.status === 404 || error.status === 405)) {
                return [];
            }
            // For other errors, still return empty instead of throwing
            return [];
        }
    }
    
    /**
     * Format UUID to a more readable short format
     * Example: "a1b2c3d4-e5f6-..." -> "a1b2c3d4"
     */
    private formatId(id: string): string {
        if (!id) return 'Unknown';
        // If it looks like a UUID, take first segment
        if (id.includes('-') && id.length > 20) {
            return id.split('-')[0];
        }
        // Otherwise truncate if too long
        return id.length > 12 ? `${id.slice(0, 8)}...` : id;
    }

    async listRequests(): Promise<CredentialRequest[]> {
        const history = await this.listRequestHistory();
        return history.map((item) => this.toLegacyRequest(item));
    }

    async createRequest(
        orgId: string,
        credentialTypeId: string,
        credentialOptionId?: string,
        additionalClaims: Record<string, any> = {}
    ): Promise<CredentialRequest> {
        // Check if online - credential requests require internet
        await requireOnline('Credential requests');
        
        const token = await this.getToken();

        const payload: Record<string, unknown> = {
            organization_id: orgId,
            credential_type_id: credentialTypeId,
            submission_method: 'holder',
            additional_claims: additionalClaims,
        };

        if (credentialOptionId && credentialOptionId.trim().length > 0) {
            payload.credential_option_id = credentialOptionId;
        }

        return await this.apiClient.post<CredentialRequest>('/holder/requests/', payload,token);
    }

    async getRequest(id: string): Promise<CredentialRequest> {
        const token = await this.getToken();
        try {
            return await this.apiClient.get<CredentialRequest>(`/holder/requests/${id}/`, token);
        } catch {
            return await this.apiClient.get<CredentialRequest>(`/credentials/requests/${id}/`, token);
        }
    }
}

export const credentialRequestApi = new CredentialRequestApi();
