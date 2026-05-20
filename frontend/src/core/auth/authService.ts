import { baseClient } from '@/core/api/baseClient';
import { authStore } from './authStore';
import { User, Organization } from '@/core/types/global.types';

interface LoginResponse {
  token?: string;
  tokens?: {
    access: string;
    refresh: string;
  };
  refresh?: string;
  user: User;
  organization?: Organization;
  success?: boolean;
}

export interface HolderRequestOtpResponse {
  status: string;
  masked_phone: string;
  account_exists: boolean;
  message: string;
  otp_for_testing?: string;
}

export interface HolderRegistrationPayload {
  national_id: string;
  otp: string;
  email: string;
  password: string;
  username: string;
  phone_number?: string;
}

export interface HolderRegistrationResponse {
  success: boolean;
  message: string;
  is_recovery: boolean;
  user: User;
  identity?: any;
  tokens: {
    refresh: string;
    access: string;
  };
}

/**
 * Auth Service - Handles authentication API calls
 */
export const authService = {
  /**
   * Request OTP for Holder via National ID
   */
  requestHolderOtp: async (national_id: string): Promise<HolderRequestOtpResponse> => {
    const response = await baseClient.post<HolderRequestOtpResponse>('/auth/holder/request-otp/', {
      national_id,
    });
    return response.data;
  },

  /**
   * Register or Set up Web Login for Holder
   */
  registerHolderWeb: async (payload: HolderRegistrationPayload): Promise<HolderRegistrationResponse> => {
    const response = await baseClient.post<HolderRegistrationResponse>('/auth/holder/web/register/', payload);
    const data = response.data;

    // Normalizing tokens
    const accessToken = data.tokens?.access;
    const refreshToken = data.tokens?.refresh;

    if (accessToken) {
      authStore.setToken(accessToken);
    }
    if (refreshToken) {
      authStore.setRefreshToken(refreshToken);
    }

    if (data.user) {
      authStore.setUser(data.user);
    }

    return data;
  },

  /**
   * Login user
   */
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const response = await baseClient.post<LoginResponse>('/auth/login/', {
      email,
      password,
    });

    const data = response.data;

    // Extract tokens
    const accessToken = data.token || data.tokens?.access;
    const refreshToken = data.refresh || data.tokens?.refresh;

    if (!accessToken) {
      throw new Error('Login response did not include an access token');
    }

    // Store tokens
    authStore.setToken(accessToken);
    if (refreshToken) {
      authStore.setRefreshToken(refreshToken);
    }

    // Normalize and store user
    const normalizedUser: User = {
      ...data.user,
      organization_id: data.user?.organization_id || data.organization?.id,
      organization: data.organization || data.user?.organization,
    };

    authStore.setUser(normalizedUser);

    return data;
  },

  /**
   * Logout user
   */
  logout: async (): Promise<void> => {
    try {
      await baseClient.post('/auth/logout/');
    } catch (error) {
      console.error('Logout API error:', error);
    }

    authStore.clearSession();
  },

  /**
   * Get current session
   */
  getSession: () => {
    return authStore.getSession();
  },

  /**
   * Get stored user
   */
  getStoredUser: () => {
    return authStore.getUser();
  },

  /**
   * Change User Password
   */
  changePassword: async (currentPassword: string, newPassword: string): Promise<void> => {
    await baseClient.post('/auth/change-password/', {
      current_password: currentPassword,
      new_password: newPassword,
    });
  },
};
