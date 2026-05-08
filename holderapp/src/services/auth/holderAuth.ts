/**
 * Holder Authentication Service
 * 
 * Complete authentication flow for mobile wallet holders:
 * 1. Server Registration (one-time): National ID + OTP → DID + Wallet
 * 2. Local Auth Setup: Create PIN/biometric for app access
 * 3. App Launch: Authenticate locally, sync with server in background
 * 
 * This replaces the old email/password authentication.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { generateEd25519KeyPair } from '../crypto/ed25519';
import { getDeviceId } from '../device/deviceId';
import { saveSyncToken, syncData } from '../sync/syncService';
import { authApi, RegisterHolderResponse, RequestOTPResponse } from './authApi';
import * as LocalAuth from './localAuth';
import { toUserFriendlyError } from '../errorHandling/userFriendlyErrors';

// Storage keys
const STORAGE_KEYS = {
  USER: 'user',
  DID: 'did',
  WALLET: 'wallet',
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  PRIVATE_KEY: 'private_key',
  PUBLIC_KEY: 'public_key',
  DEVICE_ID: 'device_id',
  IS_REGISTERED: 'is_registered',
  NATIONAL_ID: 'national_id',
};

export interface HolderUser {
  id: string;
  national_id: string;
  name: string;
  full_name: string;
  role: string;
  national_id_verified: boolean;
  // Profile data from National ID system
  date_of_birth?: string;
  gender?: string;
  address?: string;
  phone?: string;
  photo?: string; // Base64 or URL to profile photo
}

export interface HolderWallet {
  id: string;
  name: string;
}

export interface RegistrationData {
  user: HolderUser;
  wallet: HolderWallet;
  did: string;
  deviceId: string;
  publicKey: string;
}

/**
 * Check if user is registered with the server.
 */
export async function isRegistered(): Promise<boolean> {
  const registered = await AsyncStorage.getItem(STORAGE_KEYS.IS_REGISTERED);
  return registered === 'true';
}

/**
 * Check if user has completed local auth setup.
 */
export async function isLocalAuthSetup(): Promise<boolean> {
  return await LocalAuth.isLocalAuthSetup();
}

/**
 * Get complete authentication status.
 */
export async function getAuthStatus(): Promise<{
  isRegistered: boolean;
  hasLocalAuth: boolean;
  isReady: boolean;
  user: HolderUser | null;
  did: string | null;
}> {
  const registered = await isRegistered();
  const hasLocalAuth = await isLocalAuthSetup();
  const user = await getStoredUser();
  const did = await getStoredDID();
  
  return {
    isRegistered: registered,
    hasLocalAuth,
    isReady: registered && hasLocalAuth,
    user,
    did,
  };
}

/**
 * Step 1: Request OTP for registration.
 * 
 * @param nationalId - 12-digit National ID number
 * @returns Promise<RequestOTPResponse> - Masked phone number
 */
export async function requestOTP(nationalId: string): Promise<RequestOTPResponse> {
  if (!nationalId || nationalId.length !== 12) {
    throw new Error('National ID must be 12 digits');
  }
  
  if (!/^\d+$/.test(nationalId)) {
    throw new Error('National ID must contain only numbers');
  }
  
  console.log('[HolderAuth] Requesting OTP for:', nationalId);
  
  try {
    // Backend determines whether account exists and returns account_exists
    const response = await authApi.requestOTP(nationalId);
    
    // Store national ID temporarily for registration
    await AsyncStorage.setItem(STORAGE_KEYS.NATIONAL_ID, nationalId);
    
    console.log('[HolderAuth] OTP sent to:', response.masked_phone);
    
    return response;
  } catch (error) {
    console.error('[HolderAuth] OTP request failed:', error);
    
    // Extract user-friendly error message
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    
    throw new Error('Failed to request OTP. Please check your National ID and try again.');
  }
}

