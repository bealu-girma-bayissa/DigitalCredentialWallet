import { ApiError } from '../api/client';
import type {
    HolderGeneratePresentationRequest,
    HolderGeneratePresentationResponse,
    HolderVerificationHistoryItem,
    VerificationRequestDetail,
} from '../api/types';
import { verificationApi } from './verificationApi';

class VerificationService {
  async generateHolderPresentation(
    payload: HolderGeneratePresentationRequest
  ): Promise<HolderGeneratePresentationResponse> {
    try {
      const expiresInMinutes = payload.expires_in_minutes ?? 60;
      return await verificationApi.generateHolderPresentation({
        ...payload,
        expires_in_minutes: expiresInMinutes,
      });
    } catch (error) {
      this.handleError(error, 'generate presentation');
      throw error;
    }
  }

  async getHolderVerificationHistory(): Promise<HolderVerificationHistoryItem[]> {
    try {
      return await verificationApi.getHolderVerificationHistory();
    } catch (error) {
      this.handleError(error, 'load verification history');
      throw error;
    }
  }

  async getVerificationRequestDetails(requestId: string): Promise<VerificationRequestDetail> {
    try {
      return await verificationApi.getVerificationRequestDetails(requestId);
    } catch (error) {
      this.handleError(error, 'load verification request');
      throw error;
    }
  }

  private handleError(error: unknown, context: string): never | void {
    if (error instanceof ApiError) {
      if (error.status === 401) throw new Error('Authentication expired. Please sign in again.');
      if (error.status === 404) throw new Error('Verification request not found.');
      if (error.status === -1) {
        throw new Error('No internet connection. Connect to the network and try again.');
      }
      if (error.status === 400) {
        const backendError = error.body?.error || error.body?.detail;
        if (typeof backendError === 'string' && backendError.toLowerCase().includes('expired')) {
          throw new Error('The presentation link has expired. Generate a new QR code.');
        }
      }
      throw new Error(error.body?.detail || error.body?.error || `Failed to ${context}`);
    }
  }
}

export const verificationService = new VerificationService();
