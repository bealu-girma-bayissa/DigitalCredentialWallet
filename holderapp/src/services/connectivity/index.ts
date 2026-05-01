/**
 * Connectivity Service
 * 
 * Checks if device has internet connection
 * Used to enable/disable online-only features
 */
import NetInfo from '@react-native-community/netinfo';

/**
 * Check if device is currently online
 */
export async function isOnline(): Promise<boolean> {
  try {
    const state = await NetInfo.fetch();
    
    // Check if connected to a network
    const hasConnection = state.isConnected === true;
    
    // More lenient check: if connected to network, assume online
    // isInternetReachable can be null or unreliable, so we only check isConnected
    const isConnected = hasConnection;
    
    console.log('[Connectivity] Online status:', {
      isConnected,
      hasConnection,
      isInternetReachable: state.isInternetReachable,
      type: state.type,
    });
    
    return isConnected;
  } catch (error) {
    console.warn('[Connectivity] Failed to check connectivity:', error);
    // Assume online on error (optimistic approach)
    return true;
  }
}

/**
 * Subscribe to connectivity changes
 */
export function subscribeToConnectivity(
  callback: (isOnline: boolean) => void
): (() => void) {
  const unsubscribe = NetInfo.addEventListener((state) => {
    const hasConnection = state.isConnected === true;
    // More lenient: only check if connected to network
    const isConnected = hasConnection;
    
    console.log('[Connectivity] Connection changed:', {
      isConnected,
      hasConnection,
      isInternetReachable: state.isInternetReachable,
      type: state.type,
    });
    
    callback(isConnected);
  });

  return unsubscribe;
}

/**
 * Check connectivity and throw error if offline
 */
export async function requireOnline(feature: string): Promise<void> {
  const online = await isOnline();
  if (!online) {
    throw new Error(
      `You're offline. ${feature} requires an internet connection.\n\n` +
      `Please check your Wi-Fi or mobile data and try again.`
    );
  }
}
