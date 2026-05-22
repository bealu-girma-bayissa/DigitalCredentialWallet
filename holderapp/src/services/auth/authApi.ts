/**
 * authApi.ts
 *
 * Low-level HTTP calls to the backend auth + user endpoints.
 * Updated to match MOBILE_API_DOCUMENTATION.md
 * 
 * IMPORTANT: Holders use National ID + OTP authentication, NOT email/password!
 */
import { ApiError, ApiClient } from '../api/client';
import { getApiConfig } from '../api/config';
import { toUserFriendlyError } from '../errorHandling/userFriendlyErrors';
import { resetPINWithOTP } from './holderAuth';

// ── Raw backend response shapes ──────────────────────────────────────────────

/** Shape returned by POST /api/auth/holder/request-otp/ */
export interface RequestOTPResponse {
  status: string;
  masked_phone: string;
  account_exists?: boolean;
  message?: string;
  otp_for_testing?: string; // Only in development
}

/** 
 * Shape returned by POST /api/auth/holder/register/ 
 * 
 * SECURITY: Contains critical authentication tokens
 * - sync_token: Unique per holder, used for sync requests (store securely)
 * - JWT tokens: Used for API authentication (access + refresh)
 * 
 * Backend generates unique sync_token and hashes it before database storage
 */
export interface RegisterHolderResponse {
  success: boolean;
  message: string;
  is_recovery?: boolean;
  user: {
    id: string;
    national_id: string;
    phone_number?: string;
    name: string;
    full_name: string;
    username?: string;
    role: string;
    national_id_verified: boolean;
    // Profile data from National ID system
    date_of_birth?: string;
    gender?: string;
    address?: string;
    phone?: string;
    photo?: string; // Base64 or URL to profile photo
  };
  identity?: {
    id: string;
    full_name: string;
    dob: string;
    gender: string;
    address: string;
    photo?: string;
    ekyc_timestamp?: string;
  };
  wallet: {
    id: string;
    name: string;
    device_id?: string;
    created_at?: string;
  };
  did: string;
  sync_token: string;  // CRITICAL: Store securely, used for all sync requests
  tokens: {
    access: string;   // JWT access token (expires in 1 hour)
    refresh: string;  // JWT refresh token (for getting new access tokens)
  };
}

/** Shape returned by POST /api/token/refresh/ */
export interface TokenRefreshResponse {
  access: string;
  refresh?: string;
}

/** Shape returned by GET /api/users/profile/ */
export interface UserProfileResponse {
  id: string;
  national_id: string;
  username?: string;
  role: string;
  national_id_verified: boolean;
  is_active: boolean;
  created_at: string;
  identity: {
    full_name: string;
    dob: string;
    gender: string;
    address: string;
    photo?: string;
  };
  did: string;
}

/** 
 * Shape for sync request 
 * 
 * SECURITY: sync_token is sent in the request body (not as a header)
 * Backend validates sync_token and returns ONLY that holder's data
 */
export interface SyncRequest {
  sync_token: string;
  last_sync_timestamp?: string;
  offline_actions?: Array<{
    id: string;
    type: string;
    data: any;
    timestamp: string;
  }>;
}

/** 
 * Shape returned by POST /api/sync/ 
 * 
 * SECURITY: Backend filters all data by the sync_token holder
 * Only returns data belonging to the authenticated holder
 */
export interface SyncResponse {
  processed_actions: Array<{
    status: string;
    action_id: string;
  }>;
  conflicts: any[];
  updates: {
    profile_updated: boolean;
    new_credentials: any[];
    revoked_credentials: any[];
    profile_data?: any;
  };
  sync_timestamp: string;
  new_sync_token?: string;  // Backend can rotate token for security
}

// ── API class ────────────────────────────────────────────────────────────────

class AuthApi {
  private readonly client: ApiClient;

  constructor() {
    this.client = new ApiClient(getApiConfig());
  }

  /**
   * Step 1: Request OTP for holder registration
   * POST /api/auth/holder/request-otp/
   * 
   * Sends OTP to the phone number registered with the National ID.
   * 
   * AUTHORIZATION: Public endpoint (AllowAny)
   * Backend security: Rate limited (3 requests per 5 minutes per National ID)
   * OTP expires in 5 minutes and is one-time use only
   * 
   * @param nationalId - 12-digit National ID number
   * @returns Promise<RequestOTPResponse> - Masked phone number and OTP (dev only)
   */
  /**
   * Core error wrapper for all API methods
   */
  private async wrap<T>(call: () => Promise<T>): Promise<T> {
    try {
      return await call();
    } catch (error) {
      if (error instanceof ApiError) {
        // Just re-throw the original ApiError
        // The UI Layer (useSignup, etc.) will catch this and use toUserFriendlyError
        // to display a friendly message to the user.
        throw error;
      }
      throw error;
    }
  }

  async requestOTP(nationalId: string): Promise<RequestOTPResponse> {
    return this.wrap(() => 
      this.client.post<RequestOTPResponse>('/auth/holder/request-otp/', {
        national_id: nationalId,
      })
    );
  }

