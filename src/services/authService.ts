import { storageService } from './storageService';
import * as Crypto from 'expo-crypto';

export interface User {
  id: string;
  fullName: string;
  email: string;
  walletDid?: string;
  dob?: string;
  profilePicture?: string; // Base64 encoded image
}

interface StoredCredentials {
  passwordSalt: string;
  passwordHash: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
}

class AuthService {
  private readonly AUTH_KEY = 'auth_state';
  private readonly TOKEN_KEY = 'auth_token';

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  private getUserKey(email: string): string {
    return 'user_' + this.normalizeEmail(email);
  }

  private getCredsKey(email: string): string {
    return 'creds_' + this.normalizeEmail(email);
  }

  private bytesToHex(bytes: Uint8Array): string {
    return Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  private async hashPassword(password: string, salt: string): Promise<string> {
    return Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      `${salt}:${password}`
    );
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

      const userKey = this.getUserKey(normalizedEmail);
      const credsKey = this.getCredsKey(normalizedEmail);

      const storedUser = await storageService.retrieveData<User>(userKey);
      const storedCreds = await storageService.retrieveData<StoredCredentials>(credsKey);

      if (!storedUser || !storedCreds) {
        throw new Error('No account found for this email. Please sign up first.');
      }

      const computedHash = await this.hashPassword(password, storedCreds.passwordSalt);
      if (computedHash !== storedCreds.passwordHash) {
        throw new Error('Incorrect password.');
      }

      const user: User = storedUser;
      const token = `token-${Date.now()}`;

      console.log('AuthService: Storing auth state');
      await storageService.storeData(this.AUTH_KEY, user);
      await storageService.storeData(this.TOKEN_KEY, token);
      console.log('AuthService: Auth state stored successfully');

      return user;
    } catch (error) {
      console.error('AuthService: Login error:', error);
      throw new Error('Login failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  }

  async signup(fullName: string, email: string, password: string, dob?: string): Promise<User> {
    try {
      const normalizedEmail = this.normalizeEmail(email);
      console.log('AuthService: Starting signup for', normalizedEmail);

      if (!fullName?.trim() || !normalizedEmail || !password) {
        throw new Error('Full name, email, and password are required.');
      }
      if (!normalizedEmail.includes('@')) {
        throw new Error('Please enter a valid email address.');
      }

      // Store user locally for login reference
      const userKey = this.getUserKey(normalizedEmail);
      const credsKey = this.getCredsKey(normalizedEmail);

      const existingUser = await storageService.retrieveData<User>(userKey);
      const existingCreds = await storageService.retrieveData<StoredCredentials>(credsKey);
      if (existingUser && existingCreds) {
        throw new Error('An account with this email already exists. Please login instead.');
      }

      const saltBytes = await Crypto.getRandomBytesAsync(16);
      const passwordSalt = this.bytesToHex(saltBytes);
      const passwordHash = await this.hashPassword(password, passwordSalt);

      // If the old demo login ever created a "ghost" user without credentials,
      // allow signup to complete the account by setting credentials now.
      const user: User = {
        ...(existingUser ?? {
          id: `user-${Date.now()}`,
          walletDid: `did:example:holder-${Date.now()}`,
          dob: dob || '1990-01-01',
        }),
        fullName: fullName.trim(),
        email: normalizedEmail,
        dob: dob || existingUser?.dob || '1990-01-01',
      };

      await storageService.storeData(userKey, user);
      await storageService.storeData<StoredCredentials>(credsKey, { passwordSalt, passwordHash });
      console.log('AuthService: Signup successful');

      return user;
    } catch (error) {
      console.error('AuthService: Signup error:', error);
      throw new Error('Signup failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  }

  async logout(): Promise<void> {
    try {
      console.log('AuthService: Logging out');
      await storageService.deleteData(this.AUTH_KEY);
      await storageService.deleteData(this.TOKEN_KEY);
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

  async resetPassword(email: string, newPassword: string): Promise<void> {
    try {
      const normalizedEmail = this.normalizeEmail(email);
      console.log('AuthService: Resetting password for', normalizedEmail);

      if (!normalizedEmail || !newPassword) {
        throw new Error('Email and password are required.');
      }

      const userKey = this.getUserKey(normalizedEmail);
      const credsKey = this.getCredsKey(normalizedEmail);

      const storedUser = await storageService.retrieveData<User>(userKey);
      if (!storedUser) {
        throw new Error('No account found for this email.');
      }

      // Generate new password hash
      const saltBytes = await Crypto.getRandomBytesAsync(16);
      const passwordSalt = this.bytesToHex(saltBytes);
      const passwordHash = await this.hashPassword(newPassword, passwordSalt);

      // Update credentials
      await storageService.storeData<StoredCredentials>(credsKey, {
        passwordSalt,
        passwordHash,
      });

      console.log('AuthService: Password reset successfully');
    } catch (error) {
      console.error('AuthService: Password reset error:', error);
      throw new Error('Password reset failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  }

  async updateUserProfile(user: User): Promise<void> {
    try {
      const normalizedEmail = this.normalizeEmail(user.email);
      const userKey = this.getUserKey(normalizedEmail);
      await storageService.storeData(userKey, user);
      await storageService.storeData(this.AUTH_KEY, user);
      console.log('AuthService: User profile updated successfully');
    } catch (error) {
      console.error('AuthService: Update profile error:', error);
      throw new Error('Failed to update profile');
    }
  }
}

export const authService = new AuthService();
