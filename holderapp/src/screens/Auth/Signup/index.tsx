/**
 * Signup Screen — Mobile Holder Authentication (3 steps)
 * Step 1: Enter National ID → Request OTP
 * Step 2: Enter OTP → Register
 * Step 3: Account Recovery (if National ID exists)
 */
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
    Pressable,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import * as Haptics from 'expo-haptics';

import { appTheme, normalize } from '@/src/constants/design';
import { Button, ProgressIndicator } from '../../../components/common';
import { AuthLayout } from '../components/AuthLayout';
import { authStyles as styles } from '../components/AuthStyles';
import { useSignup } from './useSignup';

export default function SignupScreen() {
  const router = useRouter();
  const {
    step,
    nationalId,
    setNationalId,
    handleRequestOTP,
    maskedPhone,
    otp,
    setOtp,
    handleRegister,
    handlePhoneVerification,
    isLoading,
    errors,
    goBackToNationalId,
    goBackToOtp,
    handleNationalIdChange,
    resendTimer,
    canResend,
    handleResendOTP,
  } = useSignup();

  // Refs for all input fields
  const nationalIdRef = useRef<TextInput>(null);
  const otpRef = useRef<TextInput>(null);
  const phoneRef = useRef<TextInput>(null);
  const recoveryOtpRef = useRef<TextInput>(null);
  
  // State for focused fields
  const [focused, setFocused] = useState<Record<string, boolean>>({});
  
  // State for recovery screen (phone + OTP)
  const [phoneNumber, setPhoneNumber] = useState('');
  const [recoveryOtp, setRecoveryOtp] = useState('');
  const [validationError, setValidationError] = useState<string>('');

  const setFieldFocus = (field: string, value: boolean) =>
    setFocused((prev) => ({ ...prev, [field]: value }));

  const footer = (
    <>
      <Text style={styles.footerText}>Already registered?</Text>
      <TouchableOpacity onPress={() => router.push('/(tabs)')} disabled={isLoading}>
        <Text style={styles.footerLink}>Open Your Wallet</Text>
      </TouchableOpacity>
    </>
  );

  const stepTitles: Record<string, string> = {
    national_id: 'Register Your Wallet',
    otp: 'Verify Your Identity',
    phone_verification: 'Recover Your Account',
  };

  const stepSubtitles: Record<string, string> = {
    national_id: 'Enter your National ID to get started',
    otp: maskedPhone
      ? `Enter the code sent to ${maskedPhone}`
      : 'Enter the verification code from your phone',
    phone_verification: 'This National ID is already registered. Verify your phone number to recover your account.',
  };

  // Step 1 — National ID
  const renderNationalIdStep = () => (
    <View style={styles.form}>
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>National ID Number</Text>
        <Pressable
          onPress={() => nationalIdRef.current?.focus()}
          style={[
            styles.inputRow,
            focused.nationalId && styles.inputFocused,
            errors.nationalId ? styles.inputError : null,
          ]}
        >
          <Ionicons
            name="id-card"
            size={20}
            color={focused.nationalId ? appTheme.colors.accent : 'rgba(255,255,255,0.4)'}
          />
          <TextInput
            ref={nationalIdRef}
            style={styles.input}
            placeholder="000-000-000-000"
            placeholderTextColor="rgba(255,255,255,0.3)"
            keyboardType="numeric"
            maxLength={15}
            autoFocus
            value={nationalId}
            onChangeText={handleNationalIdChange}
            onFocus={() => setFieldFocus('nationalId', true)}
            onBlur={() => setFieldFocus('nationalId', false)}
            editable={!isLoading}
          />
        </Pressable>
        {errors.nationalId && <Text style={styles.errorText}>{errors.nationalId}</Text>}
        
        <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 8 }}>
          We'll send a verification code to your registered phone number
        </Text>
      </View>

      <Button
        title="Request Verification Code"
        onPress={() => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          handleRequestOTP();
        }}
        loading={isLoading}
        variant="primary"
        fullWidth
        size="lg"
        style={{ marginTop: 8 }}
      />
    </View>
  );

  // Step 2 — OTP
  const renderOtpStep = () => (
    <View style={styles.form}>
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>Verification Code</Text>
        <Pressable
          onPress={() => otpRef.current?.focus()}
          style={[
            styles.inputRow,
            focused.otp && styles.inputFocused,
            errors.otp ? styles.inputError : null,
          ]}
        >
          <Ionicons
            name="keypad"
            size={20}
            color={focused.otp ? appTheme.colors.accent : 'rgba(255,255,255,0.4)'}
          />
          <TextInput
            ref={otpRef}
            style={[styles.input, { fontSize: 20, letterSpacing: 8, textAlign: 'center' }]}
            placeholder="000000"
            placeholderTextColor="rgba(255,255,255,0.3)"
            keyboardType="number-pad"
            maxLength={6}
            autoFocus
            value={otp}
            onChangeText={(v) => {
              setOtp(v);
              setErrors((prev) => ({ ...prev, otp: undefined }));
            }}
            onFocus={() => setFieldFocus('otp', true)}
            onBlur={() => setFieldFocus('otp', false)}
            editable={!isLoading}
          />
        </Pressable>
        {errors.otp && <Text style={styles.errorText}>{errors.otp}</Text>}
        
        {maskedPhone && (
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
            <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12 }}>
              Code sent to {maskedPhone}
            </Text>
            {resendTimer > 0 ? (
              <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12 }}>
                Resend in {resendTimer}s
              </Text>
            ) : (
              <TouchableOpacity onPress={handleResendOTP}>
                <Text style={{ color: appTheme.colors.accent, fontSize: 12, fontWeight: 'bold' }}>
                  Resend Code
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>

      <Button
        title="Complete Registration"
        onPress={() => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          handleRegister();
        }}
        loading={isLoading}
        variant="primary"
        fullWidth
        size="lg"
        style={{ marginTop: 8 }}
      />

      <TouchableOpacity
        onPress={goBackToNationalId}
        disabled={isLoading}
        style={{ alignItems: 'center', marginTop: 16 }}
      >
        <Text style={[styles.footerLink, { fontSize: 13 }]}>← Change National ID</Text>
      </TouchableOpacity>
    </View>
  );

  // Step 3 — Phone Verification (Account Recovery)
  const renderPhoneVerificationStep = () => {
    const validatePhoneNumber = (phone: string): boolean => {
      const cleanPhone = phone.replace(/[\s\-()]/g, '');
      const phoneRegex = /^\+251\d{9}$/;
      return phoneRegex.test(cleanPhone);
    };

    const handleRecoverySubmit = () => {
      const trimmedPhone = phoneNumber.trim();
      const trimmedOtp = recoveryOtp.trim();

      // Validate phone number
      if (!trimmedPhone) {
        setValidationError('Phone number is required');
        return;
      }

      if (!validatePhoneNumber(trimmedPhone)) {
        setValidationError('Please enter a valid phone number (e.g. +251999001122)');
        return;
      }

      // Validate OTP
      if (!trimmedOtp || trimmedOtp.length !== 6) {
        setValidationError('OTP must be exactly 6 digits');
        return;
      }

      if (!/^\d+$/.test(trimmedOtp)) {
        setValidationError('OTP must contain only numbers');
        return;
      }

      setValidationError('');
      const cleanPhone = trimmedPhone.replace(/[\s\-()]/g, '');
      handlePhoneVerification(cleanPhone, trimmedOtp);
    };

    return (
      <View style={styles.form}>
        <View style={styles.fieldGroup}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
            <Ionicons
              name="shield-checkmark"
              size={32}
              color={appTheme.colors.accent}
              style={{ marginRight: 12 }}
            />
            <Text style={{ color: appTheme.colors.accent, fontSize: 14, fontWeight: '600' }}>
              Account Recovery
            </Text>
          </View>

          <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13, marginBottom: 16 }}>
            Account found! Enter your phone number and the OTP sent to verify your account.
          </Text>

          {/* Phone Number Field */}
          <Text style={styles.fieldLabel}>Registered Phone Number</Text>
          <Pressable
            onPress={() => phoneRef.current?.focus()}
            style={[
              styles.inputRow,
              focused.phone && styles.inputFocused,
              errors.phoneNumber ? styles.inputError : null,
            ]}
          >
            <Ionicons
              name="call"
              size={20}
              color={focused.phone ? appTheme.colors.accent : 'rgba(255,255,255,0.4)'}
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
              onFocus={() => setFieldFocus('phone', true)}
              onBlur={() => setFieldFocus('phone', false)}
              editable={!isLoading}
            />
          </Pressable>
          {errors.phoneNumber && <Text style={styles.errorText}>{errors.phoneNumber}</Text>}
          
          <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 8, marginBottom: 16 }}>
            Format: +251999001122 (Ethiopia phone number)
          </Text>

          {/* OTP Field */}
          <Text style={styles.fieldLabel}>Verification Code</Text>
          <Pressable
            onPress={() => recoveryOtpRef.current?.focus()}
            style={[
              styles.inputRow,
              focused.recoveryOtp && styles.inputFocused,
              errors.otp ? styles.inputError : null,
            ]}
          >
            <Ionicons
              name="keypad"
              size={20}
              color={focused.recoveryOtp ? appTheme.colors.accent : 'rgba(255,255,255,0.4)'}
            />
            <TextInput
              ref={recoveryOtpRef}
              style={[styles.input, { fontSize: 20, letterSpacing: 8, textAlign: 'center' }]}
              placeholder="000000"
              placeholderTextColor="rgba(255,255,255,0.3)"
              keyboardType="number-pad"
              maxLength={6}
              value={recoveryOtp}
              onChangeText={(v) => {
                setRecoveryOtp(v);
                setValidationError('');
              }}
              onFocus={() => setFieldFocus('recoveryOtp', true)}
              onBlur={() => setFieldFocus('recoveryOtp', false)}
              editable={!isLoading}
            />
          </Pressable>
          {errors.otp && <Text style={styles.errorText}>{errors.otp}</Text>}
          
          {validationError && <Text style={styles.errorText}>{validationError}</Text>}
          
          <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 8 }}>
            OTP sent to {maskedPhone}
          </Text>
        </View>

        <Button
          title="Recover Account"
          onPress={handleRecoverySubmit}
          loading={isLoading}
          variant="primary"
          fullWidth
          size="lg"
          style={{ marginTop: 8 }}
          disabled={!phoneNumber.trim() || !recoveryOtp.trim() || isLoading}
        />

        <TouchableOpacity
          onPress={goBackToOtp}
          disabled={isLoading}
          style={{ alignItems: 'center', marginTop: 16 }}
        >
          <Text style={[styles.footerLink, { fontSize: 13 }]}>← Use Different National ID</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <AuthLayout
      title={stepTitles[step]}
      subtitle={stepSubtitles[step]}
      footer={footer}
    >
      <ProgressIndicator 
        steps={['National ID', 'Verify OTP']} 
        currentStep={step === 'national_id' ? 1 : 2} 
        theme="dark"
        style={{ marginBottom: normalize(40) }}
      />

      {step === 'national_id' && renderNationalIdStep()}
      {step === 'otp' && renderOtpStep()}
      {step === 'phone_verification' && renderPhoneVerificationStep()}
    </AuthLayout>
  );
}
