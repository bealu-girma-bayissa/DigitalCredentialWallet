/**
 * ChangePinModal.tsx
 *
 * In the new auth flow, the wallet is secured by a password (not a local PIN),
 * so "Change PIN" now delegates to authService.changePassword which calls
 * POST /api/auth/change-password/ on the backend.
 *
 * Requires an internet connection (password is verified server-side).
 */
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Modal, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Button } from '../../../components/common';
import { authService } from '../../../services/auth';
import { styles } from '../styles';

interface ChangePinModalProps {
  visible: boolean;
  onClose: () => void;
}

export function ChangePinModal({ visible, onClose }: ChangePinModalProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const reset = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async (): Promise<void> => {
    if (!currentPassword.trim()) { alert('Enter current password'); return; }
    if (newPassword.length < 8) { alert('New password must be 8+ characters'); return; }
    if (newPassword !== confirmPassword) { alert('Passwords do not match'); return; }

    setIsLoading(true);
    try {
      await authService.changePassword(currentPassword.trim(), newPassword.trim());
      alert('Password updated successfully');
      handleClose();
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to change password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Change Password</Text>
            <TouchableOpacity onPress={handleClose}>
              <Ionicons name="close" size={28} />
            </TouchableOpacity>
          </View>

          <View style={styles.modalBody}>
            <View style={styles.passwordInputWrapper}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Current Password"
                secureTextEntry
                value={currentPassword}
                onChangeText={setCurrentPassword}
                editable={!isLoading}
              />
            </View>
            <View style={styles.passwordInputWrapper}>
              <TextInput
                style={styles.passwordInput}
                placeholder="New Password (min 8 chars)"
                secureTextEntry
                value={newPassword}
                onChangeText={setNewPassword}
                editable={!isLoading}
              />
            </View>
            <View style={styles.passwordInputWrapper}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Confirm New Password"
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                editable={!isLoading}
              />
            </View>
          </View>

          <View style={styles.modalFooter}>
            <Button
              title="Cancel"
              variant="secondary"
              style={{ flex: 1 }}
              onPress={handleClose}
              disabled={isLoading}
            />
            <Button
              title={isLoading ? 'Updating...' : 'Update'}
              style={{ flex: 1 }}
              onPress={handleSubmit}
              disabled={isLoading}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}
