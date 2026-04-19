import { ApiClient, ApiError } from '../api/client';
import { getApiConfig } from '../api/config';
import type { CredentialRequest, HolderRequestHistoryItem } from '../api/types';
import { authService } from '../auth';
import { requireOnline } from '../connectivity';
import { ErrorService } from '../errorHandling/errorService';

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

    if (!token) {
      console.debug('[CredentialRequestApi] No token available - offline mode');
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

      return items.map(item => ({
        ...item,
        organization_name: item.organization_name || this.formatId(item.organization),
        credential_type_name: item.credential_type_name || this.formatId(item.credential_type),
        credential_option_name: item.credential_option_name || (item.credential_option ? this.formatId(item.credential_option) : null),
      }));
    } catch (error) {
      const friendly = ErrorService.toUserFriendlyError(error, 'listRequestHistory');
      // Only log non-offline errors - offline is expected
      if (friendly.type !== 'offline' && friendly.type !== 'network') {
        console.warn('[CredentialRequestApi] Failed to fetch requests:', friendly.message);
      } else {
        console.debug('[CredentialRequestApi] Offline - cannot fetch requests');
      }
      return [];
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
    additionalClaims: Record<string, any> = {}
  ): Promise<CredentialRequest> {
    await requireOnline('Credential requests require an internet connection');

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

    return await this.apiClient.post<CredentialRequest>('/holder/requests/', payload, token);
  }

  async getRequest(id: string): Promise<CredentialRequest> {
    const token = await this.getToken();
    try {
      return await this.apiClient.get<CredentialRequest>(`/holder/requests/${id}/`, token);
    } catch {
      return await this.apiClient.get<CredentialRequest>(`/credentials/requests/${id}/`, token);
    }
  }

  /**
   * Format UUID to a more readable short format
   * Example: "a1b2c3d4-e5f6-..." -> "a1b2c3d4"
   */
  private formatId(id: string): string {
    if (!id) return 'Unknown';
    if (id.includes('-') && id.length > 20) {
      return id.split('-')[0];
    }
    return id.length > 12 ? `${id.slice(0, 8)}...` : id;
  }
}

export const credentialRequestApi = new CredentialRequestApi();
