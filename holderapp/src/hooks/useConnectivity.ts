/**
 * useConnectivity Hook
 * 
 * Tracks device connectivity status
 * Used to enable/disable online-only features
 */
import { useEffect, useState } from 'react';
import { isOnline, subscribeToConnectivity } from '../services/connectivity';

export function useConnectivity() {
  const [isConnected, setIsConnected] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check initial connectivity
    isOnline().then((online) => {
      setIsConnected(online);
      setIsLoading(false);
    });

    // Subscribe to connectivity changes
    const unsubscribe = subscribeToConnectivity((online) => {
      setIsConnected(online);
    });

    return unsubscribe;
  }, []);

  return {
    isConnected,
    isLoading,
  };
}
