/**
 * AuthContext.tsx
 *
 * Provides global authentication state for mobile wallet holders.
 *
 * New Flow (Mobile Holder Authentication):
 *  1. On mount → check if registered + local auth setup
 *  2. If not registered → show registration (National ID + OTP)
 *  3. If registered but no local auth → show PIN setup
 *  4. If ready → show local auth screen (PIN/biometric)
 *  5. After local auth → sync with server in background
 *  6. NO traditional login with email/password!
 */
import React, { createContext, useContext, useEffect, useState } from 'react';
import { activityService } from '../services/activity';
import * as HolderAuth from '../services/auth/holderAuth';
import * as LocalAuth from '../services/auth/localAuth';

// ── Context shape ─────────────────────────────────────────────────────────────

export interface HolderAuthState {
  /** True if user has registered with server (has DID + wallet) */
  isRegistered: boolean;
  /** True if user has set up local authentication (PIN/biometric) */
  hasLocalAuth: boolean;
  /** True if user is authenticated locally and ready to use app */
  isAuthenticated: boolean;
  /** User profile data */
  user: HolderAuth.HolderUser | null;
  /** Wallet information */
  wallet: HolderAuth.HolderWallet | null;
  /** Decentralized Identifier */
  did: string | null;
  /** Device ID */
  deviceId: string | null;
  /** Local auth status */
  localAuthStatus: LocalAuth.LocalAuthStatus | null;
}

interface AuthContextType {
  /** Current authentication state */
  authState: HolderAuthState;
  
  /**
   * Step 1: Request OTP for registration
   * @param nationalId - 12-digit National ID
   */
  requestOTP: (nationalId: string) => Promise<{ maskedPhone: string; otpForTesting?: string; accountExists?: boolean; message?: string }>;
  
  /**
   * Step 2: Register with server using OTP
   * @param nationalId - 12-digit National ID
   * @param otp - 6-digit OTP from SMS
   * @param phoneNumber - Optional phone number for account recovery
   */
  registerWithServer: (nationalId: string, otp: string, phoneNumber?: string) => Promise<HolderAuth.RegistrationData>;
  
  /**
   * Step 3: Set up local authentication (PIN/biometric)
   * @param pin - 4 or 6 digit PIN
   * @param enableBiometric - Whether to enable biometric
   */
  setupLocalAuth: (pin: string, enableBiometric?: boolean) => Promise<void>;
  
  /**
   * Authenticate locally (called on app launch)
   * @param pin - User entered PIN
   * @param useBiometric - Whether to use biometric
   */
  authenticateLocally: (pin?: string, useBiometric?: boolean) => Promise<boolean>;
  
  /** Clear session only (keep registration) */
  logout: () => Promise<void>;
  
  /** Clear all auth data including registration (wallet deleted) */
  resetAllAuth: () => Promise<void>;
  
  /** Refresh authentication state */
  refreshAuthState: () => Promise<void>;
  
  /**
   * Request OTP for PIN reset (forgot PIN flow)
   * @param nationalId - 12-digit National ID
   */
  requestOTPForPINReset: (nationalId: string) => Promise<{ maskedPhone: string; otpForTesting?: string }>;
  
  /**
   * Reset PIN with OTP verification
   * @param nationalId - 12-digit National ID
   * @param otp - 6-digit OTP from SMS
   * @param newPin - New PIN to set
   * @param enableBiometric - Whether to enable biometric
   */
  resetPINWithOTP: (nationalId: string, otp: string, newPin: string, enableBiometric?: boolean) => Promise<void>;
  
  /** True while loading initial state */
  isLoading: boolean;
  
  /** Whether biometric authentication is available on device */
  biometricAvailable: boolean;
  
  /** Type of biometric (Face ID, Touch ID, Fingerprint, etc.) */
  biometricType: string | null;
}

