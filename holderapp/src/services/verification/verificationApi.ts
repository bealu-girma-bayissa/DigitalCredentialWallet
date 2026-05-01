import { ApiClient } from '../api/client';
import { getApiConfig } from '../api/config';
import type {
    HolderGeneratePresentationRequest,
    HolderGeneratePresentationResponse,
    HolderVerificationHistoryItem,
    VerificationRequestDetail,
} from '../api/types';
import { authService } from '../auth';

class VerificationApi {
  private apiClient: ApiClient;

  constructor() {
    const config = getApiConfig();
    this.apiClient = new ApiClient(config);
  }

  async generateHolderPresentation(
    payload: HolderGeneratePresentationRequest
  ): Promise<HolderGeneratePresentationResponse> {
    const token = await authService.getToken();
    if (!token) throw new Error('Not authenticated.');
    return this.apiClient.post<HolderGeneratePresentationResponse>(
      '/verifications/holder/generate/',
      payload,
      token
    );
  }

  async getHolderVerificationHistory(): Promise<HolderVerificationHistoryItem[]> {
    const token = await authService.getToken();
    if (!token) throw new Error('Not authenticated.');
    return this.apiClient.get<HolderVerificationHistoryItem[]>('/verifications/holder/history/', token);
  }

  async getVerificationRequestDetails(requestId: string): Promise<VerificationRequestDetail> {
    const token = await authService.getToken();
    if (!token) throw new Error('Not authenticated.');
    return this.apiClient.get<VerificationRequestDetail>(`/verifications/requests/${requestId}/`, token);
  }
}

export const verificationApi = new VerificationApi();
