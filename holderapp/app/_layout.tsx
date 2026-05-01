import '@/holderapp/src/polyfills/crypto'; // Must be first!
import { DarkTheme as NavDarkTheme, DefaultTheme as NavLightTheme, ThemeProvider as NavThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import 'react-native-reanimated';

import { AuthProvider, useAuth } from '@/holderapp/src/contexts/AuthContext';
import { ThemeProvider, useAppThemeMode } from '@/holderapp/src/contexts/ThemeContext';
import { ErrorProvider } from '@/holderapp/src/contexts/ErrorContext';
import { ErrorBoundary } from '@/holderapp/src/components/common/ErrorBoundary';
import { notificationService } from '@/holderapp/src/services/notifications';

export const unstable_settings = {
  anchor: '(tabs)',
};

function RootLayoutNav() {
  const { isDark } = useAppThemeMode();
  const { authState, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  // Initialize notifications on app startup
  useEffect(() => {
    notificationService.initialize().catch(error => {
      console.error('[App] Failed to initialize notifications:', error);
    });

    // Set up notification tap handler
    notificationService.onNotificationTapped = (type, data) => {
      console.log('[App] Notification tapped:', type, data);
      
      // Navigate based on notification type
      switch (type) {
        case 'credential_received':
          router.push('/(tabs)/credentials');
          break;
        case 'credential_request':
          router.push('/(tabs)/activity');
          break;
        case 'account_alert':
          router.push('/(tabs)/settings');
          break;
        default:
          break;
      }
    };

    return () => {
      notificationService.cleanup();
    };
  }, [router]);

  useEffect(() => {
    if (isLoading) return;

    const segment0 = segments[0];
    const inPublicAuthRoute = segment0 === 'login' || segment0 === 'signup' || segment0 === 'forgot-pin';
    const inSetupRoute = segment0 === 'pin-setup';
    const inLocalAuthRoute = segment0 === 'local-auth';

    // Route protection logic
    if (!authState.isRegistered && !inPublicAuthRoute && !inSetupRoute && !inLocalAuthRoute) {
      // Not registered - redirect to signup
      router.replace('/signup');
    } else if (authState.isRegistered && !authState.hasLocalAuth && !inSetupRoute) {
      // Registered but no PIN - redirect to PIN setup
      router.replace('/pin-setup');
    } else if (authState.isRegistered && authState.hasLocalAuth && !authState.isAuthenticated && !inLocalAuthRoute) {
      // Has PIN but not locally authenticated - redirect to local auth
      router.replace('/local-auth');
    } else if (authState.isAuthenticated && (inPublicAuthRoute || inSetupRoute || inLocalAuthRoute)) {
      // Fully authenticated users should not see auth/setup screens
      router.replace('/(tabs)');
    }
  }, [authState, segments, isLoading, router]);

  if (isLoading) {
    return null;
  }

  return (
    <NavThemeProvider value={isDark ? NavDarkTheme : NavLightTheme}>
      <Stack
        screenOptions={{
          headerShown: false,
        }}>
        <Stack.Screen name="login" />
        <Stack.Screen name="signup" />
        <Stack.Screen name="forgot-pin" />
        <Stack.Screen name="pin-setup" />
        <Stack.Screen name="local-auth" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="share" options={{ headerShown: true, title: 'Share' }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', headerShown: true, title: 'Modal' }} />
      </Stack>
      <StatusBar style={isDark ? 'light' : 'dark'} />
    </NavThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <ErrorProvider>
      <ErrorBoundary>
        <AuthProvider>
          <ThemeProvider>
            <RootLayoutNav />
          </ThemeProvider>
        </AuthProvider>
      </ErrorBoundary>
    </ErrorProvider>
  );
}
