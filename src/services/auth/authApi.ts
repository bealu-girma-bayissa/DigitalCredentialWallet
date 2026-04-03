/**
 * authApi.ts
 *
 * Low-level HTTP calls to the backend auth + user endpoints.
 * Each method maps 1-to-1 to a backend route so it is easy to find
 * which endpoint a call corresponds to.
 */
import { ApiClient } from '../api/client';
import { getApiConfig } from '../api/config';

// ── Raw backend response shapes ──────────────────────────────────────────────

/** Shape returned by POST /api/identity/auth/register-holder/ */
export interface RegisterHolderResponse {
  success?: boolean;
  user: {
    id: string;
    email: string;
    name?: string;
    username?: string;
    role?: string;
    fin?: string;
    did?: string;
    national_id_verified: boolean;
    is_active?: boolean;
    created_at?: string;
    identity: {
      fayda_sub: string;
      full_name: string;
      dob: string;
      gender: string;
      address: string;
      photo?: string;
      ekyc_timestamp?: string;
    };
  };
  tokens?: {
    access: string;
    refresh: string;
  };
  token?: string; // New flat token field
  refresh?: string; // New flat refresh field
}

/** Shape returned by POST /api/identity/auth/login/ */
export interface LoginResponse {
  success?: boolean;
  user: {
    id: string;
    email: string;
    name?: string;
    username?: string;
    role?: string;
    fin?: string;
    did?: string;
    national_id_verified: boolean;
    is_active?: boolean;
    created_at?: string;
    identity?: {
      fayda_sub: string;
      full_name: string;
      dob: string;
      gender: string;
      address: string;
      photo?: string;
      ekyc_timestamp?: string;
    };
  };
  tokens?: {
    access: string;
    refresh: string;
  };
  token?: string; // New flat token field
  refresh?: string; // New flat refresh field
}

/** Shape returned by POST /api/identity/auth/refresh/ */
export interface TokenRefreshResponse {
  access: string;
  refresh?: string; // some backends rotate refresh too
}

/** Shape returned by GET /api/identity/users/profile/ */
export interface UserProfileResponse {
  id: string;
  email: string;
  username?: string;
  role?: string;
  fin?: string;
  did?: string;
  national_id_verified: boolean;
  is_active?: boolean;
  created_at?: string;
  identity: {
    fayda_sub: string;
    full_name: string;
    dob: string;
    gender: string;
    address: string;
    photo?: string;
    ekyc_timestamp?: string;
  };
}

// ── API class ────────────────────────────────────────────────────────────────

class AuthApi {
  private readonly client: ApiClient;

  constructor() {
    this.client = new ApiClient(getApiConfig());
  }

  /**
   * Register a new holder.
   * POST /api/identity/auth/register-holder/
   * Requires an internet connection — this is the ONLY mandatory online step.
   */
  async registerHolder(
    email: string,
    password: string,
    fin: string,
    otp: string,
  ): Promise<RegisterHolderResponse> {
    return this.client.post<RegisterHolderResponse>('/auth/register-holder/', {
      email,
      password,
      fin,
      otp,
    });
  }

  /**
   * Standard email+password login.
   * POST /api/identity/auth/login/
   * Used when the wallet is online and needs a fresh token.
   */
  async login(email: string, password: string): Promise<LoginResponse> {
    return this.client.post<LoginResponse>('/auth/login/', { email, password });
  }

  /**
   * Exchange a refresh token for a new access token.
   * POST /api/identity/auth/refresh/
   */
  async refreshToken(refreshToken: string): Promise<TokenRefreshResponse> {
    return this.client.post<TokenRefreshResponse>('/auth/refresh/', {
      refresh: refreshToken,
    });
  }

  /**
   * Fetch the latest profile for the authenticated user.
   * GET /api/identity/users/profile/
   * Used during the online-sync step after the wallet reconnects.
   */
  async getProfile(accessToken: string): Promise<UserProfileResponse> {
    return this.client.get<UserProfileResponse>('/users/profile/', accessToken);
  }

  /**
   * Logout on the server (invalidates refresh token).
   * POST /api/identity/auth/logout/
   * Fire-and-forget: if offline, we still clear local data.
   */
  async logout(accessToken: string): Promise<void> {
    await this.client.post('/auth/logout/', undefined, accessToken);
  }

  /**
   * Change password for current user.
   * POST /api/identity/auth/change-password/
   */
  async changePassword(
    oldPassword: string,
    newPassword: string,
    accessToken: string,
  ): Promise<void> {
    await this.client.post(
      '/auth/change-password/',
      { old_password: oldPassword, new_password: newPassword },
      accessToken,
    );
  }

  async forgotPassword(email: string): Promise<void> {
    await this.client.post('/auth/forgot-password/', { email });
  }

  async resetPassword(email: string, verificationCode: string, newPassword: string): Promise<void> {
    await this.client.post('/auth/reset-password/', {
      email,
      verification_code: verificationCode,
      new_password: newPassword,
    });
  }
}

export const authApi = new AuthApi();
