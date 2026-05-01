/**
 * Offline Notice Component
 * 
 * Shows a banner when device is offline
 */
import { appTheme } from '@/holderapp/src/constants/design';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, View } from 'react-native';

interface OfflineNoticeProps {
  visible?: boolean;
}

export function OfflineNotice({ visible = true }: OfflineNoticeProps) {
  if (!visible) return null;

  return (
    <View
      style={{
        backgroundColor: appTheme.colors.warning,
        paddingVertical: 12,
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <Ionicons name="wifi-outline" size={18} color="#fff" />
      <Text
        style={{
          color: '#fff',
          fontSize: 13,
          fontWeight: '600',
          flex: 1,
        }}
      >
        You're offline. Some features are unavailable.
      </Text>
    </View>
  );
}
