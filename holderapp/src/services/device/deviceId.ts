/**
 * Device ID Generation
 * 
 * Generates and stores a unique device identifier for authentication.
 * The device ID is used to identify this specific device/wallet instance.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Application from 'expo-application';
import { Platform } from 'react-native';

const DEVICE_ID_KEY = 'device_id';

/**
 * Get or generate a unique device ID.
 * 
 * The device ID is generated once and stored permanently.
 * It's used for device-based authentication with the backend.
 * 
 * @returns Promise<string> - Unique device identifier
 */
export async function getDeviceId(): Promise<string> {
  // Check if we already have a device ID
  const existingId = await AsyncStorage.getItem(DEVICE_ID_KEY);
  if (existingId) {
    return existingId;
  }

  // Generate new device ID
  const deviceId = await generateDeviceId();
  
  // Store it permanently
  await AsyncStorage.setItem(DEVICE_ID_KEY, deviceId);
  
  return deviceId;
}

/**
 * Generate a new device ID based on device information.
 * 
 * Uses a combination of:
 * - Installation ID (unique per app install)
 * - Device name
 * - Platform
 * - Timestamp
 * 
 * @returns Promise<string> - Generated device ID
 */
async function generateDeviceId(): Promise<string> {
  try {
    let installationId: string | null = null;

    if (Platform.OS === 'android') {
      installationId = Application.getAndroidId();
    } else if (Platform.OS === 'ios') {
      installationId = await Application.getIosIdForVendorAsync();
    }

    if (!installationId) {
      installationId = generateUUID();
    }
    
    // Create device ID
    const timestamp = Date.now();
    const platform = Platform.OS;
    
    // Format: platform_installationId_timestamp
    const deviceId = `${platform}_${installationId}_${timestamp}`;
    
    console.log('[DeviceID] Generated:', deviceId);
    
    return deviceId;
  } catch (error) {
    console.error('[DeviceID] Generation failed:', error);
    
    // Fallback: use random UUID-like string
    const fallbackId = `${Platform.OS}_${generateUUID()}_${Date.now()}`;
    console.log('[DeviceID] Using fallback:', fallbackId);
    
    return fallbackId;
  }
}

/**
 * Generate a simple UUID v4.
 * Used as fallback if device info is unavailable.
 */
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Clear the stored device ID.
 * Only use this when resetting the app or during logout.
 */
export async function clearDeviceId(): Promise<void> {
  await AsyncStorage.removeItem(DEVICE_ID_KEY);
  console.log('[DeviceID] Cleared');
}

/**
 * Get device information for debugging.
 */
export async function getDeviceInfo(): Promise<{
  deviceId: string;
  platform: string;
  deviceName: string | null;
  installationId: string;
}> {
  const deviceId = await getDeviceId();
  const deviceName = null;
  const installationId =
    Platform.OS === 'android'
      ? Application.getAndroidId()
      : (await Application.getIosIdForVendorAsync()) || 'unknown';
  
  return {
    deviceId,
    platform: Platform.OS,
    deviceName,
    installationId,
  };
}
