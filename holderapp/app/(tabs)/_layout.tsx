import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, View } from 'react-native';

import { appTheme } from '@/holderapp/src/constants/design';
import { useAppThemeMode } from '@/holderapp/src/contexts/ThemeContext';

export default function TabLayout() {
  const isWeb = Platform.OS === 'web';
  const { isDark } = useAppThemeMode();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#FFFFFF',
        tabBarInactiveTintColor: appTheme.colors.tabInactive,
        tabBarStyle: {
          position: isWeb ? 'relative' : 'absolute',
          left: isWeb ? undefined : 24,
          right: isWeb ? undefined : 24,
          bottom: isWeb ? undefined : Platform.OS === 'android' ? 32 : 32,
          height: 72,
          paddingTop: 10,
          paddingBottom: 10,
          borderRadius: 36,
          borderTopWidth: 0,
          borderWidth: 0,
          backgroundColor: '#FFFFFF',
          ...appTheme.shadows.premium,
          width: isWeb ? '100%' : undefined,
          maxWidth: isWeb ? 960 : undefined,
          alignSelf: isWeb ? 'center' : undefined,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
          textTransform: 'uppercase',
          letterSpacing: 0.5,
          marginTop: -4,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <View style={{
                width: 48,
                height: 48,
                borderRadius: 24,
                backgroundColor: focused ? '#000000' : 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: -4,
            }}>
                <Ionicons name={focused ? "home" : "home-outline"} size={22} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="credentials"
        options={{
          title: 'Wallet',
          tabBarIcon: ({ color, focused }) => (
            <View style={{
                width: 48,
                height: 48,
                borderRadius: 24,
                backgroundColor: focused ? '#000000' : 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: -4,
            }}>
                <Ionicons name={focused ? "wallet" : "wallet-outline"} size={22} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="activity"
        options={{
          title: 'Activity',
          tabBarIcon: ({ color, focused }) => (
            <View style={{
                width: 48,
                height: 48,
                borderRadius: 24,
                backgroundColor: focused ? '#000000' : 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: -4,
            }}>
                <Ionicons name={focused ? "time" : "time-outline"} size={22} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, focused }) => (
            <View style={{
                width: 48,
                height: 48,
                borderRadius: 24,
                backgroundColor: focused ? '#000000' : 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: -4,
            }}>
                <Ionicons name={focused ? "settings" : "settings-outline"} size={22} color={color} />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}
