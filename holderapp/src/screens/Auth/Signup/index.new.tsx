/**
 * Signup Screen — Updated for Mobile Holder Authentication
 *
 * 2-step registration flow (NO email/password):
 *
 * Step 1: Enter National ID → Request OTP
 * Step 2: Enter OTP → Register (generates device keys automatically)
 *
 * After registration, user is redirected to PIN setup screen.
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

import { appTheme, normalize } from '@/holderapp/src/constants/design';
import { Button, ProgressIndicator } from '../../../components/common';
import { AuthLayout } from '../components/AuthLayout';
import { authStyles as styles } from '../components/AuthStyles';
import { useSignup } from './useSignup.new';

export default function SignupScreen() {
  const router = useRouter();
  const {
    step,
    // Step 1 — National ID
    nationalId,
    setNationalId,
    handleRequestOTP,
    maskedPhone,
    // Step 2 — OTP
    otp,
    setOtp,
    handleRegister,
    // Shared
    isLoading,
    errors,
    setErrors,
    goBackToNationalId,
  } = useSignup();

  const nationalIdRef = useRef<TextInput>(null);
  const otpRef = useRef<TextInput>(null);
  const [focused, setFocused] = useState<Record<string, boolean>>({});

  const setFieldFocus = (field: string, value: boolean) =>
    setFocused((prev) => ({ ...prev, [field]: value }));

  const footer = (
    <>
      <Text style={styles.footerText}>Already registered?</Text>
      <TouchableOpacity 
        onPress={() => router.push('/(tabs)')} 
        disabled={isLoading}
      >
        <Text style={styles.footerLink}>Open Your Wallet</Text>
      </TouchableOpacity>
    </>
  );

  // ── Step indicators ────────────────────────────────────────────────────────

  const stepTitles: Record<string, string> = {
    national_id: 'Register Your Wallet',
    otp: 'Verify Your Identity',
  };

  const stepSubtitles: Record<string, string> = {
    national_id: 'Enter your National ID to get started',
    otp: maskedPhone
      ? `Enter the code sent to ${maskedPhone}`
      : 'Enter the verification code from your phone',
  };

  // ── Step 1 — National ID ──────────────────────────────────────────────────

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
            placeholder="Enter 12-digit National ID"
            placeholderTextColor="rgba(255,255,255,0.3)"
            keyboardType="numeric"
            maxLength={12}
            autoFocus
            value={nationalId}
            onChangeText={(v) => {
              setNationalId(v);
              setErrors((prev) => ({ ...prev, nationalId: undefined }));
            }}
            onFocus={() => setFieldFocus('nationalId', true)}
            onBlur={() => setFieldFocus('nationalId', false)}
            editable={!isLoading}
          />
        </Pressable>
        {errors.nationalId && <Text style={styles.errorText}>{errors.nationalId}</Text>}
        
        <Text style={{ 
          color: 'rgba(255,255,255,0.5)', 
          fontSize: 12, 
          marginTop: 8 
        }}>
          We'll send a verification code to your registered phone number
        </Text>
      </View>

      <Button
        title="Request Verification Code"
        onPress={handleRequestOTP}
        loading={isLoading}
        variant="primary"
        fullWidth
        size="lg"
        style={{ marginTop: 8 }}
      />
    </View>
  );

  // ── Step 2 — OTP ──────────────────────────────────────────────────────────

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
            style={[styles.input, { 
              fontSize: 20, 
              letterSpacing: 8, 
              textAlign: 'center' 
            }]}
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
          <Text style={{ 
            color: 'rgba(255,255,255,0.5)', 
            fontSize: 12, 
            marginTop: 8 
          }}>
            Code sent to {maskedPhone}
          </Text>
        )}
      </View>

      <Button
        title="Complete Registration"
        onPress={handleRegister}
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
        <Text style={[styles.footerLink, { fontSize: 13 }]}>
          ← Change National ID
        </Text>
      </TouchableOpacity>
    </View>
  );

  // ── Render ────────────────────────────────────────────────────────────────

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
    </AuthLayout>
  );
}
