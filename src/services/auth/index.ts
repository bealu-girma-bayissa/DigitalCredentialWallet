/**
 * AuthService — Offline-First Authentication
 *
 * Design goals:
 *   1. First registration MUST be online (NID verification + backend register).
 *   2. After registration, the wallet works 100% offline.
 *   3. When the device is online, tokens are refreshed and the profile is synced.
 *   4. For now only profile + session are managed here (no credentials / VC).
 *
 * All sensitive data (tokens, user) is stored in the device's secure storage
 * via storageService (expo-secure-store on native, localStorage on web).
 */
import * as Crypto from 'expo-crypto';
import { ApiError } from '../api/client';
import { storageService } from '../storage';
import { authApi } from './authApi';
import { AUTH_KEYS } from './constants';
import type { AuthState, User } from './types';
import { mapApiResponseToUser, normalizeEmail } from './utils';

// ── Connectivity helper ───────────────────────────────────────────────────────

/**
 * Returns true when the device has an active internet connection.
 * Uses the browser navigator.onLine flag which works on both web and RN.
 */
function isOnline(): boolean {
  if (typeof navigator !== 'undefined' && 'onLine' in navigator) {
    return navigator.onLine;
  }
  // Assume online when we cannot detect (fail-open for first registration).
  return true;
}

// ── Service ───────────────────────────────────────────────────────────────────

class AuthService {
  // ── Read auth state from local storage ──────────────────────────────────

  /**
   * Load the current authentication state from secure storage.
   * Does NOT make any network call — safe to call at app startup offline.
   */
  async getAuthState(): Promise<AuthState> {
    try {
      const accessToken = await storageService.retrieveData<string>(AUTH_KEYS.TOKEN);
      let user = await storageService.retrieveData<User>(AUTH_KEYS.USER);
      
      // Auto-heal existing session data if missing the new profilePicture field
      if (user && !user.profilePicture && user.identity?.photo) {
        user.profilePicture = user.identity.photo;
        // Silently update storage so it's ready next time
        await storageService.storeData(AUTH_KEYS.USER, user).catch(() => {});
      }

      return {
        isAuthenticated: !!accessToken && !!user,
        user: user ?? null,
        accessToken: accessToken ?? null,
      };
    } catch (error) {
      console.error('[AuthService] getAuthState error:', error);
      return { isAuthenticated: false, user: null, accessToken: null };
    }
  }

  // ── First-time registration (ONLINE required) ────────────────────────────

  /**
   * Register a new holder with the backend.
   *
   * Why online-only: the backend must verify the FIN against the national ID
   * database and validate the OTP before creating the account.
   * After this call succeeds, all returned data is saved locally and the
   * wallet can work offline indefinitely.
   *
   * @param email    Holder's email address
   * @param password Chosen wallet password
   * @param fin      Federal Identification Number (national ID)
   * @param otp      One-time password sent to the holder's phone
   */
  async registerHolder(
    email: string,
    password: string,
    fin: string,
    otp: string,
  ): Promise<User> {
    if (!isOnline()) {
      throw new Error(
        'Internet connection is required for first-time registration.',
      );
    }

    const normEmail = normalizeEmail(email);
    this.assertNotEmpty(normEmail, 'Email');
    this.assertNotEmpty(password, 'Password');
    if (password.length < 8) throw new Error('Password must be at least 8 characters.');
    this.assertNotEmpty(fin, 'FIN');
    this.assertNotEmpty(otp, 'OTP');

    try {
      const response = await authApi.registerHolder(normEmail, password, fin, otp);
      const accessToken = response.token || response.tokens?.access;
      const refreshToken = response.refresh || response.tokens?.refresh;

      if (!response || !accessToken) {
          throw new Error('Invalid response from server during registration.');
      }
      const user = mapApiResponseToUser(response);
      const actualFin = user.fin || fin;

      await this.saveSession(
        user,
        accessToken,
        refreshToken || '',
        actualFin,
        password, // Store hash during registration
      );

      return user;
    } catch (error) {
      throw this.parseApiError(error, 'Registration');
    }
  }

  // ── Login ────────────────────────────────────────────────────────────────

