import { ApiClient, ApiError } from './api/client';
import { getApiConfig } from './api/config';
import type { User as ApiUser, LoginResponse } from './api/types';
import { storageService } from './storageService';

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  roles?: string[];
  walletDid?: string;
  dob?: string;
  profilePicture?: string; // Base64 encoded image
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
}

class AuthService {
  private readonly AUTH_KEY = 'auth_state';
  private readonly TOKEN_KEY = 'auth_token';
  private readonly REFRESH_TOKEN_KEY = 'refresh_token';
  private apiClient: ApiClient;

  constructor() {
    const config = getApiConfig();
    this.apiClient = new ApiClient(config);
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  /**
   * Convert API user to local user format
   */
  private convertApiUser(apiUser: ApiUser): User {
    return {
      id: apiUser.id,
      fullName: apiUser.full_name,
      email: apiUser.email,
      phone: apiUser.phone,
      roles: apiUser.roles,
    };
  }

  async getAuthState(): Promise<AuthState> {
    try {
      const token = await storageService.retrieveData<string>(this.TOKEN_KEY);
      const user = await storageService.retrieveData<User>(this.AUTH_KEY);

      return {
        isAuthenticated: !!token && !!user,
        user: user || null,
        token: token || null,
      };
    } catch (error) {
      console.error('getAuthState error:', error);
      return {
        isAuthenticated: false,
        user: null,
        token: null,
      };
    }
  }

  async register(fullName: string, email: string, password: string, phone?: string): Promise<User> {
    try {
      const normalizedEmail = this.normalizeEmail(email);
      console.log('AuthService: Starting registration for', normalizedEmail);

      if (!fullName?.trim() || !normalizedEmail || !password) {
        throw new Error('Full name, email, and password are required.');
      }
      if (!normalizedEmail.includes('@')) {
        throw new Error('Please enter a valid email address.');
      }

      // Call backend API
      const response: LoginResponse = await this.apiClient.post('/identity/register/', {
        email: normalizedEmail,
        password,
        full_name: fullName,
        phone,
      });

      // Convert and store user data
      const user = this.convertApiUser(response.user);
      await storageService.storeData(this.AUTH_KEY, user);
      await storageService.storeData(this.TOKEN_KEY, response.tokens.access);
      await storageService.storeData(this.REFRESH_TOKEN_KEY, response.tokens.refresh);

      console.log('AuthService: Registration successful');
      return user;
    } catch (error) {
      console.error('AuthService: Registration error:', error);
      
      if (error instanceof ApiError) {
        if (error.status === 400 && error.body?.errors) {
          const messages = Object.entries(error.body.errors)
            .map(([field, errors]) => `${field}: ${errors.join(', ')}`)
            .join('; ');
          throw new Error(`Validation failed: ${messages}`);
        }
        throw new Error(error.body?.detail || 'Registration failed');
      }
      
      throw new Error('Registration failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  }

  async login(email: string, password: string): Promise<User> {
    try {
      const normalizedEmail = this.normalizeEmail(email);
      console.log('AuthService: Starting login for', normalizedEmail);

      if (!normalizedEmail || !password) {
        throw new Error('Email and password are required.');
      }
      if (!normalizedEmail.includes('@')) {
        throw new Error('Please enter a valid email address.');
      }

      // Call backend API
      const response: LoginResponse = await this.apiClient.post('/identity/login/', {
        email: normalizedEmail,
        password,
      });

      // Convert and store user data
      const user = this.convertApiUser(response.user);
      await storageService.storeData(this.AUTH_KEY, user);
      await storageService.storeData(this.TOKEN_KEY, response.tokens.access);
      await storageService.storeData(this.REFRESH_TOKEN_KEY, response.tokens.refresh);

      console.log('AuthService: Login successful');
      return user;
    } catch (error) {
      console.error('AuthService: Login error:', error);
      
      if (error instanceof ApiError) {
        if (error.status === 401) {
          throw new Error('Invalid email or password.');
        }
        if (error.status === 400 && error.body?.errors) {
          const messages = Object.entries(error.body.errors)
            .map(([field, errors]) => `${field}: ${errors.join(', ')}`)
            .join('; ');
          throw new Error(`Validation failed: ${messages}`);
        }
        if (error.status === -1) {
          throw new Error('Network error. Please check your connection.');
        }
        throw new Error(error.body?.detail || 'Login failed');
      }
      
      throw new Error('Login failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  }

  async logout(): Promise<void> {
    try {
      console.log('AuthService: Logging out');
      
      // Get token for backend logout call
      const token = await storageService.retrieveData<string>(this.TOKEN_KEY);
      
      // Call backend logout endpoint if we have a token
      if (token) {
        try {
          await this.apiClient.post('/identity/logout/', undefined, token);
        } catch (error) {
          // Log but don't fail logout if backend call fails
          console.warn('Backend logout failed:', error);
        }
      }
      
      // Clear local storage
      await storageService.deleteData(this.AUTH_KEY);
      await storageService.deleteData(this.TOKEN_KEY);
      await storageService.deleteData(this.REFRESH_TOKEN_KEY);
      
      console.log('AuthService: Logout successful');
    } catch (error) {
      console.error('AuthService: Logout error:', error);
    }
  }

  async getToken(): Promise<string | null> {
    return storageService.retrieveData<string>(this.TOKEN_KEY);
  }

  async getUser(): Promise<User | null> {
    return storageService.retrieveData<User>(this.AUTH_KEY);
  }

  async updateUserProfile(user: User): Promise<void> {
    try {
      await storageService.storeData(this.AUTH_KEY, user);
      console.log('AuthService: User profile updated successfully');
    } catch (error) {
      console.error('AuthService: Update profile error:', error);
      throw new Error('Failed to update profile');
    }
  }

  // Legacy methods for backward compatibility (deprecated)
  async signup(fullName: string, email: string, password: string, dob?: string): Promise<User> {
    return this.register(fullName, email, password);
  }

  async resetPassword(email: string, newPassword: string): Promise<void> {
    throw new Error('Password reset not yet implemented with backend API');
  }
}

export const authService = new AuthService();
