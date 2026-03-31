/**
 * Signup Screen — 3-step registration flow
 *
 * Step 1 (fin):         Enter FIN → POST /api/nid/initiate/
 * Step 2 (otp):         Enter OTP → POST /api/nid/verify/
 * Step 3 (credentials): Enter email + password → POST /api/auth/register-holder/
 *
 * Requires an active internet connection for all three steps.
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

import { appTheme, normalize } from '@/src/constants/design';
import { Button, ProgressIndicator } from '../../../components/common';
import { AuthLayout } from '../components/AuthLayout';
import { authStyles as styles } from '../components/AuthStyles';
import { useSignup } from './useSignup';

export default function SignupScreen() {
  const router = useRouter();
  const {
    step,
    // Step 1 — FIN
    fin, setFin,
    handleInitiateNid,
    maskedPhone,
    // Step 2 — OTP
    otp, setOtp,
    handleVerifyOtp,
    // Step 3 — Credentials
    email, setEmail,
    password, setPassword,
    showPassword, setShowPassword,
    handleRegister,
    // Shared
    isLoading,
    errors, setErrors,
    goBackToFin,
    goBackToOtp,
  } = useSignup();

  const finRef = useRef<TextInput>(null);
  const otpRef = useRef<TextInput>(null);
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const [focused, setFocused] = useState<Record<string, boolean>>({});

  const setFieldFocus = (field: string, value: boolean) =>
    setFocused((prev) => ({ ...prev, [field]: value }));

  const footer = (
    <>
      <Text style={styles.footerText}>Already have an account?</Text>
      <TouchableOpacity onPress={() => router.push('/login')} disabled={isLoading}>
        <Text style={styles.footerLink}>Sign In</Text>
      </TouchableOpacity>
    </>
  );

  // ── Step indicators ────────────────────────────────────────────────────────

  const stepTitles: Record<string, string> = {
    fin: 'Verify National ID',
    otp: 'Enter OTP',
    credentials: 'Create Your Wallet',
  };

  const stepSubtitles: Record<string, string> = {
    fin: 'Enter your Federal Identification Number to begin',
    otp: maskedPhone
      ? `OTP sent to ${maskedPhone}`
      : 'Enter the OTP sent to your registered phone',
    credentials: 'Set your email and password for the wallet',
  };

  // ── Step 1 — FIN ──────────────────────────────────────────────────────────

  const renderFinStep = () => (
    <View style={styles.form}>
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>Federal Identification Number (FIN)</Text>
        <Pressable
          onPress={() => finRef.current?.focus()}
          style={[
            styles.inputRow,
            focused.fin && styles.inputFocused,
            errors.fin ? styles.inputError : null,
          ]}
        >
          <Ionicons
            name="id-card"
            size={20}
            color={focused.fin ? appTheme.colors.accent : 'rgba(255,255,255,0.4)'}
          />
          <TextInput
            ref={finRef}
            style={styles.input}
            placeholder="Enter your FIN"
            placeholderTextColor="rgba(255,255,255,0.3)"
            autoCapitalize="characters"
            autoCorrect={false}
            value={fin}
            onChangeText={(v) => {
              setFin(v);
              setErrors((prev) => ({ ...prev, fin: undefined }));
            }}
            onFocus={() => setFieldFocus('fin', true)}
            onBlur={() => setFieldFocus('fin', false)}
            editable={!isLoading}
          />
        </Pressable>
        {errors.fin && <Text style={styles.errorText}>{errors.fin}</Text>}
      </View>

      <Button
        title="Send OTP"
        onPress={handleInitiateNid}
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
        <Text style={styles.fieldLabel}>One-Time Password</Text>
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
            style={styles.input}
            placeholder="Enter OTP"
            placeholderTextColor="rgba(255,255,255,0.3)"
            keyboardType="number-pad"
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
      </View>

      <Button
        title="Verify OTP"
        onPress={handleVerifyOtp}
        loading={isLoading}
        variant="primary"
        fullWidth
        size="lg"
        style={{ marginTop: 8 }}
      />

      <TouchableOpacity
        onPress={goBackToFin}
        disabled={isLoading}
        style={{ alignItems: 'center', marginTop: 12 }}
      >
        <Text style={[styles.footerLink, { fontSize: 13 }]}>← Change FIN</Text>
      </TouchableOpacity>
    </View>
  );

  // ── Step 3 — Credentials ──────────────────────────────────────────────────

  const renderCredentialsStep = () => (
    <View style={styles.form}>
      {/* Email */}
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>Email Address</Text>
        <Pressable
          onPress={() => emailRef.current?.focus()}
          style={[
            styles.inputRow,
            focused.email && styles.inputFocused,
            errors.email ? styles.inputError : null,
          ]}
        >
          <Ionicons
            name="mail"
            size={20}
            color={focused.email ? appTheme.colors.accent : 'rgba(255,255,255,0.4)'}
          />
          <TextInput
            ref={emailRef}
            style={styles.input}
            placeholder="you@example.com"
            placeholderTextColor="rgba(255,255,255,0.3)"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={(v) => {
              setEmail(v);
              setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            onFocus={() => setFieldFocus('email', true)}
            onBlur={() => setFieldFocus('email', false)}
            editable={!isLoading}
          />
        </Pressable>
        {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
      </View>

      {/* Password */}
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>Password</Text>
        <Pressable
          onPress={() => passwordRef.current?.focus()}
          style={[
            styles.inputRow,
            focused.password && styles.inputFocused,
            errors.password ? styles.inputError : null,
          ]}
        >
          <Ionicons
            name="lock-closed"
            size={20}
            color={focused.password ? appTheme.colors.accent : 'rgba(255,255,255,0.4)'}
          />
          <TextInput
            ref={passwordRef}
            style={styles.input}
            placeholder="Minimum 8 characters"
            placeholderTextColor="rgba(255,255,255,0.3)"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={(v) => {
              setPassword(v);
              setErrors((prev) => ({ ...prev, password: undefined }));
            }}
            onFocus={() => setFieldFocus('password', true)}
            onBlur={() => setFieldFocus('password', false)}
            editable={!isLoading}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Ionicons
              name={showPassword ? 'eye-off' : 'eye'}
              size={20}
              color="rgba(255,255,255,0.4)"
            />
          </TouchableOpacity>
        </Pressable>
        {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
      </View>

      <Button
        title="Create Secure Wallet"
        onPress={handleRegister}
        loading={isLoading}
        variant="primary"
        fullWidth
        size="lg"
        style={{ marginTop: 8 }}
      />

      <TouchableOpacity
        onPress={goBackToOtp}
        disabled={isLoading}
        style={{ alignItems: 'center', marginTop: 12 }}
      >
        <Text style={[styles.footerLink, { fontSize: 13 }]}>← Back</Text>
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
        steps={['FIN Check', 'OTP Verify', 'Security']} 
        currentStep={step === 'fin' ? 1 : step === 'otp' ? 2 : 3} 
        theme="dark"
        style={{ marginBottom: normalize(40) }}
      />

      {step === 'fin' && renderFinStep()}
      {step === 'otp' && renderOtpStep()}
      {step === 'credentials' && renderCredentialsStep()}
    </AuthLayout>
  );
}