  /**
   * Authenticate the user.
   *
   * Offline path (no internet):
   *   — Loads cached user + tokens from storage.
   *   — Returns the locally stored user so the wallet opens immediately.
   *
   * Online path:
   *   — Calls POST /api/auth/login/ to get fresh tokens.
   *   — Saves the fresh tokens and updated profile offline.
   *
   * @param email    Holder's email address
   * @param password Wallet password
   */
  async login(email: string, password: string): Promise<User> {
    const normEmail = normalizeEmail(email);
    this.assertNotEmpty(normEmail, 'Email');
    this.assertNotEmpty(password, 'Password');

    if (!isOnline()) {
      return this.loginOffline(normEmail, password);
    }

    try {
      const response = await authApi.login(normEmail, password);
      const accessToken = response.token || response.tokens?.access;
      const refreshToken = response.refresh || response.tokens?.refresh;

      if (!response || !accessToken) {
          throw new Error('Invalid response from server during login.');
      }
      const user = mapApiResponseToUser(response);
      const fin = user.fin || await storageService.retrieveData<string>(AUTH_KEYS.FIN) || '';

      await this.saveSession(
        user,
        accessToken,
        refreshToken || '',
        fin,
        password, // Store hash during login
      );

      return user;
    } catch (error) {
      throw this.parseApiError(error, 'Login');
    }
  }

  /**
   * Offline login: verifies the user has a locally stored session and
   * checks the password hash without contacting the backend.
   */
  private async loginOffline(email: string, password: string): Promise<User> {
    const user = await storageService.retrieveData<User>(AUTH_KEYS.USER);
    const token = await storageService.retrieveData<string>(AUTH_KEYS.TOKEN);
    const storedHash = await storageService.retrieveData<string>(AUTH_KEYS.PASSWORD_HASH);

    if (!user || !token || !storedHash) {
      throw new Error(
        'No offline session found. Please connect to the internet and sign in.',
      );
    }

    if (user.email !== email) {
      throw new Error('Email does not match the cached wallet account.');
    }

    // Verify password hash
    const inputHash = await this.hashPassword(password);
    if (inputHash !== storedHash) {
      throw new Error('Invalid password. Please try again.');
    }

    // Return cached user — the wallet is now usable offline.
    return user;
  }

  // ── Token refresh ────────────────────────────────────────────────────────

