import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, Platform } from 'react-native';
import { useRouter } from 'expo-router';

import { Button } from '../components/common';
import { View } from 'react-native';
import { appTheme } from '../constants/design';
import FadeInSection from '../components/common/FadeInSection';
import { useAuth } from '../contexts/AuthContext';

export default function SettingsScreen() {
  const { logout } = useAuth();
  const router = useRouter();
  const [notifications, setNotifications] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    console.log('handleLogout called!');
    
    // Simple confirmation
    const confirmed = Platform.OS === 'web' 
      ? window.confirm('Are you sure you want to logout?')
      : true; // On mobile, just proceed (or use Alert.alert if needed)
    
    if (!confirmed) {
      console.log('Logout cancelled');
      return;
    }

    console.log('Logout confirmed');
    setIsLoggingOut(true);
    try {
      console.log('Calling logout...');
      await logout();
      console.log('Logout successful, redirecting to login');
      // Navigation will be handled by _layout.tsx automatically
    } catch (error) {
      console.error('Logout error:', error);
      if (Platform.OS === 'web') {
        window.alert('Failed to logout. Please try again.');
      }
      setIsLoggingOut(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: appTheme.colors.background }}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <FadeInSection>
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.subtitle}>Secure your wallet and manage alerts.</Text>
        </FadeInSection>

        <FadeInSection delay={40} style={styles.item}>
          <Text style={styles.label}>Push Notifications</Text>
          <Switch
            value={notifications}
            onValueChange={setNotifications}
            trackColor={{ false: '#CBD7E6', true: '#7FC0E5' }}
            thumbColor={notifications ? appTheme.colors.primary : '#EEF2F7'}
          />
        </FadeInSection>

        <FadeInSection delay={80} style={styles.actions}>
          <Button title="Backup Wallet" onPress={() => console.log('Backup pressed')} />
          <Button 
            title={isLoggingOut ? "Logging out..." : "Logout"}
            variant="danger" 
            onPress={handleLogout}
            disabled={isLoggingOut}
          />
        </FadeInSection>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: appTheme.spacing.screenH,
    paddingTop: appTheme.spacing.screenTop,
    paddingBottom: 132,
    gap: 14,
  },
  title: {
    fontSize: appTheme.typography.size.hero,
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyHeading,
  },
  subtitle: {
    marginTop: 4,
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.textMuted,
    fontFamily: appTheme.typography.familyBody,
  },
  item: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...appTheme.shadow.soft,
  },
  label: {
    fontSize: appTheme.typography.size.bodyLg,
    color: appTheme.colors.text,
    fontWeight: appTheme.typography.weight.semibold,
    fontFamily: appTheme.typography.familyBody,
  },
  actions: {
    marginTop: 6,
    gap: 10,
  },
});
