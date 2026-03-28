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

/** Shape returned by POST /api/auth/register-holder/ */
export interface RegisterHolderResponse {
  user: {
    id: string;
    email: string;
    national_id_verified: boolean;
    identity: {
      full_name: string;
      dob: string;
      gender: string;
      address: string;
    };
    profile_photo?: string | null;
  };
  tokens: {
    access: string;
    refresh: string;
  };
}

/** Shape returned by POST /api/auth/login/ */
export interface LoginResponse {
  user: {
    id: string;
    email: string;
    national_id_verified: boolean;
    identity?: {
      full_name: string;
      dob: string;
      gender: string;
      address: string;
    };
    profile_photo?: string | null;
  };
  tokens: {
    access: string;
    refresh: string;
  };
}

/** Shape returned by POST /api/auth/refresh/ */
export interface TokenRefreshResponse {
  access: string;
  refresh?: string; // some backends rotate refresh too
}

/** Shape returned by GET /api/users/profile/ */
export interface UserProfileResponse {
  user: {
    id: string;
    email: string;
    national_id_verified: boolean;
    identity: {
      full_name: string;
      dob: string;
      gender: string;
      address: string;
    };
    profile_photo?: string | null;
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
   * POST /api/auth/register-holder/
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
   * POST /api/auth/login/
   * Used when the wallet is online and needs a fresh token.
   */
  async login(email: string, password: string): Promise<LoginResponse> {
    return this.client.post<LoginResponse>('/auth/login/', { email, password });
  }

  /**
   * Exchange a refresh token for a new access token.
   * POST /api/auth/refresh/
   */
  async refreshToken(refreshToken: string): Promise<TokenRefreshResponse> {
    return this.client.post<TokenRefreshResponse>('/auth/refresh/', {
      refresh: refreshToken,
    });
  }

  /**
   * Fetch the latest profile for the authenticated user.
   * GET /api/users/profile/
   * Used during the online-sync step after the wallet reconnects.
   */
  async getProfile(accessToken: string): Promise<UserProfileResponse> {
    return this.client.get<UserProfileResponse>('/users/profile/', accessToken);
  }

  /**
   * Logout on the server (invalidates refresh token).
   * POST /api/auth/logout/
   * Fire-and-forget: if offline, we still clear local data.
   */
  async logout(accessToken: string): Promise<void> {
    await this.client.post('/auth/logout/', undefined, accessToken);
  }

  /**
   * Change password for current user.
   * POST /api/auth/change-password/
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
}

export const authApi = new AuthApi();
