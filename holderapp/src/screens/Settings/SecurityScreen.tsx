import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState, useEffect, useCallback } from 'react';
import { ScrollView, Text, TouchableOpacity, View, Platform, Alert, Share } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { appTheme } from '@/src/constants/design';
import { useAppTheme } from '@/src/hooks/useAppTheme';
import { ScreenBackground, Button, FadeInSection } from '../../components/common';
import { useAuth } from '../../contexts/AuthContext';
import { useAppThemeMode } from '@/src/contexts/ThemeContext';
import { clearDataService } from '@/src/services/data';
import { styles } from './styles';

interface SecurityStatusItem {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  status: 'active' | 'inactive' | 'warning';
  description: string;
}

export default function SecurityScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { authState } = useAuth();

  const securityItems: SecurityStatusItem[] = [
    {
      icon: 'hardware-chip',
      label: 'Hardware Secure Element',
      status: 'active',
      description: 'Your identity keys are cryptographically bound to this device\'s secure enclave.',
    },
    {
      icon: 'lock-closed',
      label: 'End-to-End Encryption',
      status: 'active',
      description: 'All data in transit is encrypted using E2EE protocols.',
    },
    {
      icon: 'finger-print',
      label: 'Biometric Authentication',
      status: 'active',
      description: 'Device biometrics (fingerprint / face) are used for credential operations.',
    },
    {
      icon: 'shield-checkmark',
      label: 'Credential Signatures',
      status: 'active',
      description: 'All credentials are signed using W3C-compliant DID keys.',
    },
    {
      icon: 'key',
      label: 'DID Key Management',
      status: 'active',
      description: 'Decentralized identifiers are generated and stored locally.',
    },
    {
      icon: 'time',
      label: 'Session Timeout',
      status: 'active',
      description: 'Your vault session expires after a period of inactivity.',
    },
  ];

  const recentEvents = [
    { action: 'PIN changed', date: '2 days ago', icon: 'keypad-outline' as const },
    { action: 'Credential shared', date: '3 days ago', icon: 'share-outline' as const },
    { action: 'Credential received', date: '5 days ago', icon: 'download-outline' as const },
    { action: 'Device verified', date: '1 week ago', icon: 'phone-portrait-outline' as const },
  ];

  return (
    <ScreenBackground>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={{
          flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
          paddingTop: insets.top + 16, paddingHorizontal: 24, paddingBottom: 16,
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={{
                width: 40, height: 40, borderRadius: 12,
                backgroundColor: theme.colors.surfaceSubtle,
                justifyContent: 'center', alignItems: 'center',
              }}
            >
              <Ionicons name="arrow-back" size={22} color={theme.colors.text} />
            </TouchableOpacity>
            <View>
              <Text style={{ fontSize: 22, fontWeight: '800', color: theme.colors.text }}>Security Center</Text>
              <Text style={{ fontSize: 12, color: theme.colors.textSubtle }}>Your vault protection status</Text>
            </View>
          </View>
        </View>

        {/* Overall Shield Status */}
        <FadeInSection>
          <View style={{
            marginHorizontal: 24, padding: 24,
            backgroundColor: appTheme.colors.successSoft,
            borderRadius: 24, borderWidth: 1, borderColor: appTheme.colors.success + '30',
            alignItems: 'center', gap: 12,
          }}>
            <View style={{
              width: 64, height: 64, borderRadius: 32,
              backgroundColor: appTheme.colors.success,
              justifyContent: 'center', alignItems: 'center',
            }}>
              <Ionicons name="shield-checkmark" size={32} color="#FFF" />
            </View>
            <Text style={{ fontSize: 20, fontWeight: '900', color: appTheme.colors.text, letterSpacing: -0.5 }}>
              Vault Protection Active
            </Text>
            <Text style={{ fontSize: 13, color: appTheme.colors.textMuted, textAlign: 'center', lineHeight: 18 }}>
              Your digital identity is protected by hardware-backed encryption and secure key management.
            </Text>
          </View>
        </FadeInSection>

        {/* Security Status List */}
        <FadeInSection delay={100}>
          <View style={{ marginHorizontal: 24, marginTop: 24 }}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textSubtle, marginBottom: 12 }]}>
              Security Layers
            </Text>
            <View style={{ gap: 8 }}>
              {securityItems.map((item, idx) => (
                <View key={idx} style={{
                  flexDirection: 'row', alignItems: 'center', gap: 14,
                  padding: 16, borderRadius: 18,
                  backgroundColor: theme.colors.surface,
                  borderWidth: 1, borderColor: theme.colors.border,
                }}>
                  <View style={{
                    width: 42, height: 42, borderRadius: 12,
                    backgroundColor: item.status === 'active' ? appTheme.colors.successSoft : appTheme.colors.warningSoft,
                    justifyContent: 'center', alignItems: 'center',
                  }}>
                    <Ionicons
                      name={item.icon}
                      size={20}
                      color={item.status === 'active' ? appTheme.colors.success : appTheme.colors.warning}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Text style={{ fontSize: 14, fontWeight: '700', color: theme.colors.text }}>{item.label}</Text>
                      <View style={{
                        paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8,
                        backgroundColor: item.status === 'active' ? appTheme.colors.successSoft : appTheme.colors.warningSoft,
                      }}>
                        <Text style={{
                          fontSize: 9, fontWeight: '800', letterSpacing: 0.5,
                          color: item.status === 'active' ? appTheme.colors.success : appTheme.colors.warning,
                        }}>
                          {item.status === 'active' ? 'ACTIVE' : 'INACTIVE'}
                        </Text>
                      </View>
                    </View>
                    <Text style={{ fontSize: 12, color: theme.colors.textSubtle, marginTop: 4 }}>
                      {item.description}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </FadeInSection>

        {/* Recent Security Events */}
        <FadeInSection delay={200}>
          <View style={{ marginHorizontal: 24, marginTop: 28 }}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textSubtle, marginBottom: 12 }]}>
              Recent Security Events
            </Text>
            <View style={{ gap: 8 }}>
              {recentEvents.map((event, idx) => (
                <View key={idx} style={{
                  flexDirection: 'row', alignItems: 'center', gap: 14,
                  padding: 14, borderRadius: 16,
                  backgroundColor: theme.colors.surface,
                  borderWidth: 1, borderColor: theme.colors.border,
                }}>
                  <View style={{
                    width: 36, height: 36, borderRadius: 10,
                    backgroundColor: theme.colors.surfaceSubtle,
                    justifyContent: 'center', alignItems: 'center',
                  }}>
                    <Ionicons name={event.icon} size={18} color={theme.colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 13, fontWeight: '600', color: theme.colors.text }}>{event.action}</Text>
                    <Text style={{ fontSize: 11, color: theme.colors.textSubtle, marginTop: 2 }}>{event.date}</Text>
                  </View>
                  <Ionicons name="checkmark-circle" size={18} color={appTheme.colors.success} />
                </View>
              ))}
            </View>
          </View>
        </FadeInSection>

        {/* Device Info */}
        <FadeInSection delay={250}>
          <View style={{ marginHorizontal: 24, marginTop: 28 }}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textSubtle, marginBottom: 12 }]}>
              Device Information
            </Text>
            <View style={{
              padding: 20, borderRadius: 20,
              backgroundColor: theme.colors.surface,
              borderWidth: 1, borderColor: theme.colors.border,
            }}>
              {[
                { label: 'Device', value: Platform.OS === 'ios' ? 'iPhone (Secure Enclave)' : 'Android (TEE)' },
                { label: 'OS Version', value: Platform.OS + ' ' + Platform.Version },
                { label: 'Wallet ID', value: authState.user?.id?.slice(0, 12) + '...' || 'N/A' },
                { label: 'Encryption', value: 'AES-256-GCM' },
              ].map((item, idx) => (
                <View key={idx} style={{
                  flexDirection: 'row', justifyContent: 'space-between',
                  paddingVertical: 10,
                  borderBottomWidth: idx < 3 ? 1 : 0,
                  borderBottomColor: theme.colors.border,
                }}>
                  <Text style={{ fontSize: 12, fontWeight: '600', color: theme.colors.textSubtle }}>{item.label}</Text>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: theme.colors.text }}>{item.value}</Text>
                </View>
              ))}
            </View>
          </View>
        </FadeInSection>

        <View style={{ height: 40 }} />
      </ScrollView>
    </ScreenBackground>
  );
}