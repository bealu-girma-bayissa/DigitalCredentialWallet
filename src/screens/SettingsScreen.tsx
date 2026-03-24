import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Clipboard, Image, Modal, Platform, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';
import { Button } from '../components/common';
import FadeInSection from '../components/common/FadeInSection';
import { appTheme } from '../constants/design';
import { useAuth } from '../contexts/AuthContext';
import { authService } from '../services/authService';
import { biometricService } from '../services/biometricService';

export default function SettingsScreen() {
  const { logout, authState, updateProfile } = useAuth();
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
  
  // Change Password Modal
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  useEffect(() => {
    checkBiometricStatus();
  }, []);

  const checkBiometricStatus = async () => {
    if (Platform.OS === 'web') {
      return;
    }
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

  const handleUpdateProfileImage = async () => {
    try {
      if (Platform.OS === 'web') {
        // Use native file input for web
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        
        input.onchange = async (e: any) => {
          const file = e.target.files?.[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = async (event) => {
              const imageUri = event.target?.result as string;
              
              if (authState.user) {
                const updatedUser = {
                  ...authState.user,
                  profilePicture: imageUri,
                };
                
                await updateProfile(updatedUser);
                alert('Profile picture updated successfully!');
              }
            };
            reader.readAsDataURL(file);
          }
        };
        
        input.click();
      } else {
        // Use expo-image-picker for mobile
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        
        if (status !== 'granted') {
          alert('Sorry, we need camera roll permissions to update your profile picture.');
          return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.5,
        });

        if (!result.canceled && result.assets[0]) {
          const imageUri = result.assets[0].uri;
          
          if (authState.user) {
            const updatedUser = {
              ...authState.user,
              profilePicture: imageUri,
            };
            
            await updateProfile(updatedUser);
            alert('Profile picture updated successfully!');
          }
        }
      }
    } catch (error) {
      console.error('Error updating profile image:', error);
      alert('Failed to update profile picture. Please try again.');
    }
  };

  const handleChangePassword = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setShowChangePasswordModal(true);
  };

  const handleChangePasswordSubmit = async () => {
    // Validation
    if (!currentPassword.trim()) {
      alert('Please enter your current password');
      return;
    }
    
    if (!newPassword.trim()) {
      alert('Please enter a new password');
      return;
    }
    
    if (newPassword.length < 8) {
      alert('New password must be at least 8 characters long');
      return;
    }
    
    if (newPassword !== confirmPassword) {
      alert('New passwords do not match');
      return;
    }
    
    if (currentPassword === newPassword) {
      alert('New password must be different from current password');
      return;
    }

    setIsChangingPassword(true);
    try {
      // Call backend API to change password
      await authService.changePassword(currentPassword, newPassword);
      
      setShowChangePasswordModal(false);
      alert('Password changed successfully!\n\nPlease login again with your new password.');
      
      // Logout user after password change
      await logout();
    } catch (error) {
      console.error('Error changing password:', error);
      const errorMsg = error instanceof Error ? error.message : 'Failed to change password';
      alert(errorMsg);
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleChangePasswordCancel = () => {
    setShowChangePasswordModal(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <View style={{ flex: 1, backgroundColor: appTheme.colors.background }}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Profile Header */}
        <FadeInSection>
          <View style={styles.profileHeader}>
            <TouchableOpacity 
              style={styles.avatarContainer} 
              onPress={handleUpdateProfileImage}
              activeOpacity={0.8}
            >
              {authState.user?.profilePicture ? (
                <Image source={{ uri: authState.user.profilePicture }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarInitial}>{authState.user?.fullName?.charAt(0).toUpperCase()}</Text>
                </View>
              )}
              <View style={styles.cameraBtn}>
                <Ionicons name="camera" size={16} color="#fff" />
              </View>
            </TouchableOpacity>
            
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{authState.user?.fullName}</Text>
              <Text style={styles.profileEmail}>{authState.user?.email}</Text>
              <View style={styles.didBadge}>
                <Ionicons name="finger-print" size={12} color={appTheme.colors.primary} />
                <Text style={styles.didText} numberOfLines={1}>{authState.user?.walletDid || 'DID Not Generated'}</Text>
              </View>
            </View>
          </View>
        </FadeInSection>

        {/* Security Section */}
        <FadeInSection delay={80}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Security & Access</Text>
            <View style={styles.settingsCard}>
              {Platform.OS !== 'web' && (
                <>
                  <View style={styles.settingItem}>
                    <View style={[styles.settingIcon, { backgroundColor: appTheme.colors.primarySoft }]}>
                      <Ionicons name="finger-print" size={20} color={appTheme.colors.primary} />
                    </View>
                    <View style={styles.settingText}>
                      <Text style={styles.settingLabel}>Biometric Login</Text>
                      <Text style={styles.settingSub}>Unlock with face or fingerprint</Text>
                    </View>
                    <Switch
                      value={biometricEnabled}
                      onValueChange={handleBiometricToggle}
                      trackColor={{ false: '#D1D5DB', true: appTheme.colors.primary }}
                      thumbColor={Platform.OS === 'ios' ? '#fff' : biometricEnabled ? '#fff' : '#F3F4F6'}
                    />
                  </View>
                  
                  <View style={styles.divider} />
                </>
              )}

              <TouchableOpacity style={styles.settingItem} onPress={handleChangePassword}>
                <View style={[styles.settingIcon, { backgroundColor: appTheme.colors.successSoft }]}>
                  <Ionicons name="key-outline" size={20} color={appTheme.colors.success} />
                </View>
                <View style={styles.settingText}>
                  <Text style={styles.settingLabel}>Change Password</Text>
                  <Text style={styles.settingSub}>Update your account password</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={appTheme.colors.textSubtle} />
              </TouchableOpacity>
            </View>
          </View>
        </FadeInSection>

        {/* Preferences Section */}
        <FadeInSection delay={120}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Preferences</Text>
            <View style={styles.settingsCard}>
              <View style={styles.settingItem}>
                <View style={[styles.settingIcon, { backgroundColor: appTheme.colors.warningSoft }]}>
                  <Ionicons name="notifications" size={20} color={appTheme.colors.warning} />
                </View>
                <View style={styles.settingText}>
                  <Text style={styles.settingLabel}>Notifications</Text>
                  <Text style={styles.settingSub}>Credential updates and alerts</Text>
                </View>
                <Switch
                  value={notifications}
                  onValueChange={setNotifications}
                  trackColor={{ false: '#D1D5DB', true: appTheme.colors.primary }}
                  thumbColor={Platform.OS === 'ios' ? '#fff' : notifications ? '#fff' : '#F3F4F6'}
                />
              </View>

              <View style={styles.divider} />

              <TouchableOpacity style={styles.settingItem}>
                <View style={[styles.settingIcon, { backgroundColor: appTheme.colors.primarySoft }]}>
                  <Ionicons name="globe" size={20} color={appTheme.colors.primary} />
                </View>
                <View style={styles.settingText}>
                  <Text style={styles.settingLabel}>Language</Text>
                  <Text style={styles.settingSub}>English (US)</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={appTheme.colors.textSubtle} />
              </TouchableOpacity>
            </View>
          </View>
        </FadeInSection>

        {/* Danger Zone */}
        <FadeInSection delay={160}>
          <View style={styles.section}>
            <View style={styles.settingsCard}>
              <TouchableOpacity style={styles.settingItem} onPress={handleLogout} disabled={isLoggingOut}>
                <View style={[styles.settingIcon, { backgroundColor: appTheme.colors.dangerSoft }]}>
                  <Ionicons name="log-out" size={20} color={appTheme.colors.danger} />
                </View>
                <View style={styles.settingText}>
                  <Text style={[styles.settingLabel, { color: appTheme.colors.danger }]}>Sign Out</Text>
                  <Text style={styles.settingSub}>Securely exit your wallet</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={appTheme.colors.danger} />
              </TouchableOpacity>
            </View>
          </View>
        </FadeInSection>

        <View style={styles.footer}>
          <Text style={styles.versionText}>v1.0.0 • National Credentials Platform</Text>
          <Text style={styles.legalText}>Terms of Service • Privacy Policy</Text>
        </View>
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

      {/* Change Password Modal */}
      <Modal visible={showChangePasswordModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Change Password</Text>
              <TouchableOpacity onPress={handleChangePasswordCancel}>
                <Ionicons name="close" size={28} color={appTheme.colors.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <Text style={styles.modalDescription}>
                Enter your current password and choose a new password.
              </Text>

              {/* Current Password */}
              <View style={styles.passwordInputWrapper}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Current password"
                  placeholderTextColor={appTheme.colors.textSubtle}
                  secureTextEntry={!showCurrentPassword}
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  editable={!isChangingPassword}
                />
                <TouchableOpacity 
                  onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                  style={styles.eyeIcon}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons 
                    name={showCurrentPassword ? "eye-outline" : "eye-off-outline"} 
                    size={20} 
                    color={appTheme.colors.textSubtle}
                  />
                </TouchableOpacity>
              </View>

              {/* New Password */}
              <View style={styles.passwordInputWrapper}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="New password (min 8 characters)"
                  placeholderTextColor={appTheme.colors.textSubtle}
                  secureTextEntry={!showNewPassword}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  editable={!isChangingPassword}
                />
                <TouchableOpacity 
                  onPress={() => setShowNewPassword(!showNewPassword)}
                  style={styles.eyeIcon}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons 
                    name={showNewPassword ? "eye-outline" : "eye-off-outline"} 
                    size={20} 
                    color={appTheme.colors.textSubtle}
                  />
                </TouchableOpacity>
              </View>

              {/* Confirm Password */}
              <View style={styles.passwordInputWrapper}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Confirm new password"
                  placeholderTextColor={appTheme.colors.textSubtle}
                  secureTextEntry={!showConfirmPassword}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  editable={!isChangingPassword}
                />
                <TouchableOpacity 
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={styles.eyeIcon}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons 
                    name={showConfirmPassword ? "eye-outline" : "eye-off-outline"} 
                    size={20} 
                    color={appTheme.colors.textSubtle}
                  />
                </TouchableOpacity>
              </View>

              <Text style={styles.securityNote}>
                🔒 You will be logged out after changing your password.
              </Text>
            </View>

            <View style={styles.modalFooter}>
              <Button
                title="Cancel"
                variant="secondary"
                style={styles.footerButton}
                onPress={handleChangePasswordCancel}
                disabled={isChangingPassword}
              />
              <Button
                title={isChangingPassword ? "Changing..." : "Change Password"}
                style={styles.footerButton}
                onPress={handleChangePasswordSubmit}
                disabled={isChangingPassword}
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
    paddingHorizontal: appTheme.spacing.xl,
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    paddingBottom: 40,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 24,
    backgroundColor: appTheme.colors.surface,
    padding: 16,
    borderRadius: appTheme.radius.xl,
    ...appTheme.shadow.soft,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    flexDirection: 'row',
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: appTheme.colors.primarySoft,
  },
  avatarPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: appTheme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: appTheme.colors.primarySoft,
  },
  avatarInitial: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  cameraBtn: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: appTheme.colors.primary,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  profileInfo: {
    flex: 1,
    marginLeft: 16,
    gap: 2,
  },
  profileName: {
    fontSize: appTheme.typography.size.bodyLg,
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.text,
  },
  profileEmail: {
    fontSize: appTheme.typography.size.captionMd,
    color: appTheme.colors.textSubtle,
  },
  didBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: appTheme.colors.background,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: appTheme.radius.pill,
    marginTop: 6,
    gap: 4,
    alignSelf: 'flex-start',
  },
  didText: {
    fontSize: 9,
    color: appTheme.colors.textMuted,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: appTheme.typography.size.caption,
    fontWeight: 'bold',
    color: appTheme.colors.textSubtle,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
    marginLeft: 4,
  },
  settingsCard: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.lg,
    overflow: 'hidden',
    ...appTheme.shadow.soft,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 12,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingText: {
    flex: 1,
  },
  settingLabel: {
    fontSize: appTheme.typography.size.body,
    fontWeight: '600',
    color: appTheme.colors.text,
  },
  settingSub: {
    fontSize: 10,
    color: appTheme.colors.textSubtle,
    marginTop: 1,
  },
  divider: {
    height: 1,
    backgroundColor: appTheme.colors.border,
    marginLeft: 60,
  },
  footer: {
    alignItems: 'center',
    marginTop: 8,
    gap: 4,
  },
  versionText: {
    fontSize: 10,
    color: appTheme.colors.textSubtle,
    fontWeight: '500',
  },
  legalText: {
    fontSize: 10,
    color: appTheme.colors.primary,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1, 
    backgroundColor: 'rgba(13, 27, 42, 0.55)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: appTheme.colors.background,
    borderTopLeftRadius: appTheme.radius.xxl,
    borderTopRightRadius: appTheme.radius.xxl,
    padding: appTheme.spacing.xl,
    paddingBottom: 40,
    ...appTheme.shadow.strong,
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
    gap: appTheme.spacing.lg 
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
    borderWidth: 1.5,
    borderColor: appTheme.colors.border,
    paddingHorizontal: appTheme.spacing.lg,
    minHeight: 54,
    justifyContent: 'center', 
    flexDirection: 'row',
    alignItems: 'center',
    ...appTheme.shadow.xs,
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
    marginLeft: 8 
  },
  securityNote: {
    fontSize: appTheme.typography.size.caption, 
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
    fontStyle: 'italic',
  },
  modalFooter: { 
    flexDirection: 'row', 
    gap: 10 
  },
  footerButton: { 
    flex: 1 
  },
});