/**
 * Step 2: Register with server using OTP.
 * 
 * This is the ONLY server registration step. After this:
 * - User data, DID, and wallet are stored locally
 * - Device keys are generated and stored
 * - User can work offline
 * 
 * Account Recovery Flow:
 * - If user already exists, backend returns error_national_id_exists_ask_phone
 * - App should prompt user for phone number and retry with phoneNumber parameter
 * - Backend verifies phone matches records and creates new device wallet
 * 
 * @param nationalId - 12-digit National ID number
 * @param otp - 6-digit OTP from SMS
 * @param phoneNumber - Optional phone number for account recovery
 * @returns Promise<RegistrationData> - User, wallet, and DID info
 */
export async function registerWithServer(
  nationalId: string,
  otp: string,
  phoneNumber?: string,
): Promise<RegistrationData> {
  if (!otp || otp.length !== 6) {
    throw new Error('OTP must be 6 digits');
  }
  
  if (!/^\d+$/.test(otp)) {
    throw new Error('OTP must contain only numbers');
  }
  
  console.log('[HolderAuth] Starting server registration...');
  
  try {
    // Generate device credentials
    const deviceId = await getDeviceId();
    const keyPair = await generateEd25519KeyPair();
    
    console.log('[HolderAuth] Generated device credentials:', {
      deviceId,
      publicKey: keyPair.publicKey.substring(0, 20) + '...',
    });
    
    // Register with server
    const response = await authApi.registerHolder(
      nationalId,
      otp,
      deviceId,
      keyPair.publicKey,
      phoneNumber, // Include phone number if provided (for account recovery)
    );
    
    console.log('[HolderAuth] Server registration successful:', {
      userId: response.user.id,
      did: response.did,
      walletId: response.wallet.id,
    });
    
    // Store all credentials locally
    await saveRegistrationData(response, keyPair.privateKey, deviceId);
    
    return {
      user: response.user,
      wallet: response.wallet,
      did: response.did,
      deviceId,
      publicKey: keyPair.publicKey,
    };
  } catch (error) {
    // Check for account recovery scenario first (before logging)
    if (error instanceof Error) {
      const errorMsg = error.message;
      
      // Detect account recovery error from backend - this is expected, not an error
      if (errorMsg.includes('error_national_id_exists_ask_phone')) {
        console.log('[HolderAuth] Account recovery scenario detected - prompting for phone verification');
        throw new Error('error_national_id_exists_ask_phone');
      }
    }
    
    console.error('[HolderAuth] Registration failed:', error);
    
    // Pass through the error message
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    
    throw new Error('Registration failed. Please try again.');
  }
}

/**
 * Step 3: Set up local authentication (PIN or biometric).
 * Called after server registration.
 * 
 * @param pin - 4 or 6 digit PIN
 * @param enableBiometric - Whether to enable biometric
 */
export async function setupLocalAuthentication(
  pin: string,
  enableBiometric: boolean = false
): Promise<void> {
  console.log('[HolderAuth] Setting up local authentication...');
  
  // Set up PIN
  await LocalAuth.setupPIN(pin);
  
  // Enable biometric if requested
  if (enableBiometric) {
    try {
      await LocalAuth.enableBiometric(pin);
      console.log('[HolderAuth] Biometric enabled');
    } catch (error) {
      console.warn('[HolderAuth] Biometric setup failed:', error);
      // Continue anyway - PIN is set up
    }
  }
  
  console.log('[HolderAuth] Local authentication setup complete');
}

/**
 * Authenticate user locally (PIN or biometric).
 * Called on app launch.
 * 
 * @param pin - User entered PIN (if not using biometric)
 * @param useBiometric - Whether to use biometric
 * @returns Promise<boolean> - True if authenticated
 */
