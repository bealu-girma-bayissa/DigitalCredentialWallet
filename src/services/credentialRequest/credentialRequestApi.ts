import { ApiClient, ApiError } from '../api/client';
import { getApiConfig } from '../api/config';
import type { CredentialRequest, HolderRequestHistoryItem } from '../api/types';
import { authService } from '../auth';

class CredentialRequestApi {
    private apiClient: ApiClient;

    constructor() {
        const config = getApiConfig();
        this.apiClient = new ApiClient(config);
    }

    private async getToken(): Promise<string> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        return token;
    }

    private shortId(value?: string | null): string {
        if (!value) return 'Unknown';
        return value.length > 12 ? `${value.slice(0, 8)}...` : value;
    }

    private toLegacyRequest(item: HolderRequestHistoryItem): CredentialRequest {
        const organizationName = this.shortId(item.organization);
        const credentialTypeName = this.shortId(item.credential_type);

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
                credential: item.credential || null,
            },
            status: item.status,
            created_at: item.created_at,
            updated_at: item.created_at,
        };
    }

    async listRequestHistory(): Promise<HolderRequestHistoryItem[]> {
        const token = await this.getToken();

        try {
            const response = await this.apiClient.get<any>('/holder/requests/history/', token);
            if (Array.isArray(response)) return response;
            if (response && typeof response === 'object') {
                if ('results' in response && Array.isArray(response.results)) return response.results;
                if ('data' in response && Array.isArray(response.data)) return response.data;
            }
            return [];
        } catch (error) {
            if (error instanceof ApiError && (error.status === 404 || error.status === 405)) {
                return [];
            }
            throw error;
        }
    }

    async listRequests(): Promise<CredentialRequest[]> {
        const history = await this.listRequestHistory();
        return history.map((item) => this.toLegacyRequest(item));
    }

    async createRequest(
        orgId: string,
        credentialTypeId: string,
        credentialOptionId?: string,
        additionalClaims: Record<string, any> = {},
        submissionMethod: 'holder' | 'form' = 'holder'
    ): Promise<CredentialRequest> {
        const token = await this.getToken();
        
        return await this.apiClient.post<CredentialRequest>('/holder/requests/', {
            organization_id: orgId,
            credential_type_id: credentialTypeId,
            credential_option_id: credentialOptionId,
            submission_method: submissionMethod,
            additional_claims: additionalClaims,
        }, token);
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
