/**
 * useShareAuthentication.ts
 *
 * Hook to require authentication before sharing credentials.
 * Uses biometric first (if available), falls back to device PIN/pattern.
 */
import { useCallback, useState } from 'react';
import { Alert, Platform } from 'react-native';
import { useAuth } from '@/holderapp/src/contexts/AuthContext';
import { biometricService } from '@/holderapp/src/services/biometrics';
import * as LocalAuthentication from 'expo-local-authentication';

export function useShareAuthentication() {
  const { authState } = useAuth();
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const authenticateBeforeShare = useCallback(async (): Promise<boolean> => {
    // Check if user has set up local authentication
    if (!authState.hasLocalAuth) {
      Alert.alert(
        'Authentication Required',
        'You need to set up a PIN or biometric to share credentials. Please go to Settings to set up security.',
        [{ text: 'OK' }]
      );
      return false;
    }

    // Web platform - skip auth for now (not supported)
    if (Platform.OS === 'web') {
      return true;
    }

    setIsAuthenticating(true);
    setAuthError(null);

    try {
      // Try biometric first (includes device passcode fallback when available)
      const bioAvailable = await biometricService.isBiometricAvailable();
      if (bioAvailable) {
        const success = await biometricService.authenticate();
        setIsAuthenticating(false);
        return success;
      }

      // No biometric hardware/enrollment → use device PIN/pattern directly
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Authenticate to share credential',
        fallbackLabel: 'Use Passcode',
        cancelLabel: 'Cancel',
        disableDeviceFallback: false,
      });

      setIsAuthenticating(false);
      return result.success;
    } catch (error) {
      console.error('[useShareAuthentication] Authentication error:', error);
      setAuthError(error instanceof Error ? error.message : 'Authentication failed');
      setIsAuthenticating(false);
      return false;
    }
  }, [authState.hasLocalAuth]);

  return {
    authenticateBeforeShare,
    isAuthenticating,
    authError,
  };
}
