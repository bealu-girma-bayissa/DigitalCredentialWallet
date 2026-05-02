/**
 * Local Authentication Service
 * 
 * After server registration, users create local credentials (PIN or biometric)
 * to access the app. This provides security without requiring server authentication.
 * 
 * Flow:
 * 1. User registers with server (National ID + OTP) → Gets DID + Wallet
 * 2. User creates local PIN/biometric
 * 3. On app launch, user authenticates locally
 * 4. App syncs with server in background using DID + device_id
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';

// Storage keys
const LOCAL_AUTH_KEYS = {
  PIN_HASH: 'local_pin_hash',
  PIN_SALT: 'local_pin_salt',
  BIOMETRIC_ENABLED: 'biometric_enabled',
  LOCAL_AUTH_SETUP: 'local_auth_setup',
  FAILED_ATTEMPTS: 'failed_attempts',
  LOCKED_UNTIL: 'locked_until',
};

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 5 * 60 * 1000; // 5 minutes

export interface LocalAuthStatus {
  isSetup: boolean;
  hasPIN: boolean;
  hasBiometric: boolean;
  biometricAvailable: boolean;
  isLocked: boolean;
  lockedUntil?: Date;
  failedAttempts: number;
}

/**
 * Check if local authentication is set up.
 */
export async function isLocalAuthSetup(): Promise<boolean> {
  const setup = await AsyncStorage.getItem(LOCAL_AUTH_KEYS.LOCAL_AUTH_SETUP);
  return setup === 'true';
}

/**
 * Get local authentication status.
 */
export async function getLocalAuthStatus(): Promise<LocalAuthStatus> {
  const isSetup = await isLocalAuthSetup();
  const pinHash = await SecureStore.getItemAsync(LOCAL_AUTH_KEYS.PIN_HASH);
  const biometricEnabled = await AsyncStorage.getItem(LOCAL_AUTH_KEYS.BIOMETRIC_ENABLED);
  const failedAttempts = parseInt(await AsyncStorage.getItem(LOCAL_AUTH_KEYS.FAILED_ATTEMPTS) || '0');
  const lockedUntil = await AsyncStorage.getItem(LOCAL_AUTH_KEYS.LOCKED_UNTIL);
  
  // Check biometric availability
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  const isEnrolled = await LocalAuthentication.isEnrolledAsync();
  const biometricAvailable = hasHardware && isEnrolled;
  
  // Check if locked
  const isLocked = lockedUntil ? new Date(lockedUntil) > new Date() : false;
  
  return {
    isSetup,
    hasPIN: !!pinHash,
    hasBiometric: biometricEnabled === 'true',
    biometricAvailable,
    isLocked,
    lockedUntil: lockedUntil ? new Date(lockedUntil) : undefined,
    failedAttempts,
  };
}

/**
 * Set up local PIN authentication.
 * Called after server registration to create local credentials.
 * 
 * @param pin - 4 or 6 digit PIN
 */
export async function setupPIN(pin: string): Promise<void> {
  if (!pin || pin.length < 4) {
    throw new Error('PIN must be at least 4 digits');
  }
  
  if (!/^\d+$/.test(pin)) {
    throw new Error('PIN must contain only numbers');
  }
  
  // Generate salt
  const salt = await Crypto.getRandomBytesAsync(16);
  const saltBase64 = btoa(String.fromCharCode(...salt));
  
  // Hash PIN with salt
  const pinHash = await hashPIN(pin, saltBase64);
  
  // Store securely
  await SecureStore.setItemAsync(LOCAL_AUTH_KEYS.PIN_HASH, pinHash);
  await SecureStore.setItemAsync(LOCAL_AUTH_KEYS.PIN_SALT, saltBase64);
  await AsyncStorage.setItem(LOCAL_AUTH_KEYS.LOCAL_AUTH_SETUP, 'true');
  
  // Reset failed attempts
  await AsyncStorage.removeItem(LOCAL_AUTH_KEYS.FAILED_ATTEMPTS);
  await AsyncStorage.removeItem(LOCAL_AUTH_KEYS.LOCKED_UNTIL);
  
  console.log('[LocalAuth] PIN setup complete');
}

/**
 * Verify PIN for local authentication.
 * 
 * @param pin - User entered PIN
 * @returns boolean - True if PIN is correct
 */
export async function verifyPIN(pin: string): Promise<boolean> {
  // Check if locked
  const status = await getLocalAuthStatus();
  if (status.isLocked) {
    const remainingMs = status.lockedUntil!.getTime() - Date.now();
    const remainingMin = Math.ceil(remainingMs / 60000);
    throw new Error(`Too many failed attempts. Try again in ${remainingMin} minutes.`);
  }
  
  const storedHash = await SecureStore.getItemAsync(LOCAL_AUTH_KEYS.PIN_HASH);
  const salt = await SecureStore.getItemAsync(LOCAL_AUTH_KEYS.PIN_SALT);
  
  if (!storedHash || !salt) {
    throw new Error('PIN not set up');
  }
  
  const pinHash = await hashPIN(pin, salt);
  const isValid = pinHash === storedHash;
  
  if (isValid) {
    // Reset failed attempts on success
    await AsyncStorage.removeItem(LOCAL_AUTH_KEYS.FAILED_ATTEMPTS);
    await AsyncStorage.removeItem(LOCAL_AUTH_KEYS.LOCKED_UNTIL);
    console.log('[LocalAuth] PIN verified successfully');
    return true;
  } else {
    // Increment failed attempts
    const failedAttempts = status.failedAttempts + 1;
    await AsyncStorage.setItem(LOCAL_AUTH_KEYS.FAILED_ATTEMPTS, failedAttempts.toString());
    
    // Lock if too many attempts
    if (failedAttempts >= MAX_FAILED_ATTEMPTS) {
      const lockedUntil = new Date(Date.now() + LOCK_DURATION_MS);
      await AsyncStorage.setItem(LOCAL_AUTH_KEYS.LOCKED_UNTIL, lockedUntil.toISOString());
      console.warn('[LocalAuth] Account locked due to too many failed attempts');
      throw new Error(`Too many failed attempts. Account locked for ${LOCK_DURATION_MS / 60000} minutes.`);
    }
    
    console.warn('[LocalAuth] Invalid PIN attempt', failedAttempts);
    return false;
  }
}

