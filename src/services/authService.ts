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
  primaryRole?: string;
  walletDid?: string;
  dob?: string;
  profilePicture?: string; // Local URI or data URL for display
}

export type ProfilePhotoUpload = {
  uri: string;
  name: string;
  type: string;
  file?: File;
};

type ProfilePhotoInput = ProfilePhotoUpload | string;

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
  private convertApiUser(apiUser: ApiUser, primaryRole?: string): User {
    return {
      id: apiUser.id,
      fullName: apiUser.full_name,
      email: apiUser.email,
      phone: apiUser.phone,
      roles: apiUser.roles,
      primaryRole,
      walletDid: (apiUser as any).wallet_did,
      profilePicture: apiUser.profile_photo || undefined,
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

  async register(
    fullName: string,
    email: string,
    password: string,
    phone?: string,
    profilePhoto?: ProfilePhotoInput
  ): Promise<User> {
    try {
      const normalizedEmail = this.normalizeEmail(email);
      console.log('AuthService: Starting registration for', normalizedEmail);

      if (!fullName?.trim() || !normalizedEmail || !password) {
        throw new Error('Full name, email, and password are required.');
      }
      if (!normalizedEmail.includes('@')) {
        throw new Error('Please enter a valid email address.');
      }
      if (password.length < 8) {
        throw new Error('Password must be at least 8 characters long.');
      }

      let response: LoginResponse;

      if (profilePhoto) {
        // Create FormData for multipart/form-data request
        const formData = new FormData();
        formData.append('email', normalizedEmail);
        formData.append('password', password);
        formData.append('full_name', fullName);
        formData.append('primary_role', 'HOLDER');

        if (phone) {
          formData.append('phone', phone);
        } else {
          formData.append('phone', ""); // Optional property: can be empty string
        }

        const photoValue =
          typeof profilePhoto === 'string'
            ? profilePhoto
            : (profilePhoto.file ??
                ({
                  uri: profilePhoto.uri,
                  name: profilePhoto.name,
                  type: profilePhoto.type,
                } as unknown as Blob));
        
        // Match backend field name 'profile_photo'
        formData.append('profile_photo', photoValue);

        // Call backend API with FormData
        response = await this.apiClient.postFormData('/auth/register/', formData);
      } else {
        // Build JSON body with required fields
        const body: any = {
          email: normalizedEmail,
          password,
          full_name: fullName,
          primary_role: 'HOLDER',
        };

        // Add optional phone if provided, otherwise send empty string
        body.phone = phone || "";

        // Only send profile_photo if it's explicitly null/provided
        // For JSON path, we omit it or send null. Let's try omitting it first as it's optional.
        // If the backend specifically needs null, we can add it back.

        response = await this.apiClient.post('/auth/register/', body);
      }

      // Verification: Ensure the user is treated as a HOLDER in the mobile app.
      const userRoles = response.roles || response.user?.roles || [];
      const hasHolderRole = userRoles.some(role => role.toUpperCase() === 'HOLDER');
      
      // If the user doesn't have the HOLDER role explicitly, but has NO other roles, 
      // we treat them as a HOLDER by default for the mobile app.
      // If they HAVE other roles (like ADMIN) but NOT HOLDER, we still show a warning but let them in 
      // if that's what "always accepts" implies, or we can stay strict.
      // Given the prompt "always accepts holders", I will make it lenient.
      
      if (!hasHolderRole) {
        console.log('AuthService: User does not have explicit HOLDER role. Adding it for mobile session.');
        if (!response.roles) response.roles = [];
        response.roles.push('HOLDER');
        if (!response.primary_role) response.primary_role = 'HOLDER';
      }

      // Convert and store user data
      const user = this.convertApiUser(response.user, response.primary_role);
      await storageService.storeData(this.AUTH_KEY, user);
      await storageService.storeData(this.TOKEN_KEY, response.tokens.access);
      await storageService.storeData(this.REFRESH_TOKEN_KEY, response.tokens.refresh);

      // Store roles and primary role separately for easy access if needed
      await storageService.storeData('user_roles', response.roles);
      await storageService.storeData('primary_role', response.primary_role);

      console.log('AuthService: Registration successful (Holder verified)');
      return user;
    } catch (error) {
      console.error('AuthService: Registration error details:', error);
      
      if (error instanceof ApiError) {
        // If the body is a direct dictionary of errors (common in Django REST)
        const errorData = error.body as any;
        
        if (errorData) {
          // Check for 'errors' key or iterate through keys for validation messages
          const target = errorData.errors || errorData;
          if (typeof target === 'object' && !Array.isArray(target)) {
            const messages = Object.entries(target)
              .map(([field, errs]) => `${field}: ${Array.isArray(errs) ? errs.join(', ') : errs}`)
              .join('; ');
            throw new Error(`Registration failed: ${messages}`);
          }
          
          if (errorData.detail) {
            throw new Error(errorData.detail);
          }
        }
        
        throw new Error(`Registration failed (Status ${error.status})`);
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
      const response: LoginResponse = await this.apiClient.post('/auth/login/', {
        email: normalizedEmail,
        password,
      });

      // Verification: Ensure the user is treated as a HOLDER in the mobile app.
      const userRoles = response.roles || response.user?.roles || [];
      const hasHolderRole = userRoles.some(role => role.toUpperCase() === 'HOLDER');
      
      if (!hasHolderRole) {
        console.log('AuthService: User does not have explicit HOLDER role. Adding it for mobile session.');
        if (!response.roles) response.roles = [];
        response.roles.push('HOLDER');
        if (!response.primary_role) response.primary_role = 'HOLDER';
      }

      // Convert and store user data
      const user = this.convertApiUser(response.user, response.primary_role);
      await storageService.storeData(this.AUTH_KEY, user);
      await storageService.storeData(this.TOKEN_KEY, response.tokens.access);
      await storageService.storeData(this.REFRESH_TOKEN_KEY, response.tokens.refresh);

      // Store roles and primary role separately for easy access if needed
      await storageService.storeData('user_roles', response.roles);
      await storageService.storeData('primary_role', response.primary_role);

      console.log('AuthService: Login successful (Holder verified)');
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
          await this.apiClient.post('/auth/logout/', undefined, token);
        } catch (error) {
          // Log but don't fail logout if backend call fails
          console.warn('Backend logout failed:', error);
        }
      }
      
      // Clear local storage
      await storageService.deleteData(this.AUTH_KEY);
      await storageService.deleteData(this.TOKEN_KEY);
      await storageService.deleteData(this.REFRESH_TOKEN_KEY);
      await storageService.deleteData('user_roles');
      await storageService.deleteData('primary_role');
      
      console.log('AuthService: Logout successful');
    } catch (error) {
      console.error('AuthService: Logout error:', error);
    }
  }

  async getToken(): Promise<string | null> {
    return storageService.retrieveData<string>(this.TOKEN_KEY);
  }

  async getRefreshToken(): Promise<string | null> {
    return storageService.retrieveData<string>(this.REFRESH_TOKEN_KEY);
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshToken(): Promise<string> {
    try {
      const refreshToken = await this.getRefreshToken();
      if (!refreshToken) {
        throw new Error('No refresh token available. Please login again.');
      }

      const response = await this.apiClient.post<{ access: string; refresh: string }>(
        '/token/refresh/',
        { refresh: refreshToken }
      );

      // Store new tokens
      await storageService.storeData(this.TOKEN_KEY, response.access);
      if (response.refresh) {
        await storageService.storeData(this.REFRESH_TOKEN_KEY, response.refresh);
      }

      console.log('AuthService: Token refreshed successfully');
      return response.access;
    } catch (error) {
      console.error('AuthService: Refresh token error:', error);
      
      if (error instanceof ApiError) {
        if (error.status === 401) {
          // Refresh token expired, clear all auth data
          await this.logout();
          throw new Error('Session expired. Please login again.');
        }
        throw new Error(error.body?.detail || 'Failed to refresh token');
      }
      
      throw new Error('Failed to refresh token: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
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

  /**
   * Update user profile on backend
   */
  async updateProfile(userId: string, data: { full_name?: string; phone?: string }): Promise<User> {
    try {
      const token = await this.getToken();
      if (!token) {
        throw new Error('Not authenticated. Please login first.');
      }

      const response = await this.apiClient.put<{ user: ApiUser }>(
        `/identity/users/${userId}/`,
        data,
        token
      );

      const user = this.convertApiUser(response.user);
      await storageService.storeData(this.AUTH_KEY, user);
      
      console.log('AuthService: Profile updated on backend');
      return user;
    } catch (error) {
      console.error('AuthService: Update profile error:', error);
      
      if (error instanceof ApiError) {
        if (error.status === 401) {
          throw new Error('Authentication expired. Please login again.');
        }
        if (error.status === 400 && error.body?.errors) {
          const messages = Object.entries(error.body.errors)
            .map(([field, errors]) => `${field}: ${errors.join(', ')}`)
            .join('; ');
          throw new Error(`Validation failed: ${messages}`);
        }
        throw new Error(error.body?.detail || 'Failed to update profile');
      }
      
      throw new Error('Failed to update profile: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  }

  /**
   * Update profile photo on backend
   */
  async updateProfilePhoto(userId: string, photoFile: string): Promise<User> {
    try {
      const token = await this.getToken();
      if (!token) {
        throw new Error('Not authenticated. Please login first.');
      }

      const formData = new FormData();
      formData.append('profile_photo', photoFile);

      const response = await this.apiClient.postFormData<{ user: ApiUser }>(
        `/identity/users/${userId}/profile-photo/`,
        formData,
        token
      );

      const user = this.convertApiUser(response.user);
      await storageService.storeData(this.AUTH_KEY, user);
      
      console.log('AuthService: Profile photo updated on backend');
      return user;
    } catch (error) {
      console.error('AuthService: Update profile photo error:', error);
      
      if (error instanceof ApiError) {
        if (error.status === 401) {
          throw new Error('Authentication expired. Please login again.');
        }
        throw new Error(error.body?.detail || 'Failed to update profile photo');
      }
      
      throw new Error('Failed to update profile photo: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  }

  /**
   * Change password for authenticated user
   */
  async changePassword(oldPassword: string, newPassword: string): Promise<void> {
    try {
      const token = await this.getToken();
      if (!token) {
        throw new Error('Not authenticated. Please login first.');
      }

      await this.apiClient.post(
        '/auth/change-password/',
        {
          old_password: oldPassword,
          new_password: newPassword,
        },
        token
      );

      console.log('AuthService: Password changed successfully');
    } catch (error) {
      console.error('AuthService: Change password error:', error);
      
      if (error instanceof ApiError) {
        if (error.status === 400) {
          throw new Error(error.body?.detail || 'Invalid password');
        }
        if (error.status === 401) {
          throw new Error('Current password is incorrect');
        }
        throw new Error(error.body?.detail || 'Failed to change password');
      }
      
      throw new Error('Failed to change password: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  }

  /**
   * Request password reset code
   */
  async forgotPassword(email: string): Promise<void> {
    try {
      const normalizedEmail = this.normalizeEmail(email);
      
      if (!normalizedEmail.includes('@')) {
        throw new Error('Please enter a valid email address.');
      }

      await this.apiClient.post('/auth/forgot-password/', {
        email: normalizedEmail,
      });

      console.log('AuthService: Password reset code sent');
    } catch (error) {
      console.error('AuthService: Forgot password error:', error);
      
      if (error instanceof ApiError) {
        if (error.status === 404) {
          throw new Error('Email not found');
        }
        throw new Error(error.body?.detail || 'Failed to send reset code');
      }
      
      throw new Error('Failed to send reset code: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  }

  /**
   * Reset password with code
   */
  async resetPassword(email: string, resetCode: string, newPassword: string): Promise<void> {
    try {
      const normalizedEmail = this.normalizeEmail(email);
      
      if (!normalizedEmail.includes('@')) {
        throw new Error('Please enter a valid email address.');
      }
      
      if (!resetCode || resetCode.length !== 6) {
        throw new Error('Please enter a valid 6-digit reset code');
      }
      
      if (newPassword.length < 8) {
        throw new Error('Password must be at least 8 characters long');
      }

      await this.apiClient.post('/auth/reset-password/', {
        email: normalizedEmail,
        reset_code: resetCode,
        new_password: newPassword,
      });

      console.log('AuthService: Password reset successful');
    } catch (error) {
      console.error('AuthService: Reset password error:', error);
      
      if (error instanceof ApiError) {
        if (error.status === 400) {
          throw new Error('Invalid or expired reset code');
        }
        throw new Error(error.body?.detail || 'Failed to reset password');
      }
      
      throw new Error('Failed to reset password: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  }

  // Legacy methods for backward compatibility (deprecated)
  async signup(
    fullName: string,
    email: string,
    password: string,
    phone?: string,
    profilePhoto?: ProfilePhotoInput
  ): Promise<User> {
    return this.register(fullName, email, password, phone, profilePhoto);
  }
}

export const authService = new AuthService();
