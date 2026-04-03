/**
 * AuthContext.tsx
 *
 * Provides global authentication state to the React Native app.
 *
 * Flow:
 *  1. On mount  → load cached auth state from secure storage (works offline).
 *  2. If online → silently refresh token + sync latest profile from backend.
 *  3. login()   → offline path returns cached user; online path gets fresh tokens.
 *  4. signup()  → calls registerHolder (requires internet).
 *  5. logout()  → notifies backend if online, then clears local storage.
 */
import React, { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/auth';
import { credentialService } from '../services/credentials';
import { activityService } from '../services/activity';
import type { AuthState, User } from '../services/auth/types';

// ── Context shape ─────────────────────────────────────────────────────────────

interface AuthContextType {
  /** Current authentication state (user + token, loaded from local storage). */
  authState: AuthState;
  /**
   * Offline-first login.
   * Returns the cached user when offline; calls backend when online.
   */
  login: (email: string, password: string) => Promise<User>;
  /**
   * First-time registration. REQUIRES internet.
   * Calls NID verify → register-holder → saves everything offline.
   */
  signup: (email: string, password: string, fin: string, otp: string) => Promise<User>;
  /** Clear session and navigate to login. */
  logout: () => Promise<void>;
  /**
   * Manually trigger a profile sync with the backend.
   * No-op when offline.
   */
  syncProfile: () => Promise<void>;
  /** True while the initial storage load is in progress. */
  isLoading: boolean;
}

// ── Context + Provider ────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    accessToken: null,
  });
  const [isLoading, setIsLoading] = useState(true);

  // ── Load cached session on mount ───────────────────────────────────────

  useEffect(() => {
    void loadAndSync();
  }, []);

  /**
   * 1. Load local auth state (always works offline).
   * 2. If the user is authenticated and the device is online,
   *    try to refresh the token and sync the latest profile silently.
   */
  async function loadAndSync(): Promise<void> {
    try {
      const state = await authService.getAuthState();
      setAuthState(state);

      if (state.isAuthenticated) {
        // Fire-and-forget background sync — does not block UI.
        void silentSync();
      }
    } catch (error) {
      console.error('[AuthContext] Failed to load auth state:', error);
      setAuthState({ isAuthenticated: false, user: null, accessToken: null });
    } finally {
      setIsLoading(false);
    }
  }

  /**
   * Background sync: refresh token → fetch latest profile → update state.
   * Silently ignored if offline or tokens have expired.
   */
  async function silentSync(): Promise<void> {
    try {
      await authService.refreshTokenIfOnline();
      const updatedUser = await authService.syncProfile();
      if (updatedUser) {
        const freshState = await authService.getAuthState();
        setAuthState(freshState);
      }
    } catch (error) {
      // Non-critical — the user can still work offline with cached data.
      console.warn('[AuthContext] Background sync failed (non-critical):', error);
    }
  }

  // ── Auth actions ────────────────────────────────────────────────────────

  const login = async (email: string, password: string): Promise<User> => {
    const user = await authService.login(email, password);
    const freshState = await authService.getAuthState();
    setAuthState(freshState);

    await activityService.recordActivity(
      'login',
      'Logged in',
      `User ${user.email} signed in`,
    ).catch(() => { /* non-critical */ });

    return user;
  };

  /**
   * Register a new holder.
   * The FIN and OTP are passed in from the signup screen which already
   * ran the NID initiation + verification steps.
   */
  const signup = async (
    email: string,
    password: string,
    fin: string,
    otp: string,
  ): Promise<User> => {
    const user = await authService.registerHolder(email, password, fin, otp);
    const freshState = await authService.getAuthState();
    setAuthState(freshState);
    return user;
  };

  const syncProfile = async (): Promise<void> => {
    const updatedUser = await authService.syncProfile();
    if (updatedUser) {
      const freshState = await authService.getAuthState();
      setAuthState(freshState);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await activityService.recordActivity(
        'logout',
        'Logged out',
        `User ${authState.user?.email ?? 'unknown'} logged out`,
      ).catch(() => { /* non-critical */ });

      await authService.logout();
      
      // Full Local Purge: Ensure all sensitive offline data is wiped
      await credentialService.clearVault().catch((e: any) => 
        console.warn('[AuthContext] Clear vault failed:', e)
      );
      await activityService.clearActivities().catch((e: any) => 
        console.warn('[AuthContext] Clear activities failed:', e)
      );
    } finally {
      setAuthState({ isAuthenticated: false, user: null, accessToken: null });
    }
  };

  // ── Provider render ─────────────────────────────────────────────────────

  return (
    <AuthContext.Provider
      value={{ authState, login, signup, logout, syncProfile, isLoading }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ── Hook ──────────────────────────────────────────────────────────────────────

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