/**
 * Enable biometric authentication.
 * User must verify with PIN first.
 */
export async function enableBiometric(pin: string): Promise<void> {
  // Verify PIN first
  const isValid = await verifyPIN(pin);
  if (!isValid) {
    throw new Error('Invalid PIN');
  }
  
  // Check biometric availability
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  const isEnrolled = await LocalAuthentication.isEnrolledAsync();
  
  if (!hasHardware) {
    throw new Error('Biometric hardware not available on this device');
  }
  
  if (!isEnrolled) {
    throw new Error('No biometric credentials enrolled. Please set up fingerprint/face in device settings.');
  }
  
  // Test biometric
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Enable biometric authentication',
    cancelLabel: 'Cancel',
  });
  
  if (!result.success) {
    throw new Error('Biometric authentication failed');
  }
  
  await AsyncStorage.setItem(LOCAL_AUTH_KEYS.BIOMETRIC_ENABLED, 'true');
  console.log('[LocalAuth] Biometric enabled');
}

/**
 * Disable biometric authentication.
 */
export async function disableBiometric(): Promise<void> {
  await AsyncStorage.removeItem(LOCAL_AUTH_KEYS.BIOMETRIC_ENABLED);
  console.log('[LocalAuth] Biometric disabled');
}

/**
 * Authenticate with biometric.
 * 
 * @returns boolean - True if authentication successful
 */
export async function authenticateWithBiometric(): Promise<boolean> {
  const status = await getLocalAuthStatus();
  
  if (!status.hasBiometric) {
    console.warn('[LocalAuth] Biometric not enabled');
    return false;
  }
  
  if (!status.biometricAvailable) {
    console.warn('[LocalAuth] Biometric not available');
    return false;
  }
  
  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Authenticate to access your wallet',
      cancelLabel: 'Cancel',
      fallbackLabel: 'Use PIN',
      disableDeviceFallback: false, // Allow device fallback
    });
    
    if (result.success) {
      console.log('[LocalAuth] Biometric authentication successful');
      return true;
    }
    
    console.log('[LocalAuth] Biometric authentication failed or cancelled');
    return false;
  } catch (error) {
    console.error('[LocalAuth] Biometric authentication error:', error);
    return false;
  }
}

/**
 * Change PIN.
 * User must verify old PIN first.
 */
export async function changePIN(oldPIN: string, newPIN: string): Promise<void> {
  // Verify old PIN
  const isValid = await verifyPIN(oldPIN);
  if (!isValid) {
    throw new Error('Invalid current PIN');
  }
  
  // Set up new PIN
  await setupPIN(newPIN);
  console.log('[LocalAuth] PIN changed successfully');
}

/**
 * Clear all local authentication data.
 * Use during logout or app reset.
 */
export async function clearLocalAuth(): Promise<void> {
  await SecureStore.deleteItemAsync(LOCAL_AUTH_KEYS.PIN_HASH);
  await SecureStore.deleteItemAsync(LOCAL_AUTH_KEYS.PIN_SALT);
  await AsyncStorage.removeItem(LOCAL_AUTH_KEYS.BIOMETRIC_ENABLED);
  await AsyncStorage.removeItem(LOCAL_AUTH_KEYS.LOCAL_AUTH_SETUP);
  await AsyncStorage.removeItem(LOCAL_AUTH_KEYS.FAILED_ATTEMPTS);
  await AsyncStorage.removeItem(LOCAL_AUTH_KEYS.LOCKED_UNTIL);
  console.log('[LocalAuth] Cleared all local authentication data');
}

/**
 * Hash PIN with salt using SHA-256.
 * 
 * @param pin - PIN to hash
 * @param salt - Salt (base64)
 * @returns Promise<string> - Hashed PIN (hex)
 */
async function hashPIN(pin: string, salt: string): Promise<string> {
  const combined = pin + salt;
  const hash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    combined
  );
  return hash;
}

/**
 * Get supported biometric types.
 */
export async function getSupportedBiometricTypes(): Promise<string[]> {
  const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
  return types.map(type => {
    switch (type) {
      case LocalAuthentication.AuthenticationType.FINGERPRINT:
        return 'Fingerprint';
      case LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION:
        return 'Face Recognition';
      case LocalAuthentication.AuthenticationType.IRIS:
        return 'Iris';
      default:
        return 'Biometric';
    }
  });
}

/**
 * Check if biometric authentication is available on device.
 */
export async function isBiometricAvailable(): Promise<boolean> {
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  const isEnrolled = await LocalAuthentication.isEnrolledAsync();
  return hasHardware && isEnrolled;
}

/**
 * Get biometric type name for display.
 */
export async function getBiometricType(): Promise<string | null> {
  const available = await isBiometricAvailable();
  if (!available) return null;
  
  const types = await getSupportedBiometricTypes();
  return types[0] || 'Biometric';
}
