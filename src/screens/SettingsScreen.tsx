import React, { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, Switch, Text, Platform, Modal, TextInput, TouchableOpacity, View as RNView, Clipboard, Image } from 'react-native';
import { useRouter } from 'expo-router';

import { Button } from '../components/common';
import { View } from 'react-native';
import { appTheme } from '../constants/design';
import FadeInSection from '../components/common/FadeInSection';
import { useAuth } from '../contexts/AuthContext';
import { biometricService } from '../services/biometricService';
import { Ionicons } from '@expo/vector-icons';

export default function SettingsScreen() {
  const { logout, authState } = useAuth();
  const router = useRouter();
  const [notifications, setNotifications] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [biometricType, setBiometricType] = useState('Biometric');
  const [isTogglingBiometric, setIsTogglingBiometric] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    checkBiometricStatus();
  }, []);

  const checkBiometricStatus = async () => {
    try {
      const available = await biometricService.isBiometricAvailable();
      setBiometricAvailable(available);

      if (available) {
        const type = await biometricService.getBiometricTypeName();
        setBiometricType(type);

        const enabled = await biometricService.isBiometricEnabled();
        setBiometricEnabled(enabled);
      }
    } catch (error) {
      console.error('Error checking biometric status:', error);
    }
  };

  const handleBiometricToggle = async (value: boolean) => {
    setIsTogglingBiometric(true);
    try {
      if (value) {
        // Enable biometric - show password modal
        if (!authState.user?.email) {
          alert('User email not found');
          setIsTogglingBiometric(false);
          return;
        }

        // Show password modal
        setPasswordInput('');
        setShowPasswordModal(true);
        setIsTogglingBiometric(false);
      } else {
        // Disable biometric
        console.log('Disabling biometric');
        await biometricService.disableBiometric();
        setBiometricEnabled(false);
        alert(`${biometricType} login disabled`);
        setIsTogglingBiometric(false);
      }
    } catch (error) {
      console.error('Error toggling biometric:', error);
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      alert(`Error updating ${biometricType} settings:\n${errorMsg}`);
      setIsTogglingBiometric(false);
    }
  };

  const handlePasswordSubmit = async () => {
    if (!passwordInput.trim()) {
      alert('Please enter your password');
      return;
    }

    setIsTogglingBiometric(true);
    try {
      if (!authState.user?.email) {
        alert('User email not found');
        setShowPasswordModal(false);
        setIsTogglingBiometric(false);
        return;
      }

      console.log('Enabling biometric for:', authState.user.email);
      const success = await biometricService.enableBiometric(authState.user.email, passwordInput);
      
      setShowPasswordModal(false);
      setPasswordInput('');
      
      if (success) {
        setBiometricEnabled(true);
        alert(`${biometricType} login enabled successfully!\n\nYou can now login using your ${biometricType.toLowerCase()}.`);
      } else {
        alert(`Failed to enable ${biometricType} login.\n\nPlease try again or use email and password.`);
      }
    } catch (error) {
      console.error('Error enabling biometric:', error);
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      alert(`Error: ${errorMsg}`);
    } finally {
      setIsTogglingBiometric(false);
    }
  };

  const handlePasswordCancel = () => {
    setShowPasswordModal(false);
    setPasswordInput('');
    setShowPassword(false);
  };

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

  const copyToClipboard = (text: string) => {
    Clipboard.setString(text);
    alert('Copied to clipboard');
  };

  return (
    <View style={{ flex: 1, backgroundColor: appTheme.colors.background }}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <FadeInSection>
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.subtitle}>Manage your wallet and account</Text>
        </FadeInSection>

        {/* Security Section */}
        <FadeInSection delay={20}>
          <Text style={styles.sectionTitle}>Security</Text>
          
          <View style={styles.settingItem}>
            <Text style={styles.label}>Backup Wallet</Text>
            <TouchableOpacity onPress={() => console.log('Backup pressed')}>
              <Ionicons name="chevron-forward" size={24} color={appTheme.colors.primary} />
            </TouchableOpacity>
          </View>

          {biometricAvailable && (
            <View style={styles.settingItem}>
              <Text style={styles.label}>{biometricType} Login</Text>
              <Switch
                value={biometricEnabled}
                onValueChange={handleBiometricToggle}
                disabled={isTogglingBiometric}
                trackColor={{ false: '#CBD7E6', true: '#7FC0E5' }}
                thumbColor={biometricEnabled ? appTheme.colors.primary : '#EEF2F7'}
              />
            </View>
          )}

          {!biometricAvailable && (
            <View style={[styles.settingItem, styles.disabledItem]}>
              <View>
                <Text style={[styles.label, styles.disabledLabel]}>
                  Biometric Not Available
                </Text>
                <Text style={styles.disabledText}>
                  Your device doesn't support biometric authentication
                </Text>
              </View>
            </View>
          )}
        </FadeInSection>

        {/* Notifications Section */}
        <FadeInSection delay={40}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          
          <View style={styles.settingItem}>
            <Text style={styles.label}>Push Notifications</Text>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{ false: '#CBD7E6', true: '#7FC0E5' }}
              thumbColor={notifications ? appTheme.colors.primary : '#EEF2F7'}
            />
          </View>
        </FadeInSection>

        {/* App Info Section */}
        <FadeInSection delay={60}>
          <Text style={styles.sectionTitle}>App Info</Text>
          
          <View style={styles.settingItem}>
            <Text style={styles.label}>Version</Text>
            <Text style={styles.value}>1.0.0</Text>
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.label}>Help & Support</Text>
            <TouchableOpacity onPress={() => console.log('Help pressed')}>
              <Ionicons name="chevron-forward" size={24} color={appTheme.colors.primary} />
            </TouchableOpacity>
          </View>
        </FadeInSection>

        {/* Account Section - At Bottom */}
        <FadeInSection delay={80}>
          <Text style={styles.sectionTitle}>Account</Text>
          
          <View style={styles.accountCard}>
            <View style={styles.accountHeader}>
              <View style={styles.accountIconContainer}>
                {authState.user?.profilePicture ? (
                  <Image 
                    source={{ uri: authState.user.profilePicture }} 
                    style={styles.profileImage}
                  />
                ) : (
                  <Ionicons name="person-circle" size={48} color={appTheme.colors.primary} />
                )}
              </View>
              <View style={styles.accountInfo}>
                <Text style={styles.accountName}>{authState.user?.fullName || 'User'}</Text>
                <Text style={styles.accountEmail}>{authState.user?.email || 'No email'}</Text>
              </View>
            </View>

            {/* DID Section */}
            <View style={styles.didContainer}>
              <Text style={styles.didLabel}>Wallet DID</Text>
              <View style={styles.didRow}>
                <Text style={styles.didValue} numberOfLines={1}>
                  {authState.user?.walletDid || 'did:example:holder-001'}
                </Text>
                <TouchableOpacity 
                  onPress={() => copyToClipboard(authState.user?.walletDid || 'did:example:holder-001')}
                  style={styles.copyButton}
                >
                  <Ionicons name="copy" size={18} color={appTheme.colors.primary} />
                </TouchableOpacity>
              </View>
            </View>

            <Button 
              title={isLoggingOut ? "Logging out..." : "Logout"}
              variant="danger" 
              onPress={handleLogout}
              disabled={isLoggingOut}
              fullWidth
            />
          </View>
        </FadeInSection>
      </ScrollView>

      {/* Password Modal for Biometric Setup */}
      <Modal visible={showPasswordModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Enable {biometricType} Login</Text>
              <TouchableOpacity onPress={handlePasswordCancel}>
                <Ionicons name="close" size={28} color={appTheme.colors.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <Text style={styles.modalDescription}>
                Enter your password to enable {biometricType.toLowerCase()} login for quick access to your wallet.
              </Text>

              <View style={styles.passwordInputWrapper}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Enter your password"
                  placeholderTextColor={appTheme.colors.textSubtle}
                  secureTextEntry={!showPassword}
                  value={passwordInput}
                  onChangeText={setPasswordInput}
                  editable={!isTogglingBiometric}
                />
                <TouchableOpacity 
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeIcon}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons 
                    name={showPassword ? "eye-outline" : "eye-off-outline"} 
                    size={20} 
                    color={appTheme.colors.textSubtle}
                  />
                </TouchableOpacity>
              </View>

              <Text style={styles.securityNote}>
                🔒 Your password is stored securely and only used for biometric authentication.
              </Text>
            </View>

            <View style={styles.modalFooter}>
              <Button
                title="Cancel"
                variant="secondary"
                style={styles.footerButton}
                onPress={handlePasswordCancel}
                disabled={isTogglingBiometric}
              />
              <Button
                title={isTogglingBiometric ? "Setting up..." : "Enable"}
                style={styles.footerButton}
                onPress={handlePasswordSubmit}
                disabled={isTogglingBiometric || !passwordInput.trim()}
              />
            </View>
          </View>
        </View>
      </Modal>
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
  accountCard: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    padding: appTheme.spacing.lg,
    gap: appTheme.spacing.lg,
    ...appTheme.shadow.soft,
  },
  accountHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: appTheme.spacing.lg,
  },
  accountIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: appTheme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: 28,
  },
  accountInfo: {
    flex: 1,
    gap: 4,
  },
  accountName: {
    fontSize: appTheme.typography.size.bodyLg,
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyHeading,
  },
  accountEmail: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.textMuted,
    fontFamily: appTheme.typography.familyBody,
  },
  didContainer: {
    backgroundColor: appTheme.colors.background,
    borderRadius: appTheme.radius.md,
    padding: appTheme.spacing.md,
    gap: 6,
  },
  didLabel: {
    fontSize: appTheme.typography.size.caption,
    fontWeight: appTheme.typography.weight.semibold,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  didRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: appTheme.spacing.sm,
  },
  didValue: {
    flex: 1,
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyBody,
  },
  copyButton: {
    padding: 8,
    borderRadius: appTheme.radius.md,
    backgroundColor: appTheme.colors.primarySoft,
  },
  sectionTitle: {
    fontSize: appTheme.typography.size.bodyLg,
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyHeading,
    marginTop: appTheme.spacing.md,
    marginBottom: appTheme.spacing.sm,
  },
  settingItem: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    paddingHorizontal: appTheme.spacing.lg,
    paddingVertical: appTheme.spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: appTheme.spacing.sm,
    ...appTheme.shadow.soft,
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
  value: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.textMuted,
    fontFamily: appTheme.typography.familyBody,
  },
  disabledItem: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 6,
  },
  disabledLabel: {
    color: appTheme.colors.textMuted,
  },
  disabledText: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
  },
  actions: {
    marginTop: 6,
    gap: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: appTheme.colors.background,
    borderTopLeftRadius: appTheme.radius.xl,
    borderTopRightRadius: appTheme.radius.xl,
    padding: appTheme.spacing.xl,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: appTheme.spacing.lg,
  },
  modalTitle: {
    fontSize: appTheme.typography.size.title,
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyHeading,
  },
  modalBody: {
    marginBottom: appTheme.spacing.xl,
    gap: appTheme.spacing.lg,
  },
  modalDescription: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.textMuted,
    fontFamily: appTheme.typography.familyBody,
    lineHeight: 22,
  },
  passwordInputWrapper: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    paddingHorizontal: appTheme.spacing.lg,
    minHeight: 56,
    justifyContent: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    ...appTheme.shadow.soft,
  },
  passwordInput: {
    flex: 1,
    fontSize: appTheme.typography.size.bodyLg,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyBody,
    paddingVertical: appTheme.spacing.md,
  },
  eyeIcon: {
    padding: 8,
    marginLeft: 8,
  },
  securityNote: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
    fontStyle: 'italic',
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 10,
  },
  footerButton: {
    flex: 1,
  },
});