  /**
   * Attempt to get a fresh access token using the stored refresh token.
   * Called automatically when the device comes online.
   * Returns the new access token, or null if the refresh token is expired.
   */
  async refreshTokenIfOnline(): Promise<string | null> {
    if (!isOnline()) return null;

    const refresh = await storageService.retrieveData<string>(AUTH_KEYS.REFRESH_TOKEN);
    if (!refresh) return null;

    try {
      const response = await authApi.refreshToken(refresh);
      if (!response || !response.access) {
          console.warn('[AuthService] No access token in refresh response.');
          return null;
      }
      await storageService.storeData(AUTH_KEYS.TOKEN, response.access);
      if (response.refresh) {
        await storageService.storeData(AUTH_KEYS.REFRESH_TOKEN, response.refresh);
      }
      return response.access;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        // Refresh token is expired — clear local session so user re-registers.
        await this.clearLocalSession();
      }
      return null;
    }
  }

  // ── Profile sync ─────────────────────────────────────────────────────────

  /**
   * Fetch the latest profile from the backend and update local storage.
   * Called when the wallet comes online after being offline.
   * Silently no-ops if offline or unauthenticated.
   */
  async syncProfile(): Promise<User | null> {
    if (!isOnline()) return null;

    const accessToken = await this.getAccessToken();
    if (!accessToken) return null;

    try {
      const response = await authApi.getProfile(accessToken);
      const user = mapApiResponseToUser(response);
      await storageService.storeData(AUTH_KEYS.USER, user);
      return user;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        // Try to refresh then retry once.
        const freshToken = await this.refreshTokenIfOnline();
        if (!freshToken) return null;

        try {
          const retryResponse = await authApi.getProfile(freshToken);
          const user = mapApiResponseToUser(retryResponse);
          await storageService.storeData(AUTH_KEYS.USER, user);
          return user;
        } catch {
          return null;
        }
      }
      console.warn('[AuthService] syncProfile failed:', error);
      return null;
    }
  }

  // ── Logout ───────────────────────────────────────────────────────────────

  /**
   * Sign out: notifies the backend (if online) and clears all local data.
   * The wallet cannot be used offline after logout — user must re-register.
   */
  async logout(): Promise<void> {
    try {
      if (isOnline()) {
        const token = await this.getAccessToken();
        if (token) {
          await authApi.logout(token).catch((e) =>
            console.warn('[AuthService] Server logout failed (ignored):', e),
          );
        }
      }
    } finally {
      await this.clearLocalSession();
    }
  }

  // ── Token helpers ────────────────────────────────────────────────────────

  /** Return the current access token from storage, or null. */
  async getAccessToken(): Promise<string | null> {
    return storageService.retrieveData<string>(AUTH_KEYS.TOKEN);
  }

  /**
   * @deprecated Use getAccessToken() instead.
   * Shortcut to maintain compatibility with other services.
   */
  async getToken(): Promise<string | null> {
    return this.getAccessToken();
  }

  /** Return the stored User object, or null. */
  async getStoredUser(): Promise<User | null> {
    return storageService.retrieveData<User>(AUTH_KEYS.USER);
  }

  /** Return the stored FIN identifier, or null. */
  async getFin(): Promise<string | null> {
    return storageService.retrieveData<string>(AUTH_KEYS.FIN);
  }

  // ── Password management ──────────────────────────────────────────────────

  /**
   * Change password via the backend.
   * Requires an active internet connection.
   */
  async changePassword(oldPassword: string, newPassword: string): Promise<void> {
    if (!isOnline()) throw new Error('Internet connection required to change password.');
    const token = await this.getAccessToken();
    if (!token) throw new Error('Not authenticated.');
    await authApi.changePassword(oldPassword, newPassword, token);
  }

  async forgotPassword(email: string): Promise<void> {
    if (!isOnline()) throw new Error('Internet connection required for password recovery.');
    this.assertNotEmpty(email, 'Email');
    await authApi.forgotPassword(normalizeEmail(email));
  }

  async resetPassword(email: string, verificationCode: string, newPassword: string): Promise<void> {
    if (!isOnline()) throw new Error('Internet connection required to reset password.');
    this.assertNotEmpty(email, 'Email');
    this.assertNotEmpty(verificationCode, 'Verification code');
    this.assertNotEmpty(newPassword, 'New password');
    await authApi.resetPassword(normalizeEmail(email), verificationCode, newPassword);
  }

  // ── Private helpers ──────────────────────────────────────────────────────

  /**
   * Persist all session data to secure local storage.
   * This is what makes offline mode possible after first registration.
   */
  private async saveSession(
    user: User,
    accessToken: string,
    refreshToken: string,
    fin: string,
    password?: string,
  ): Promise<void> {
    await storageService.storeData(AUTH_KEYS.USER, user);
    await storageService.storeData(AUTH_KEYS.TOKEN, accessToken);
    await storageService.storeData(AUTH_KEYS.REFRESH_TOKEN, refreshToken);
    await storageService.storeData(AUTH_KEYS.FIN, fin);
    
    if (password) {
      const hash = await this.hashPassword(password);
      await storageService.storeData(AUTH_KEYS.PASSWORD_HASH, hash);
    }
  }

  /**
   * Generate a SHA-256 hash of the password for secure offline storage.
   */
  private async hashPassword(password: string): Promise<string> {
    try {
      return await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        password,
      );
    } catch (error) {
      console.error('[AuthService] Hashing failed:', error);
      throw new Error('Failed to process password securely.');
    }
  }

  /** Delete all locally stored session data. */
  private async clearLocalSession(): Promise<void> {
    await storageService.deleteData(AUTH_KEYS.USER);
    await storageService.deleteData(AUTH_KEYS.TOKEN);
    await storageService.deleteData(AUTH_KEYS.REFRESH_TOKEN);
    await storageService.deleteData(AUTH_KEYS.FIN);
    await storageService.deleteData(AUTH_KEYS.PASSWORD_HASH);
  }

  /** Throw a descriptive error if a required field is empty. */
  private assertNotEmpty(value: string, fieldName: string): void {
    if (!value?.trim()) {
      throw new Error(`${fieldName} is required.`);
    }
  }

  /**
   * Convert an API error into a human-readable Error.
   * DRF returns field errors as { errors: { field: ["message"] } } or { detail: "..." }.
   */
  private parseApiError(error: unknown, context: string): Error {
    if (error instanceof ApiError && error.body) {
      const body = error.body as Record<string, unknown>;
      const errors = body.errors as Record<string, string[]> | undefined;

      if (errors && typeof errors === 'object' && !Array.isArray(errors)) {
        const msg = Object.entries(errors)
          .map(([field, msgs]) =>
            `${field}: ${Array.isArray(msgs) ? msgs.join(', ') : msgs}`,
          )
          .join('; ');
        return new Error(`${context} failed: ${msg}`);
      }

      if (body.detail) return new Error(String(body.detail));
      if (body.error) return new Error(String(body.error));
    }

    if (error instanceof Error) return error;
    return new Error(`${context} failed. Please try again.`);
  }
}

export const authService = new AuthService();

// Named exports for convenient imports
export * from './constants';
export * from './types';

