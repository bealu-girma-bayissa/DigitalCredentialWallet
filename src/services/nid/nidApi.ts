/**
 * nidApi.ts
 *
 * HTTP calls for the National ID verification flow.
 * Matches the backend endpoints:
 *   POST /api/nid/initiate/
 *   POST /api/nid/verify/
 */
import { ApiClient } from '../api/client';
import { getApiConfig } from '../api/config';

// ── Response types ────────────────────────────────────────────────────────────

/** Response from POST /api/nid/initiate/ */
export interface NidInitiateResponse {
  /** Masked phone number e.g. "+251****1234" */
  masked_phone: string;
  /** OTP value included in dev/test mode; undefined in production */
  otp?: string;
  /** Optional human-readable message from the backend */
  message?: string;
}

/** Response from POST /api/nid/verify/ */
export interface NidVerifyResponse {
  verified: boolean;
  /** Optional detail message */
  message?: string;
}

// ── API class ─────────────────────────────────────────────────────────────────

class NidApi {
  private readonly client: ApiClient;

  constructor() {
    this.client = new ApiClient(getApiConfig());
  }

  /**
   * Step 1 — Initiate NID verification.
   * POST /api/nid/initiate/
   * Sends an OTP to the phone number linked to the given FIN.
   *
   * @param fin Federal Identification Number (national ID number)
   */
  async initiate(fin: string): Promise<NidInitiateResponse> {
    return this.client.post<NidInitiateResponse>('/nid/initiate/', { fin });
  }

  /**
   * Step 2 — Verify the OTP the user received.
   * POST /api/nid/verify/
   *
   * @param fin Federal Identification Number
   * @param otp The one-time password entered by the user
   */
  async verifyOtp(fin: string, otp: string): Promise<NidVerifyResponse> {
    return this.client.post<NidVerifyResponse>('/nid/verify/', { fin, otp });
  }
}

export const nidApi = new NidApi();