export async function authenticateLocally(
  pin?: string,
  useBiometric: boolean = false
): Promise<boolean> {
  try {
    const status = await LocalAuth.getLocalAuthStatus();
    
    if (!status.isSetup) {
      throw new Error('Local authentication not set up');
    }
    
    // Try biometric first if enabled and requested
    if (useBiometric && status.hasBiometric && status.biometricAvailable) {
      try {
        const success = await LocalAuth.authenticateWithBiometric();
        if (success) {
          console.log('[HolderAuth] Biometric authentication successful');
          
          // Ensure access token is available (non-blocking for network errors)
          try {
            await ensureAccessToken();
          } catch (error) {
            if (error instanceof Error && error.message.includes('SESSION_EXPIRED')) {
              throw error;
            }
            // Network errors are non-critical during login - just log and continue
            console.debug('[HolderAuth] Could not freshen token during biometric login (offline/timeout):', error);
          }
          
          // Sync in background (non-blocking)
          void syncInBackground();
          return true;
        }
      } catch (error) {
        console.warn('[HolderAuth] Biometric failed:', error);
        // Fall through to PIN - but only if PIN is provided
        if (!pin) {
          console.log('[HolderAuth] Biometric failed and no PIN provided - returning false');
          return false; // Return false instead of throwing
        }
      }
    }
    
    // Use PIN if provided
    if (pin) {
      const success = await LocalAuth.verifyPIN(pin);
      if (success) {
        console.log('[HolderAuth] PIN authentication successful');
        
        // Ensure access token is available (non-blocking for network errors)
        try {
          await ensureAccessToken();
        } catch (error) {
          if (error instanceof Error && error.message.includes('SESSION_EXPIRED')) {
            throw error;
          }
          // Network errors are non-critical during login - just log and continue
          console.debug('[HolderAuth] Could not freshen token during PIN login (offline/timeout):', error);
        }
        
        // Sync in background (non-blocking)
        void syncInBackground();
        return true;
      }
      
      return false;
    }
    
    // No PIN and biometric failed - return false instead of throwing
    console.log('[HolderAuth] No PIN provided and biometric not available/failed');
    return false;
  } catch (error) {
    console.error('[HolderAuth] authenticateLocally error:', error);
    throw error;
  }
}

/**
 * Ensure access token is available, refreshing if necessary.
 * This is called after successful local authentication.
 * 
 * @throws Error only for critical failures (SESSION_EXPIRED), not for network issues
 */
export async function ensureAccessToken(): Promise<void> {
  try {
    const token = await getAccessToken();
    if (token) {
      console.log('[HolderAuth] Access token already available');
      return;
    }
    
    console.log('[HolderAuth] No access token found, attempting refresh...');
    
    // Check if refresh token exists
    let refreshToken = await SecureStore.getItemAsync(STORAGE_KEYS.REFRESH_TOKEN);
    if (!refreshToken) {
      refreshToken = await AsyncStorage.getItem('backup_refresh_token');
      if (refreshToken) {
        console.log('[HolderAuth] Using refresh token from backup storage');
      }
    }
    
    if (!refreshToken) {
      throw new Error(
        'SESSION_EXPIRED:Your session has expired. You need to register this device again.\n\n' +
        'Please go to Settings and delete your wallet, then register again with your National ID.'
      );
    }
    
    try {
      await refreshAccessToken();
    } catch (refreshError) {
      // Check if it's a connection error (network issue)
      const isConnectionError = refreshError instanceof Error && 
        (refreshError.message.includes('Connection failed') || 
         refreshError.message.includes('unreachable') ||
         refreshError.message.includes('offline'));
      
      if (isConnectionError) {
        // Network errors are non-critical - log at debug level and continue
        console.debug('[HolderAuth] Session refresh skipped due to connectivity issues - will retry later');
        return; // Don't throw, allow app to continue in offline mode
      }
      
      // Check if it's a 401 error (expired refresh token)
      if (refreshError instanceof Error && refreshError.message.includes('401')) {
        throw new Error(
          'SESSION_EXPIRED:Your session has expired. You need to register this device again.\n\n' +
          'Please go to Settings and delete your wallet, then register again with your National ID.'
        );
      }
      
      console.error('[HolderAuth] Session refresh failed:', refreshError);
      throw refreshError;
    }
    
    // Verify token was actually saved
    const newToken = await getAccessToken();
    if (!newToken) {
      throw new Error(
        'Failed to refresh your session. Please try again.\n\n' +
        'If the problem persists, go to Settings and delete your wallet, then register again.'
      );
    }
    
    console.log('[HolderAuth] Access token successfully obtained');
  } catch (error) {
    // Check if it's a connection error
    const isConnectionError = error instanceof Error && 
      (error.message.includes('Connection failed') || 
       error.message.includes('unreachable') ||
       error.message.includes('offline'));
    
    if (isConnectionError) {
       // Silent log for connection issues - these are expected and non-critical
       console.debug('[HolderAuth] Network unavailable during token refresh - app will work offline');
       return; // Don't throw, allow app to continue
    }
    
    if (error instanceof Error && error.message.includes('SESSION_EXPIRED')) {
       // Session expired errors should be logged and thrown
       console.error('[HolderAuth] Session expired:', error.message);
       throw error;
    }
    
    // Other errors - log and throw
    console.error('[HolderAuth] ensureAccessToken failed:', error);
    throw error;
  }
}

