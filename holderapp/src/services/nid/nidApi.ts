/**
 * nidApi.ts
 *
 * Low-level HTTP calls for the three-step National ID (Fayda) verification flow.
 * Matches the backend endpoints exactly:
 *   Step 1 — POST /api/identity/nid/initiate/
 *   Step 2 — POST /api/identity/nid/verify/
 *   Step 3 — GET  /api/identity/nid/profile/?fin=<FIN>
 */
import { ApiClient } from '../api/client';
import { getApiConfig } from '../api/config';

// ── Response types ────────────────────────────────────────────────────────────

/**
 * Response from POST /api/identity/nid/initiate/
 *
 * The backend sends an OTP to the mobile number linked to the given FIN.
 * In dev/test environments, `otp_for_testing` is included for convenience.
 */
export interface NidInitiateResponse {
  /** Confirmation status — expected value is "otp_sent" */
  status: string;
  /** Partially masked phone number so the user knows where the OTP was sent */
  masked_phone: string;
  /** OTP value exposed only in non-production environments (omit in prod) */
  otp_for_testing?: string;
}

/**
 * Response from POST /api/identity/nid/verify/
 *
 * Returns a simple boolean flag. When `verified` is true the caller must
 * immediately fetch the full profile via `getProfile()`.
 */
export interface NidVerifyResponse {
  verified: boolean;
}

/**
 * Full identity record returned by GET /api/identity/nid/profile/
 *
 * This data is used to pre-fill the Personal Information section of the
 * registration / credential-issuance flow.
 */
export interface NidProfileData {
  /** Federal Identification Number */
  fin: string;
  /** Full legal name as stored in the national registry */
  full_name: string;
  /** Date of birth in ISO 8601 format ("YYYY-MM-DD") */
  dob: string;
  /** Gender as stored in the registry (e.g. "Male", "Female") */
  gender: string;
  /** Registered home address */
  address: string;
  /** Linked phone number in E.164 format */
  phone: string;
  /** Base-64 encoded JPEG photo prefixed with a data-URI schema string */
  photo?: string;
}

/**
 * Wrapper response from GET /api/identity/nid/profile/
 *
 * The backend wraps the data object in an outer envelope with a `status`
 * field so callers can distinguish success from partial responses.
 */
export interface NidProfileResponse {
  /** Top-level status — expected value is "success" */
  status: string;
  /** The verified identity payload */
  data: NidProfileData;
}

// ── API class ─────────────────────────────────────────────────────────────────

class NidApi {
  private readonly client: ApiClient;

  constructor() {
    this.client = new ApiClient(getApiConfig());
  }

  /**
   * Step 1 — Initiate NID verification.
   * POST /api/identity/nid/initiate/
   *
   * Triggers an OTP to the mobile number registered against the given FIN.
   *
   * @param fin Federal Identification Number
   */
  async initiate(fin: string): Promise<NidInitiateResponse> {
    return this.client.post<NidInitiateResponse>('/nid/initiate/', { fin });
  }

  /**
   * Step 2 — Verify the OTP entered by the user.
   * POST /api/identity/nid/verify/
   *
   * On success (`verified: true`), the caller must immediately call
   * `getProfile()` to retrieve the full identity payload.
   *
   * @param fin Federal Identification Number
   * @param otp The 4- or 6-digit one-time password entered by the user
   */
  async verifyOtp(fin: string, otp: string): Promise<NidVerifyResponse> {
    return this.client.post<NidVerifyResponse>('/nid/verify/', { fin, otp });
  }

  /**
   * Step 3 — Retrieve the full verified identity profile.
   * GET /api/identity/nid/profile/?fin=<FIN>
   *
   * Must be called only after `verifyOtp()` returns `{ verified: true }`.
   * The returned data is used to pre-fill the Personal Information section
   * of the registration / credential-issuance flow.
   *
   * Why query param: the backend uses a GET endpoint with `fin` as a URL
   * query parameter rather than a path segment or request body.
   *
   * @param fin Federal Identification Number
   */
  async getProfile(fin: string): Promise<NidProfileResponse> {
    const encodedFin = encodeURIComponent(fin);
    return this.client.get<NidProfileResponse>(`/nid/profile/?fin=${encodedFin}`);
  }
}

export const nidApi = new NidApi();
