import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    KeyboardAvoidingView, Platform, ScrollView,
    Text, TextInput, TouchableOpacity, View,StyleSheet
} from 'react-native';

import { Button, FadeInSection } from '../components/common';
import { appTheme } from '../constants/design';
import { useAuth } from '../contexts/AuthContext';
import { biometricService } from '../services/biometricService';
import { validateEmail, validateRequiredField } from '../utils/uiHelpers';

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState('Biometric');
  const [isBiometricEnabled, setIsBiometricEnabled] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [focused, setFocused] = useState({ email: false, password: false });

  useEffect(() => { checkBiometric(); }, []);

  const checkBiometric = async () => {
    try {
      const available = await biometricService.isBiometricAvailable();
      setBiometricAvailable(available);
      if (available) {
        setBiometricType(await biometricService.getBiometricTypeName());
        setIsBiometricEnabled(await biometricService.isBiometricEnabled());
      }
    } catch { /* silent */ }
  };

  const validate = () => {
    const emailErr = validateEmail(email);
    const passwordErr = validateRequiredField(password, 'Password');
    setErrors({ email: emailErr, password: passwordErr });
    return !emailErr && !passwordErr;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setIsLoading(true);
    try {
      const user = await login(email, password);
      router.replace('/(tabs)');
      alert('Welcome back, ' + user.fullName);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Login failed. Please try again.';
      setErrors((prev) => ({ ...prev, password: msg }));
    } finally {
      setIsLoading(false);
    }
  };

  const handleBiometricLogin = async () => {
    setIsLoading(true);
    try {
      const credentials = await biometricService.biometricLogin();
      if (!credentials) { setErrors({ password: 'Biometric cancelled.' }); return; }
      const user = await login(credentials.email, credentials.password);
      router.replace('/(tabs)');
      alert('Welcome back, ' + user.fullName);
    } catch (error) {
      setErrors({ password: error instanceof Error ? error.message : 'Biometric login failed' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <FadeInSection>
          <View style={styles.hero}>
            <View style={styles.logoRing}>
              <View style={styles.logoInner}>
                <Ionicons name="shield-checkmark" size={44} color="#fff" />
              </View>
            </View>
            <Text style={styles.appName}>TrustVault</Text>
            <Text style={styles.tagline}>Your digital identity, secured</Text>
          </View>
        </FadeInSection>

        <FadeInSection delay={80}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Sign In</Text>
            <Text style={styles.cardSubtitle}>Access your credential wallet</Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Email</Text>
              <View style={[styles.inputRow, focused.email && styles.inputFocused, errors.email ? styles.inputError : null]}>
                <Ionicons name="mail-outline" size={18} color={focused.email ? appTheme.colors.primary : appTheme.colors.textSubtle} />
                <TextInput
                  style={styles.input}
                  placeholder="you@example.com"
                  placeholderTextColor={appTheme.colors.textSubtle}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  value={email}
                  onChangeText={(v) => { setEmail(v); setErrors((e) => ({ ...e, email: undefined })); }}
                  onFocus={() => setFocused((f) => ({ ...f, email: true }))}
                  onBlur={() => setFocused((f) => ({ ...f, email: false }))}
                  editable={!isLoading}
                />
              </View>
              {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
            </View>

            <View style={styles.fieldGroup}>
              <View style={styles.fieldLabelRow}>
                <Text style={styles.fieldLabel}>Password</Text>
                <TouchableOpacity onPress={() => router.push('/forgot-password')} disabled={isLoading}>
                  <Text style={styles.forgotLink}>Forgot?</Text>
                </TouchableOpacity>
              </View>
              <View style={[styles.inputRow, focused.password && styles.inputFocused, errors.password ? styles.inputError : null]}>
                <Ionicons name="lock-closed-outline" size={18} color={focused.password ? appTheme.colors.primary : appTheme.colors.textSubtle} />
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  placeholderTextColor={appTheme.colors.textSubtle}
                  secureTextEntry={!showPassword}
                  autoComplete="password"
                  value={password}
                  onChangeText={(v) => { setPassword(v); setErrors((e) => ({ ...e, password: undefined })); }}
                  onFocus={() => setFocused((f) => ({ ...f, password: true }))}
                  onBlur={() => setFocused((f) => ({ ...f, password: false }))}
                  editable={!isLoading}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                  <Ionicons name={showPassword ? 'eye-outline' : 'eye-off-outline'} size={18} color={appTheme.colors.textSubtle} />
                </TouchableOpacity>
              </View>
              {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
            </View>

            <Button title={isLoading ? 'Signing in…' : 'Sign In'} onPress={handleLogin} disabled={isLoading} fullWidth size="lg" />

            {biometricAvailable && isBiometricEnabled && (
              <TouchableOpacity style={styles.biometricBtn} onPress={handleBiometricLogin} disabled={isLoading} activeOpacity={0.8}>
                <Ionicons name="finger-print" size={20} color={appTheme.colors.primary} />
                <Text style={styles.biometricText}>Use {biometricType}</Text>
              </TouchableOpacity>
            )}
          </View>
        </FadeInSection>

        <FadeInSection delay={140}>
          <View style={styles.footer}>
            <Text style={styles.footerText}>Don't have an account?</Text>
            <TouchableOpacity onPress={() => router.push('/signup')} disabled={isLoading}>
              <Text style={styles.footerLink}>Create Wallet</Text>
            </TouchableOpacity>
          </View>
        </FadeInSection>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: appTheme.colors.background },
  content: { flexGrow: 1, paddingHorizontal: appTheme.spacing.screenH, paddingTop: 72, paddingBottom: 48 },
  hero: { alignItems: 'center', marginBottom: 36 },
  logoRing: {
    width: 104, height: 104, borderRadius: 52,
    backgroundColor: appTheme.colors.primarySoft,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 20,
    ...appTheme.shadow.colored,
  },
  logoInner: {
    width: 78, height: 78, borderRadius: 39,
    backgroundColor: appTheme.colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  appName: {
    fontSize: appTheme.typography.size.titleLg,
    fontWeight: appTheme.typography.weight.heavy,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.text,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: appTheme.typography.size.body,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textMuted,
    marginTop: 4,
  },
  card: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.xxl,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    padding: 24,
    gap: 18,
    ...appTheme.shadow.medium,
  },
  cardTitle: {
    fontSize: appTheme.typography.size.title,
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.text,
  },
  cardSubtitle: {
    fontSize: appTheme.typography.size.body,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textMuted,
    marginTop: -10,
  },
  fieldGroup: { gap: 6 },
  fieldLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  fieldLabel: {
    fontSize: appTheme.typography.size.captionMd,
    fontWeight: appTheme.typography.weight.semibold,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  forgotLink: {
    fontSize: appTheme.typography.size.captionMd,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.primary,
    fontWeight: appTheme.typography.weight.semibold,
  },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: appTheme.colors.background,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1.5,
    borderColor: appTheme.colors.border,
    paddingHorizontal: 14,
    height: 52,
    gap: 10,
  },
  inputFocused: { borderColor: appTheme.colors.primary, backgroundColor: appTheme.colors.surface },
  inputError: { borderColor: appTheme.colors.danger },
  input: {
    flex: 1,
    fontSize: appTheme.typography.size.bodyMd,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.text,
  },
  errorText: {
    fontSize: appTheme.typography.size.caption,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.danger,
    marginLeft: 2,
  },
  biometricBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 13,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1.5,
    borderColor: appTheme.colors.primary,
    backgroundColor: appTheme.colors.primarySoft,
  },
  biometricText: {
    fontSize: appTheme.typography.size.bodyMd,
    fontWeight: appTheme.typography.weight.semibold,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.primary,
  },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 28 },
  footerText: { fontSize: appTheme.typography.size.body, fontFamily: appTheme.typography.familyBody, color: appTheme.colors.textMuted },
  footerLink: { fontSize: appTheme.typography.size.body, fontFamily: appTheme.typography.familyBody, color: appTheme.colors.primary, fontWeight: appTheme.typography.weight.bold },
});