/**
 * Sync with server in background.
 * Called after successful local authentication.
 * Token refresh should already be done before this is called.
 */
async function syncInBackground(): Promise<void> {
  try {
    console.log('[HolderAuth] Starting background sync...');
    
    // Sync credentials and data
    const result = await syncData();
    console.log('[HolderAuth] Background sync complete:', result.updates);
    
    // Fetch and update complete profile from server
    await updateProfileFromServer();
  } catch (error) {
    // Check if it's a connection error
    const isConnectionError = error instanceof Error && 
      (error.message.includes('Connection failed') || 
       error.message.includes('unreachable') ||
       error.message.includes('offline'));
    
    if (isConnectionError) {
       console.debug('[HolderAuth] Background sync paused: network unreachable');
    } else {
       console.warn('[HolderAuth] Background sync failed (non-critical):', error);
    }
    // Non-critical - user can still work offline
  }
}

/**
 * Fetch complete profile from server and update local storage
 * This ensures we have the latest profile data including identity info
 */
async function updateProfileFromServer(): Promise<void> {
  try {
    const token = await getAccessToken();
    if (!token) {
      console.debug('[HolderAuth] No access token, skipping profile update');
      return;
    }
    
    console.log('[HolderAuth] Fetching complete profile from server...');
    
    // Fetch profile
    const profile = await authApi.getProfile(token);
    
    // Update user data with complete profile
    const updatedUser: HolderUser = {
      id: profile.id,
      national_id: profile.national_id,
      name: profile.identity.full_name.split(' ')[0], // First name
      full_name: profile.identity.full_name,
      role: profile.role,
      national_id_verified: profile.national_id_verified,
      date_of_birth: profile.identity.dob,
      gender: profile.identity.gender,
      address: profile.identity.address,
      photo: profile.identity.photo,
    };
    
    // Save updated user data
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
    
    // Update DID if changed
    if (profile.did) {
      await AsyncStorage.setItem(STORAGE_KEYS.DID, profile.did);
    }
    
    console.log('[HolderAuth] Profile updated from server');
  } catch (error) {
    // Check if it's a connection error
    const isConnectionError = error instanceof Error && 
      (error.message.includes('Connection failed') || 
       error.message.includes('unreachable') ||
       error.message.includes('offline'));
    
    if (isConnectionError) {
      console.debug('[HolderAuth] Profile update skipped: network unavailable');
    } else {
      console.warn('[HolderAuth] Failed to update profile from server:', error);
    }
    // Non-critical - continue with cached data
  }
}

/**
 * Refresh access token using refresh token.
 * Called when user logs in with PIN but access token is expired.
 * 
 * @throws Error if refresh fails
 */
