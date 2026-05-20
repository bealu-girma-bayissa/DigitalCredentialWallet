/**
 * NID Service — National ID verification helpers
 *
 * Wraps the nidApi with validation and user-friendly error messages.
 * Used exclusively during first-time registration (online required).
 */
import { ApiError } from '../api/client';
import { nidApi } from './nidApi';
import type { NidInitiateResponse, NidVerifyResponse } from './nidApi';

// Re-export types so consumers only need to import from this index.
export type { NidInitiateResponse, NidVerifyResponse };

class NidService {
  /**
   * Start NID verification for a given FIN.
   * Returns the masked phone so the UI can display "OTP sent to +251****1234".
   *
   * @throws Error if FIN is empty or the backend rejects it.
   */
  async initiate(fin: string): Promise<NidInitiateResponse> {
    if (!fin?.trim()) throw new Error('FIN is required.');

    try {
      return await nidApi.initiate(fin.trim());
    } catch (error) {
      throw this.wrapError(error, 'NID initiation');
    }
  }

  /**
   * Verify the OTP entered by the user.
   * Returns { verified: true } on success.
   *
   * @throws Error if OTP is wrong or expired.
   */
  async verifyOtp(fin: string, otp: string): Promise<NidVerifyResponse> {
    if (!fin?.trim()) throw new Error('FIN is required.');
    if (!otp?.trim()) throw new Error('OTP is required.');

    try {
      return await nidApi.verifyOtp(fin.trim(), otp.trim());
    } catch (error) {
      throw this.wrapError(error, 'OTP verification');
    }
  }

  /**
   * Convert an ApiError into a plain human-readable Error.
   */
  private wrapError(error: unknown, context: string): Error {
    if (error instanceof ApiError && error.body) {
      const body = error.body as Record<string, unknown>;
      if (body.detail) return new Error(String(body.detail));
      if (body.error)  return new Error(String(body.error));
    }
    if (error instanceof Error) return error;
    return new Error(`${context} failed. Please try again.`);
  }
}

export const nidService = new NidService();