  /**
   * Step 2: Register a new holder with OTP
   * POST /api/auth/holder/register/
   * 
   * This is the ONLY registration step. No email/password needed!
   * Requires device_id and public_key for device-based authentication.
   * 
   * AUTHORIZATION: Public endpoint (AllowAny)
   * Backend security: Requires valid OTP, National ID must be unique
   * Backend generates: Unique sync_token (hashed in database)
   * 
   * Returns:
   * - sync_token: For future sync requests (store securely)
   * - JWT tokens: For API authentication
   * - User data: For local storage
   * 
   * Account Recovery:
   * - If user already exists, backend returns error_national_id_exists_ask_phone
   * - App should prompt user for phone number and retry with phone_number field
   * - Backend verifies phone matches records and creates new device wallet
   * 
   * @param nationalId - 12-digit National ID number
   * @param otp - 6-digit OTP from SMS
   * @param deviceId - Unique device identifier
   * @param publicKey - Device public key for authentication
   * @param phoneNumber - Optional phone number for account recovery
   * @returns Promise<RegisterHolderResponse> - Complete registration data
   */
  async registerHolder(
    nationalId: string,
    otp: string,
    deviceId: string,
    publicKey: string,
    phoneNumber?: string,
  ): Promise<RegisterHolderResponse> {
    const body: any = {
      national_id: nationalId,
      otp: otp,
      device_id: deviceId,
      public_key: publicKey,
    };
    
    // Add phone number if provided (for account recovery)
    if (phoneNumber) {
      body.phone_number = phoneNumber;
    }
    
    return this.wrap(() => 
      this.client.post<RegisterHolderResponse>('/auth/holder/register/', body)
    );
  }

  /**
   * Sync data with server
   * POST /api/sync/
   * 
   * Used for offline-first synchronization.
   * 
   * AUTHORIZATION: This endpoint validates sync_token from the request body.
   * Backend permission: AllowAny (but validates sync_token internally)
   * Backend logic: Hashes sync_token and looks up holder in database
   * Returns: ONLY the authenticated holder's data
   * 
   * @param syncRequest - Contains sync_token, last_sync_timestamp, offline_actions
   * @returns Promise<SyncResponse> - Holder-specific updates and processed actions
   */
  async syncData(syncRequest: SyncRequest): Promise<SyncResponse> {
    return this.wrap(() => 
      this.client.post<SyncResponse>('/sync/', syncRequest)
    );
  }

  /**
   * Exchange a refresh token for a new access token.
   * POST /api/token/refresh/
   */
  async refreshToken(refreshToken: string): Promise<TokenRefreshResponse> {
    return this.wrap(() => 
      this.client.post<TokenRefreshResponse>('/token/refresh/', {
        refresh: refreshToken,
      })
    );
  }

  /**
   * Fetch the latest profile for the authenticated user.
   * GET /api/users/profile/
   * 
   * Used during the online-sync step after the wallet reconnects.
   * 
   * AUTHORIZATION: Requires JWT Bearer token in Authorization header
   * Backend permission: IsAuthenticated
   * Backend logic: Returns request.user profile only
   * Returns: ONLY the authenticated user's profile data
   * 
   * @param accessToken - JWT access token
   * @returns Promise<UserProfileResponse> - User profile data
   */
  async getProfile(accessToken: string): Promise<UserProfileResponse> {
    return this.wrap(() => 
      this.client.get<UserProfileResponse>('/users/profile/', accessToken)
    );
  }

  /**
   * Logout on the server (invalidates refresh token).
   * POST /api/auth/logout/
   * Fire-and-forget: if offline, we still clear local data.
   */
  async logout(accessToken: string): Promise<void> {
    try {
      await this.client.post('/auth/logout/', undefined, accessToken);
    } catch (e) {
      console.warn('[AuthApi] Logout failed (offline?), ignoring:', e);
    }
  }

  /**
   * Request OTP for PIN reset (forgot PIN flow)
   * POST /api/auth/holder/request-otp-pin-reset/
   * 
   * Sends OTP to phone number for users who forgot their PIN.
   */
  async requestOTPForPINReset(nationalId: string): Promise<RequestOTPResponse> {
    return this.wrap(() => 
      this.client.post<RequestOTPResponse>('/auth/holder/request-otp-pin-reset/', {
        national_id: nationalId,
      })
    );
  }

  /**
   * Reset PIN with OTP verification
   * POST /api/auth/holder/reset-pin/
   * 
   * Allows user to reset their PIN after OTP verification.
   */
  async resetPINWithOTP(
    nationalId: string,
    otp: string,
    deviceId: string,
    publicKey: string,
  ): Promise<{ success: boolean; message: string }> {
    return this.wrap(() => 
      this.client.post<{ success: boolean; message: string }>('/auth/holder/reset-pin/', {
        national_id: nationalId,
        otp: otp,
        device_id: deviceId,
        public_key: publicKey,
      })
    );
  }

  /**
   * Get Wallets
   * GET /api/wallets/
   * 
   * Fetches all wallets for the authenticated user
   * 
   * AUTHORIZATION: Requires JWT Bearer token (IsAuthenticated)
   * Backend permission: IsAuthenticated
   * Returns: ONLY the authenticated user's wallets
   */
  async getWallets(accessToken: string): Promise<Array<{
    id: string,
    wallet_name: string;
    device_id: string;
    created_at: string;
    primary_did: string;
    did_count: number;
  }>> {
    return this.wrap(() => this.client.get('/wallets/', accessToken));
  }

  /**
   * Get DIDs
   * GET /api/wallet/dids/
   * 
   * Fetches all DIDs for the authenticated user
   * 
   * AUTHORIZATION: Requires JWT Bearer token (IsAuthenticated)
   * Backend permission: IsAuthenticated
   * Returns: ONLY the authenticated user's DIDs with keys
   */
  async getDIDs(accessToken: string): Promise<Array<{
    id: string;
    did: string;
    method: string;
    is_primary: boolean;
    created_at: string;
    wallet_id: string;
    wallet_name: string;
    key_count: number;
    keys: Array<{
      id: string;
      public_key: string;
      algorithm: string;
      created_at: string;
    }>;
  }>> {
    return this.wrap(() => this.client.get('/wallet/dids/', accessToken));
  }
}

export const authApi = new AuthApi();
