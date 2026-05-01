/**
 * AccountRecoveryModal.tsx
 * 
 * Modal for account recovery when National ID already exists.
 * User enters their registered phone number to recover access.
 */
import { Ionicons } from '@expo/vector-icons';
import React, { useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { Button } from '@/holderapp/src/components/common';
import { appTheme } from '@/holderapp/src/constants/design';
import { authStyles as styles } from '@/holderapp/src/screens/Auth/components/AuthStyles';

interface AccountRecoveryModalProps {
  visible: boolean;
  isLoading: boolean;
  error?: string;
  onSubmit: (phoneNumber: string) => void;
  onCancel: () => void;
}

export function AccountRecoveryModal({
  visible,
  isLoading,
  error,
  onSubmit,
  onCancel,
}: AccountRecoveryModalProps) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [focused, setFocused] = useState(false);
  const [validationError, setValidationError] = useState<string>('');
  const phoneRef = useRef<TextInput>(null);

  const validatePhoneNumber = (phone: string): boolean => {
    // Accept formats: +251999001122, +251 999 001 122, +251-999-001-122
    // Must start with +251 (Ethiopia country code)
    const cleanPhone = phone.replace(/[\s\-()]/g, '');
    const phoneRegex = /^\+251\d{9}$/;
    return phoneRegex.test(cleanPhone);
  };

  const handleSubmit = () => {
    const trimmedPhone = phoneNumber.trim();

    if (!trimmedPhone) {
      setValidationError('Phone number is required');
      return;
    }

    if (!validatePhoneNumber(trimmedPhone)) {
      setValidationError('Please enter a valid phone number (e.g. +251999001122)');
      return;
    }

    // Valid phone - clear error and submit
    setValidationError('');
    const cleanPhone = trimmedPhone.replace(/[\s\-()]/g, '');
    onSubmit(cleanPhone);
  };

  const handleCancel = () => {
    setPhoneNumber('');
    setValidationError('');
    onCancel();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleCancel}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <Ionicons
              name="shield-checkmark"
              size={40}
              color={appTheme.colors.accent}
              style={{ marginBottom: 12 }}
            />
            <Text style={styles.modalTitle}>Account Found</Text>
            <Text style={styles.modalSubtitle}>
              This National ID is already registered. Please verify your phone number to recover your account.
            </Text>
          </View>

          {/* Phone Input */}
          <View style={styles.form}>
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Registered Phone Number</Text>
              <Pressable
                onPress={() => phoneRef.current?.focus()}
                style={[
                  styles.inputRow,
                  focused && styles.inputFocused,
                  (error || validationError) ? styles.inputError : null,
                ]}
              >
                <Ionicons
                  name="call"
                  size={20}
                  color={focused ? appTheme.colors.accent : 'rgba(255,255,255,0.4)'}
                />
                <TextInput
                  ref={phoneRef}
                  style={styles.input}
                  placeholder="+251911234567"
                  placeholderTextColor="rgba(255,255,255,0.3)"
                  keyboardType="phone-pad"
                  autoFocus
                  value={phoneNumber}
                  onChangeText={(text) => {
                    setPhoneNumber(text);
                    setValidationError('');
                  }}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  editable={!isLoading}
                />
              </Pressable>
              {error && <Text style={styles.errorText}>{error}</Text>}
              {validationError && <Text style={styles.errorText}>{validationError}</Text>}
              
              <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 8 }}>
                Format: +251999001122 (Ethiopia phone number)
              </Text>
            </View>

            {/* Buttons */}
            <View style={{ gap: 12, marginTop: 24 }}>
              <Button
                title="Recover Account"
                onPress={handleSubmit}
                loading={isLoading}
                variant="primary"
                fullWidth
                size="lg"
                disabled={!phoneNumber.trim() || isLoading}
              />
              
              <TouchableOpacity
                onPress={handleCancel}
                disabled={isLoading}
                style={{ alignItems: 'center', paddingVertical: 12 }}
              >
                <Text style={[styles.footerLink, { fontSize: 13 }]}>
                  ← Use Different National ID
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}
