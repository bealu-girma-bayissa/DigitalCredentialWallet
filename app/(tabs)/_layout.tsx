import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { Platform } from 'react-native';
import React from 'react';

import { appTheme } from '@/src/constants/design';

export default function TabLayout() {
  const isWeb = Platform.OS === 'web';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: appTheme.colors.primary,
        tabBarInactiveTintColor: appTheme.colors.tabInactive,
        tabBarStyle: {
          position: isWeb ? 'relative' : 'absolute',
          left: isWeb ? undefined : 16,
          right: isWeb ? undefined : 16,
          bottom: isWeb ? undefined : Platform.OS === 'android' ? 32 : 20,
          height: 62,
          paddingTop: 6,
          paddingBottom: 8,
          borderRadius: 18,
          borderTopWidth: 0,
          borderWidth: 1,
          borderColor: appTheme.colors.border,
          backgroundColor: appTheme.colors.surface,
          shadowColor: '#0B1B2B',
          shadowOpacity: 0.12,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 6 },
          elevation: 10,
          width: isWeb ? '100%' : undefined,
          maxWidth: isWeb ? 960 : undefined,
          alignSelf: isWeb ? 'center' : undefined,
          marginTop: isWeb ? 12 : undefined,
          marginHorizontal: isWeb ? 16 : undefined,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="credentials"
        options={{
          title: 'Wallet',
          tabBarIcon: ({ color, size }) => <Ionicons name="wallet-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="activity"
        options={{
          title: 'Activity',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="pulse-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, size }) => <Ionicons name="settings-outline" size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
