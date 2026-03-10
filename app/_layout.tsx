import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider, useAuth } from '@/src/contexts/AuthContext';

export const unstable_settings = {
  anchor: '(tabs)',
};

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const { authState, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const segment0 = segments[0];
    const inTabsGroup = segment0 === '(tabs)';
    const inPublicAuthRoute = segment0 === 'login' || segment0 === 'signup' || segment0 === 'forgot-password';

    console.log('Auth State:', authState.isAuthenticated, 'Segments:', segments, 'In Auth Group:', inPublicAuthRoute);

    if (!authState.isAuthenticated && !inPublicAuthRoute) {
      // Unauthenticated users can only access login/signup/forgot-password.
      console.log('Redirecting to login - not authenticated');
      router.replace('/login');
    } else if (authState.isAuthenticated && !inTabsGroup) {
      // Authenticated users should stay inside tabs.
      console.log('Redirecting to tabs - authenticated');
      router.replace('/(tabs)');
    }
  }, [authState.isAuthenticated, segments, isLoading, router]);

  if (isLoading) {
    // Still checking auth state
    return null;
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack
        screenOptions={{
          headerShown: false,
        }}>
        <Stack.Screen name="login" />
        <Stack.Screen name="signup" />
        <Stack.Screen name="forgot-password" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="share" options={{ headerShown: true, title: 'Share' }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', headerShown: true, title: 'Modal' }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}
