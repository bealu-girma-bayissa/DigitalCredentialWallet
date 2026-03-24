import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView, Platform, Pressable, ScrollView,
  StyleSheet,
  Text, TextInput, TouchableOpacity, View,
  useWindowDimensions
} from 'react-native';

import { Button, FadeInSection } from '../components/common';
import { appTheme, normalize } from '../constants/design';
import { useAuth } from '../contexts/AuthContext';
import { biometricService } from '../services/biometricService';
import { validateEmail, validateRequiredField } from '../utils/uiHelpers';

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const { width } = useWindowDimensions();
  
  const isLargeScreen = width >= 768;
  const contentWidth = isLargeScreen ? appTheme.layout.authMaxWidth : '100%';

  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);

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
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="always">
        <View style={[styles.responsiveWrapper, { width: contentWidth }]}>
          <FadeInSection>
          <View style={styles.hero}>
            <View style={styles.logoContainer}>
              <Image 
                source={require('../../assets/images/icon.png')} 
                style={styles.logo} 
                resizeMode="contain"
              />
              <View style={styles.logoDecoration} />
            </View>
            <Text style={styles.appName}>National Credentials Wallet</Text>
            <View style={styles.taglineRow}>
              <View style={styles.taglineLine} />
              <Text style={styles.tagline}>Secure Digital Identity</Text>
              <View style={styles.taglineLine} />
            </View>
          </View>
        </FadeInSection>

        <FadeInSection delay={80}>
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Sign In</Text>
              <Text style={styles.cardSubtitle}>Access your secure vault</Text>
            </View>

            <View style={styles.form}>
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Email Address</Text>
                <Pressable 
                  onPress={() => emailRef.current?.focus()}
                  style={[styles.inputRow, focused.email && styles.inputFocused, errors.email ? styles.inputError : null]}
                >
                  <Ionicons name="mail" size={20} color={focused.email ? appTheme.colors.primary : appTheme.colors.textSubtle} />
                  <TextInput
                    ref={emailRef}
                    style={styles.input}
                    placeholder="Enter your email"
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
                </Pressable>
                {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
              </View>

              <View style={styles.fieldGroup}>
                <View style={styles.fieldLabelRow}>
                  <Text style={styles.fieldLabel}>Password</Text>
                  <TouchableOpacity onPress={() => router.push('/forgot-password')} disabled={isLoading}>
                    <Text style={styles.forgotLink}>Forgot Password?</Text>
                  </TouchableOpacity>
                </View>
                <Pressable 
                  onPress={() => passwordRef.current?.focus()}
                  style={[styles.inputRow, focused.password && styles.inputFocused, errors.password ? styles.inputError : null]}
                >
                  <Ionicons name="lock-closed" size={20} color={focused.password ? appTheme.colors.primary : appTheme.colors.textSubtle} />
                  <TextInput
                    ref={passwordRef}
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
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}>
                    <Ionicons name={showPassword ? 'eye' : 'eye-off'} size={20} color={appTheme.colors.textSubtle} />
                  </TouchableOpacity>
                </Pressable>
                {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
              </View>

              <Button 
                title={isLoading ? 'Signing in...' : 'Sign In'} 
                onPress={handleLogin} 
                disabled={isLoading} 
                variant="primary" 
                fullWidth 
                size="lg" 
                style={styles.loginBtn}
              />

              {biometricAvailable && isBiometricEnabled && (
                <TouchableOpacity 
                  style={styles.biometricBtn} 
                  onPress={handleBiometricLogin} 
                  disabled={isLoading} 
                  activeOpacity={0.7}
                >
                  <View style={styles.biometricIconWrap}>
                    <Ionicons name="finger-print" size={24} color={appTheme.colors.primary} />
                  </View>
                  <Text style={styles.biometricText}>Quick Sign-in with {biometricType}</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </FadeInSection>

        <FadeInSection delay={140}>
          <View style={styles.footer}>
            <Text style={styles.footerText}>New to the platform?</Text>
            <TouchableOpacity onPress={() => router.push('/signup')} disabled={isLoading}>
              <Text style={styles.footerLink}>Create your Wallet</Text>
            </TouchableOpacity>
          </View>
        </FadeInSection>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: appTheme.colors.background },
  content: {
    flexGrow: 1,
    paddingHorizontal: appTheme.spacing.xl,
    paddingTop: 60,
    paddingBottom: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  responsiveWrapper: {
    maxWidth: '100%',
    width: '100%',
  },
  hero: { alignItems: 'center', marginBottom: normalize(40) },
  logoContainer: {
    position: 'relative',
    marginBottom: normalize(24),
  },
  logo: {
    width: normalize(100),
    height: normalize(100),
    zIndex: 1,
  },
  logoDecoration: {
    position: 'absolute',
    width: normalize(140),
    height: normalize(140),
    borderRadius: normalize(70),
    backgroundColor: appTheme.colors.primarySoft,
    top: normalize(-20),
    left: normalize(-20),
    opacity: 0.5,
  },
  appName: {
    fontSize: normalize(26),
    fontWeight: appTheme.typography.weight.heavy,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.primaryDeep,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  taglineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: normalize(8),
    gap: normalize(12),
  },
  taglineLine: {
    height: 1,
    width: normalize(20),
    backgroundColor: appTheme.colors.borderStrong,
  },
  tagline: {
    fontSize: normalize(14),
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textSubtle,
    fontWeight: appTheme.typography.weight.medium,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  card: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.xxl,
    padding: normalize(24),
    ...appTheme.shadow.medium,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    width: '100%',
  },
  cardHeader: {
    marginBottom: normalize(20),
  },
  cardTitle: {
    fontSize: normalize(22),
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.text,
  },
  cardSubtitle: {
    fontSize: normalize(14),
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textMuted,
    marginTop: 4,
  },
  form: { gap: normalize(16) },
  fieldGroup: { gap: normalize(6) },
  fieldLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  fieldLabel: {
    fontSize: normalize(12),
    fontWeight: appTheme.typography.weight.semibold,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textMuted,
    marginLeft: 4,
  },
  forgotLink: {
    fontSize: normalize(12),
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.primary,
    fontWeight: appTheme.typography.weight.bold,
  },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: appTheme.colors.background,
    borderRadius: appTheme.radius.md,
    borderWidth: 1.5,
    borderColor: 'transparent',
    paddingHorizontal: normalize(16),
    height: normalize(52),
    gap: normalize(12),
  },
  inputFocused: { 
    borderColor: appTheme.colors.primary, 
    backgroundColor: appTheme.colors.surface,
    ...appTheme.shadow.xs,
  },
  inputError: { borderColor: appTheme.colors.danger, backgroundColor: appTheme.colors.dangerSoft },
  input: {
    flex: 1,
    height: '100%',
    fontSize: normalize(14),
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.text,
    paddingVertical: 0,
  },
  loginBtn: {
    marginTop: normalize(10),
  },
  biometricBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: normalize(12),
    paddingVertical: normalize(12),
  },
  biometricIconWrap: {
    width: normalize(44),
    height: normalize(44),
    borderRadius: normalize(22),
    backgroundColor: appTheme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  biometricText: {
    fontSize: normalize(14),
    fontWeight: appTheme.typography.weight.semibold,
    color: appTheme.colors.primary,
  },
  errorText: {
    fontSize: normalize(12),
    color: appTheme.colors.danger,
    marginLeft: 4,
    fontWeight: appTheme.typography.weight.medium,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: normalize(24),
    gap: normalize(8),
  },
  footerText: {
    fontSize: normalize(14),
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textMuted,
  },
  footerLink: {
    fontSize: normalize(14),
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.primary,
    fontWeight: appTheme.typography.weight.bold,
  },
});