// ── Context + Provider ────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<HolderAuthState>({
    isRegistered: false,
    hasLocalAuth: false,
    isAuthenticated: false,
    user: null,
    wallet: null,
    did: null,
    deviceId: null,
    localAuthStatus: null,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState<string | null>(null);

  // ── Load authentication state on mount ───────────────────────────────────

  useEffect(() => {
    void loadAuthState();
    void checkBiometricAvailability();
  }, []);

  /**
   * Load authentication state from local storage.
   * This determines which screen to show:
   * - Not registered → Registration screen
   * - Registered but no local auth → PIN setup screen
   * - Ready → Local auth screen (PIN/biometric)
   * - Authenticated → Home screen
   */
  async function loadAuthState(): Promise<void> {
    try {
      const status = await HolderAuth.getAuthStatus();
      const profile = await HolderAuth.getHolderProfile();
      
      setAuthState({
        isRegistered: status.isRegistered,
        hasLocalAuth: status.hasLocalAuth,
        isAuthenticated: false, // Not authenticated until user enters PIN
        user: profile.user,
        wallet: profile.wallet,
        did: profile.did,
        deviceId: profile.deviceId,
        localAuthStatus: profile.localAuthStatus,
      });
      
      console.log('[AuthContext] Auth state loaded:', {
        isRegistered: status.isRegistered,
        hasLocalAuth: status.hasLocalAuth,
        userName: profile.user?.name,
      });
    } catch (error) {
      console.error('[AuthContext] Failed to load auth state:', error);
      setAuthState({
        isRegistered: false,
        hasLocalAuth: false,
        isAuthenticated: false,
        user: null,
        wallet: null,
        did: null,
        deviceId: null,
        localAuthStatus: null,
      });
    } finally {
      setIsLoading(false);
    }
  }

  /**
   * Check if biometric authentication is available on device.
   */
  async function checkBiometricAvailability(): Promise<void> {
    try {
      const available = await LocalAuth.isBiometricAvailable();
      const type = await LocalAuth.getBiometricType();
      setBiometricAvailable(available);
      setBiometricType(type);
      console.log('[AuthContext] Biometric available:', available, type);
    } catch (error) {
      console.error('[AuthContext] Failed to check biometric:', error);
      setBiometricAvailable(false);
      setBiometricType(null);
    }
  }

  // ── Registration Flow ────────────────────────────────────────────────────

  /**
   * Step 1: Request OTP for registration.
   * Sends OTP to phone number registered with National ID.
   */
  const requestOTP = async (nationalId: string): Promise<{ maskedPhone: string; otpForTesting?: string; accountExists?: boolean; message?: string }> => {
    try {
      const response = await HolderAuth.requestOTP(nationalId);
      
      await activityService.recordActivity(
        'otp_request',
        'OTP Requested',
        `OTP sent to ${response.masked_phone}`,
      ).catch(() => { /* non-critical */ });
      
      return {
        maskedPhone: response.masked_phone,
        otpForTesting: response.otp_for_testing,
        accountExists: response.account_exists,
        message: response.message,
      };
    } catch (error) {
      console.error('[AuthContext] OTP request failed:', error);
      throw error;
    }
  };

  /**
   * Step 2: Register with server using OTP.
   * This creates the user account, wallet, and DID on the server.
   * Device keys are generated and stored locally.
   * 
   * If user already exists, prompts for phone number verification.
   */
  const registerWithServer = async (
    nationalId: string,
    otp: string,
    phoneNumber?: string,
  ): Promise<HolderAuth.RegistrationData> => {
    try {
      const registrationData = await HolderAuth.registerWithServer(nationalId, otp, phoneNumber);
      
      // Update state
      await loadAuthState();
      
      await activityService.recordActivity(
        'registration',
        'Account Created',
        `Registered with DID: ${registrationData.did}`,
      ).catch(() => { /* non-critical */ });
      
      console.log('[AuthContext] Server registration complete:', {
        userId: registrationData.user.id,
        did: registrationData.did,
      });
      
      return registrationData;
    } catch (error) {
      // Check if this is account recovery scenario (expected flow, not an error)
      if (error instanceof Error && error.message.includes('error_national_id_exists_ask_phone')) {
        console.log('[AuthContext] Account recovery scenario - user needs to verify phone');
        throw error; // Re-throw without logging as error
      }
      
      console.error('[AuthContext] Server registration failed:', error);
      throw error;
    }
  };

  /**
   * Step 3: Set up local authentication.
   * Creates PIN and optionally enables biometric.
   */
  const setupLocalAuth = async (
    pin: string,
    enableBiometric: boolean = false,
  ): Promise<void> => {
    try {
      await HolderAuth.setupLocalAuthentication(pin, enableBiometric);
      
      // Update state
      await loadAuthState();
      
      await activityService.recordActivity(
        'local_auth_setup',
        'Local Authentication Set Up',
        `PIN and ${enableBiometric ? 'biometric' : 'no biometric'} configured`,
      ).catch(() => { /* non-critical */ });
      
      console.log('[AuthContext] Local auth setup complete');
    } catch (error) {
      console.error('[AuthContext] Local auth setup failed:', error);
      throw error;
    }
  };

  // ── Authentication ────────────────────────────────────────────────────────

  /**
   * Authenticate locally with PIN or biometric.
   * Called on app launch after registration is complete.
   */
  const authenticateLocally = async (
    pin?: string,
    useBiometric: boolean = false,
  ): Promise<boolean> => {
    try {
      const success = await HolderAuth.authenticateLocally(pin, useBiometric);
      
      if (success) {
        // Update state to authenticated
        setAuthState((prev: HolderAuthState) => ({
          ...prev,
          isAuthenticated: true,
        }));
        
        await activityService.recordActivity(
          'local_auth',
          'Authenticated',
          `Authenticated with ${useBiometric ? 'biometric' : 'PIN'}`,
        ).catch(() => { /* non-critical */ });
        
        console.log('[AuthContext] Local authentication successful');
      } else {
        console.log('[AuthContext] Local authentication failed - incorrect credentials or cancelled');
      }
      
      return success;
    } catch (error) {
      console.error('[AuthContext] Local authentication error:', error);
      
      // Pass through the original error message (including SESSION_EXPIRED errors)
      const errorMessage = error instanceof Error ? error.message : 'Authentication failed';
      
      // Only modify the message if it's a generic "not set up" error
      if (errorMessage.includes('not set up')) {
        throw new Error('Local authentication is not set up. Please set up your PIN first.');
      } else {
        // Pass through the original error (preserves SESSION_EXPIRED: prefix and other specific errors)
        throw error;
      }
    }
  };

  // ── Logout ────────────────────────────────────────────────────────────────

  const logout = async (): Promise<void> => {
    try {
      await activityService.recordActivity(
        'logout',
        'Logged Out',
        `User ${authState.user?.name ?? 'unknown'} logged out`,
      ).catch(() => { /* non-critical */ });

      // Logout only clears session, keeps registration and local auth
      await HolderAuth.logout();
      
      console.log('[AuthContext] Logout complete - user can login again with PIN');
    } finally {
      // Only clear authenticated state, keep registration and local auth
      setAuthState((prev) => ({
        ...prev,
        isAuthenticated: false, // User needs to authenticate again with PIN
      }));
    }
  };

  /**
   * Complete reset: Clear all auth state including registration.
   * Called when wallet is deleted locally (without backend call).
   */
  const resetAllAuth = async (): Promise<void> => {
    try {
      await activityService.recordActivity(
        'logout',
        'Wallet Deleted',
        'User deleted entire wallet',
      ).catch(() => { /* non-critical */ });

      // Reset all holder auth data
      await HolderAuth.resetAllData();
      
      console.log('[AuthContext] All auth data cleared - user must register again');
    } finally {
      // Clear all auth state
      setAuthState({
        isRegistered: false,
        hasLocalAuth: false,
        isAuthenticated: false,
        user: null,
        wallet: null,
        did: null,
        deviceId: null,
        localAuthStatus: null,
      });
    }
  };

  // ── Refresh State ─────────────────────────────────────────────────────────

  const refreshAuthState = async (): Promise<void> => {
    await loadAuthState();
  };

  /**
   * Request OTP for PIN reset (forgot PIN flow).
   * Sends OTP to phone number for users who forgot their PIN.
   */
  const requestOTPForPINReset = async (nationalId: string): Promise<{ maskedPhone: string; otpForTesting?: string }> => {
    try {
      const response = await HolderAuth.requestOTPForPINReset(nationalId);
      
      await activityService.recordActivity(
        'pin_reset_otp_request',
        'PIN Reset OTP Requested',
        `OTP sent to ${response.masked_phone}`,
      ).catch(() => { /* non-critical */ });
      
      return {
        maskedPhone: response.masked_phone,
        otpForTesting: response.otp_for_testing,
      };
    } catch (error) {
      console.error('[AuthContext] PIN reset OTP request failed:', error);
      throw error;
    }
  };

  /**
   * Reset PIN with OTP verification.
   * User verifies with OTP and sets a new PIN.
   */
  const resetPINWithOTP = async (
    nationalId: string,
    otp: string,
    newPin: string,
    enableBiometric: boolean = false,
  ): Promise<void> => {
    try {
      await HolderAuth.resetPINWithOTP(nationalId, otp, newPin, enableBiometric);
      
      // Update state
      await loadAuthState();
      
      await activityService.recordActivity(
        'pin_reset',
        'PIN Reset',
        'User reset their PIN successfully',
      ).catch(() => { /* non-critical */ });
      
      console.log('[AuthContext] PIN reset complete');
    } catch (error) {
      console.error('[AuthContext] PIN reset failed:', error);
      throw error;
    }
  };

  // ── Provider render ───────────────────────────────────────────────────────

  return (
    <AuthContext.Provider
      value={{
        authState,
        requestOTP,
        registerWithServer,
        setupLocalAuth,
        authenticateLocally,
        logout,
        resetAllAuth,
        refreshAuthState,
        requestOTPForPINReset,
        resetPINWithOTP,
        isLoading,
        biometricAvailable,
        biometricType,
      }}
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