async function refreshAccessToken(): Promise<void> {
  try {
    console.log('[HolderAuth] Attempting to refresh session...');
    let refreshToken = await SecureStore.getItemAsync(STORAGE_KEYS.REFRESH_TOKEN);
    
    // Fallback to backup storage
    if (!refreshToken) {
      refreshToken = await AsyncStorage.getItem('backup_refresh_token');
      if (refreshToken) {
        console.log('[HolderAuth] Using backup session storage');
      }
    }
    
    if (!refreshToken) {
      console.error('[HolderAuth] No session token available');
      throw new Error(
        'Your session has expired. Please login again with your PIN.'
      );
    }
    
    // Request new access token from server
    const response = await authApi.refreshToken(refreshToken);
    
    if (!response || !response.access) {
      throw new Error(
        'Failed to refresh your session. Please login again with your PIN.'
      );
    }
    
    console.log('[HolderAuth] Session refreshed');
    
    // Save new access token to both storages
    await SecureStore.setItemAsync(STORAGE_KEYS.ACCESS_TOKEN, response.access);
    await AsyncStorage.setItem('backup_access_token', response.access);
    
    // Verify it was actually saved
    const savedToken = await SecureStore.getItemAsync(STORAGE_KEYS.ACCESS_TOKEN);
    if (!savedToken) {
      console.error('[HolderAuth] Failed to save session');
      throw new Error(
        'Failed to save your session. Please login again.'
      );
    }
    
    console.log('[HolderAuth] Session saved successfully');
    
    // Update refresh token if provided
    if (response.refresh) {
      await SecureStore.setItemAsync(STORAGE_KEYS.REFRESH_TOKEN, response.refresh);
      await AsyncStorage.setItem('backup_refresh_token', response.refresh);
    }
    
    console.log('[HolderAuth] Session updated successfully');
  } catch (error) {
    // Check if it's a connection error
    const isConnectionError = error instanceof Error && 
      (error.message.includes('Connection failed') || 
       error.message.includes('unreachable') ||
       error.message.includes('offline'));
    
    if (isConnectionError) {
      // Log connection errors at debug level
      console.debug('[HolderAuth] Session refresh failed due to connectivity:', error.message);
    } else {
      console.error('[HolderAuth] Session refresh failed:', error);
    }
    
    // Re-throw with clean error (no stack trace)
    if (error instanceof Error) {
      const cleanError = new Error(error.message);
      cleanError.name = error.name;
      throw cleanError;
    }
    
    throw error;
  }
}

/**
 * Get stored user data.
 */
export async function getStoredUser(): Promise<HolderUser | null> {
  const userJson = await AsyncStorage.getItem(STORAGE_KEYS.USER);
  return userJson ? JSON.parse(userJson) : null;
}

/**
 * Get stored DID.
 */
export async function getStoredDID(): Promise<string | null> {
  return await AsyncStorage.getItem(STORAGE_KEYS.DID);
}

/**
 * Get stored wallet.
 */
export async function getStoredWallet(): Promise<HolderWallet | null> {
  const walletJson = await AsyncStorage.getItem(STORAGE_KEYS.WALLET);
  return walletJson ? JSON.parse(walletJson) : null;
}

/**
 * Get access token.
 */
export async function getAccessToken(): Promise<string | null> {
  try {
    // Try SecureStore first (preferred)
    let token = await SecureStore.getItemAsync(STORAGE_KEYS.ACCESS_TOKEN);
    if (token) {
      console.log('[HolderAuth] getAccessToken: Found in SecureStore');
      return token;
    }
    
    // Fallback to AsyncStorage backup
    token = await AsyncStorage.getItem('backup_access_token');
    if (token) {
      // Try to restore to SecureStore
      await SecureStore.setItemAsync(STORAGE_KEYS.ACCESS_TOKEN, token).catch(() => {
        console.warn('[HolderAuth] Could not restore token to SecureStore');
      });
      return token;
    }
    
    // Token not found - this is expected if user hasn't registered yet
    return null;
  } catch (error) {
    console.error('[HolderAuth] Failed to get session token');
    return null;
  }
}

/**
 * Get device ID.
 */
export async function getStoredDeviceId(): Promise<string | null> {
  return await AsyncStorage.getItem(STORAGE_KEYS.DEVICE_ID);
}

/**
 * Get stored National ID.
 */
export async function getStoredNationalId(): Promise<string | null> {
  return await AsyncStorage.getItem(STORAGE_KEYS.NATIONAL_ID);
}

/**
 * Logout: Clear session but keep registration and local auth.
 * User stays registered on device and can login again with PIN/biometric.
 */
export async function logout(): Promise<void> {
  console.log('[HolderAuth] Logging out (keeping registration)...');
  
  try {
    // Try to notify server if online
    const token = await getAccessToken();
    if (token) {
      await authApi.logout(token).catch(e => 
        console.warn('[HolderAuth] Server logout failed (ignored):', e)
      );
    }
  } finally {
    // Only clear session tokens, keep registration and local auth
    await clearSessionData();
    console.log('[HolderAuth] Logout complete - registration preserved');
  }
}

/**
 * Clear session data only (access token).
 * Keeps refresh token, registration data and local auth intact.
 */
async function clearSessionData(): Promise<void> {
  // Only clear access token, keep refresh token for re-authentication
  await SecureStore.deleteItemAsync(STORAGE_KEYS.ACCESS_TOKEN);
  await AsyncStorage.removeItem('backup_access_token');
  
  console.log('[HolderAuth] Session data cleared (refresh token preserved)');
}

/**
 * Save registration data to local storage.
 */
async function saveRegistrationData(
  response: RegisterHolderResponse,
  privateKey: string,
  deviceId: string
): Promise<void> {
  try {
    console.log('[HolderAuth] Saving registration data...');
    console.log('[HolderAuth] Access token to save:', response.tokens.access.substring(0, 20) + '...');
    
    // Secure storage (encrypted)
    await SecureStore.setItemAsync(STORAGE_KEYS.PRIVATE_KEY, privateKey);
    console.log('[HolderAuth] Private key saved securely');
    
    await SecureStore.setItemAsync(STORAGE_KEYS.ACCESS_TOKEN, response.tokens.access);
    console.log('[HolderAuth] Session token saved securely');
    
    await SecureStore.setItemAsync(STORAGE_KEYS.REFRESH_TOKEN, response.tokens.refresh);
    console.log('[HolderAuth] Refresh token saved securely');
    
    // Also store tokens in AsyncStorage as backup (less secure but more reliable)
    await AsyncStorage.setItem('backup_access_token', response.tokens.access);
    await AsyncStorage.setItem('backup_refresh_token', response.tokens.refresh);
    
    // Normal storage
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(response.user));
    await AsyncStorage.setItem(STORAGE_KEYS.WALLET, JSON.stringify(response.wallet));
    await AsyncStorage.setItem(STORAGE_KEYS.DID, response.did);
    await AsyncStorage.setItem(STORAGE_KEYS.DEVICE_ID, deviceId);
    await AsyncStorage.setItem(STORAGE_KEYS.NATIONAL_ID, response.user.national_id);
    await AsyncStorage.setItem(STORAGE_KEYS.IS_REGISTERED, 'true');
    console.log('[HolderAuth] User data saved');
    
    // Save sync token
    await saveSyncToken(response.sync_token);
    
    // Verify tokens were actually saved
    const verifyAccess = await AsyncStorage.getItem('backup_access_token');
    const verifyRefresh = await AsyncStorage.getItem('backup_refresh_token');
    if (!verifyAccess || !verifyRefresh) {
      console.error('[HolderAuth] Failed to verify tokens were saved');
      throw new Error('Failed to save registration data. Please try again.');
    }
    
    // Fetch complete profile from server to get all identity data
    try {
      await updateProfileFromServer();
    } catch (error) {
      console.warn('[HolderAuth] Failed to fetch complete profile (non-critical):', error);
      // Continue - we have basic data from registration
    }
    
    console.log('[HolderAuth] Registration completed successfully');
  } catch (error) {
    console.error('[HolderAuth] Failed to save registration data:', error);
    throw error;
  }
}

/**
 * Clear ALL data including registration and local auth.
 * WARNING: This is a complete reset, not a logout!
 * Use this only for account deletion or app reset.
 */
export async function resetAllData(): Promise<void> {
  // Clear secure storage
  await SecureStore.deleteItemAsync(STORAGE_KEYS.PRIVATE_KEY);
  await SecureStore.deleteItemAsync(STORAGE_KEYS.ACCESS_TOKEN);
  await SecureStore.deleteItemAsync(STORAGE_KEYS.REFRESH_TOKEN);
  
  // Clear backup storage
  await AsyncStorage.removeItem('backup_access_token');
  await AsyncStorage.removeItem('backup_refresh_token');
  
  // Clear normal storage
  await AsyncStorage.removeItem(STORAGE_KEYS.USER);
  await AsyncStorage.removeItem(STORAGE_KEYS.WALLET);
  await AsyncStorage.removeItem(STORAGE_KEYS.DID);
  await AsyncStorage.removeItem(STORAGE_KEYS.DEVICE_ID);
  await AsyncStorage.removeItem(STORAGE_KEYS.NATIONAL_ID);
  await AsyncStorage.removeItem(STORAGE_KEYS.IS_REGISTERED);
  
  // Clear local auth
  await LocalAuth.clearLocalAuth();
  
  console.log('[HolderAuth] ALL data cleared (complete reset)');
}

/**
 * Get complete holder profile for display.
 */
export async function getHolderProfile(): Promise<{
  user: HolderUser | null;
  wallet: HolderWallet | null;
  did: string | null;
  deviceId: string | null;
  hasLocalAuth: boolean;
  localAuthStatus: LocalAuth.LocalAuthStatus;
}> {
  const user = await getStoredUser();
  const wallet = await getStoredWallet();
  const did = await getStoredDID();
  const deviceId = await getStoredDeviceId();
  const hasLocalAuth = await isLocalAuthSetup();
  const localAuthStatus = await LocalAuth.getLocalAuthStatus();
  
  return {
    user,
    wallet,
    did,
    deviceId,
    hasLocalAuth,
    localAuthStatus,
  };
}

/**
 * Refresh profile from server
 * Fetches the latest profile data and updates local storage
 * 
 * @returns Promise<HolderUser> - Updated user profile
 * @throws Error if not authenticated or fetch fails
 */
export async function refreshProfileFromServer(): Promise<HolderUser> {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('Not authenticated. Please login first.');
  }
  
  console.log('[HolderAuth] Refreshing profile from server...');
  
  // Fetch complete profile
  const profile = await authApi.getProfile(token);
  
  // Update user data with complete profile
  const updatedUser: HolderUser = {
    id: profile.id,
    national_id: profile.national_id,
    name: profile.identity.full_name.split(' ')[0], // First name
    full_name: profile.identity.full_name,
    role: profile.role,
    national_id_verified: profile.national_id_verified,
    date_of_birth: profile.identity.dob,
    gender: profile.identity.gender,
    address: profile.identity.address,
    photo: profile.identity.photo,
  };
  
  // Save updated user data
  await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
  
  // Update DID if changed
  if (profile.did) {
    await AsyncStorage.setItem(STORAGE_KEYS.DID, profile.did);
  }
  
  console.log('[HolderAuth] Profile refreshed successfully');
  
  return updatedUser;
}

/**
 * Request OTP for PIN reset (forgot PIN flow)
 * User enters National ID to receive OTP for PIN reset verification
 */
export async function requestOTPForPINReset(nationalId: string): Promise<{ masked_phone: string; otp_for_testing?: string }> {
  try {
    console.log('[HolderAuth] Requesting OTP for PIN reset...');
    const response = await authApi.requestOTPForPINReset(nationalId);
    console.log('[HolderAuth] OTP for PIN reset requested successfully');
    return response;
  } catch (error) {
    console.error('[HolderAuth] Failed to request OTP for PIN reset:', error);
    throw error;
  }
}

/**
 * Reset PIN with OTP verification
 * User verifies with OTP and can then set a new PIN
 */
export async function resetPINWithOTP(
  nationalId: string,
  otp: string,
  newPin: string,
  enableBiometric: boolean = false,
): Promise<void> {
  try {
    console.log('[HolderAuth] Resetting PIN with OTP verification...');
    
    // Get device info
    const deviceId = await getStoredDeviceId();
    if (!deviceId) {
      throw new Error('Device ID not found - cannot reset PIN');
    }
    
    // Get public key
    const publicKeyStr = await AsyncStorage.getItem('device_public_key');
    if (!publicKeyStr) {
      throw new Error('Device public key not found - cannot reset PIN');
    }
    
    // Call API to verify OTP and reset PIN on server
    await authApi.resetPINWithOTP(nationalId, otp, deviceId, publicKeyStr);
    
    // Now set up new local authentication with new PIN
    await setupLocalAuthentication(newPin, enableBiometric);
    
    console.log('[HolderAuth] PIN reset successfully');
  } catch (error) {
    console.error('[HolderAuth] Failed to reset PIN:', error);
    throw error;
  }
}
