import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View
} from 'react-native';

import { Button, FadeInSection, ScreenBackground } from '../components/common';
import { appTheme, normalize } from '../constants/design';
import { holderService } from '../services/holder';

type FieldErrors = Record<string, string | undefined>;
type FieldFocus = Record<string, boolean>;

export default function SignupScreen() {
  const router = useRouter();

  const finRef = useRef<TextInput>(null);
  const pinRef = useRef<TextInput>(null);

  const [fin, setFin] = useState('');
  const [pin, setPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [errors, setErrors] = useState<FieldErrors>({});
  const [focused, setFocused] = useState<FieldFocus>({});

  const setFieldError = (field: string, value: string | undefined) =>
    setErrors((prev) => ({ ...prev, [field]: value }));

  const setFieldFocus = (field: string, value: boolean) =>
    setFocused((prev) => ({ ...prev, [field]: value }));

  const validate = (): boolean => {
    let isValid = true;
    const newErrors: FieldErrors = {};

    if (!fin || fin.trim().length < 5) {
      newErrors.fin = 'National ID (FIN) is required';
      isValid = false;
    }

    if (!pin || pin.length < 4) {
      newErrors.pin = 'PIN must be at least 4 digits';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSignup = async () => {
    if (!validate()) return;
    setIsLoading(true);
    try {
      await holderService.register(fin, pin);
      alert('Wallet registered successfully! Please login with your PIN.');
      router.replace('/login');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Registration failed. Please try again.';
      setErrors((prev) => ({ ...prev, pin: msg }));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScreenBackground>
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="always">
          <View style={[styles.responsiveWrapper]}>
            <FadeInSection>
              <View style={styles.header}>
                <Text style={styles.title}>Register Wallet</Text>
                <Text style={styles.subtitle}>Enter your National ID (FIN) and a secure PIN</Text>
              </View>
            </FadeInSection>

            <FadeInSection delay={80}>
              <View style={styles.card}>
                <View style={styles.form}>
                  <View style={styles.inputContainer}>
                    <Text style={styles.label}>National ID (FIN)</Text>
                    <View style={[
                      styles.inputWrapper, 
                      focused.fin && styles.inputWrapperFocused,
                      errors.fin && styles.inputWrapperError
                    ]}>
                      <Ionicons name="card-outline" size={20} color={focused.fin ? appTheme.colors.primary : appTheme.colors.textSecondary} />
                      <TextInput
                        ref={finRef}
                        style={styles.input}
                        placeholder="e.g. 12345678"
                        value={fin}
                        onChangeText={setFin}
                        onFocus={() => setFieldFocus('fin', true)}
                        onBlur={() => setFieldFocus('fin', false)}
                        keyboardType="default"
                        autoCapitalize="characters"
                      />
                    </View>
                    {errors.fin && <Text style={styles.errorText}>{errors.fin}</Text>}
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.label}>Secure PIN</Text>
                    <View style={[
                      styles.inputWrapper, 
                      focused.pin && styles.inputWrapperFocused,
                      errors.pin && styles.inputWrapperError
                    ]}>
                      <Ionicons name="lock-closed-outline" size={20} color={focused.pin ? appTheme.colors.primary : appTheme.colors.textSecondary} />
                      <TextInput
                        ref={pinRef}
                        style={styles.input}
                        placeholder="minimum 4 digits"
                        value={pin}
                        onChangeText={setPin}
                        onFocus={() => setFieldFocus('pin', true)}
                        onBlur={() => setFieldFocus('pin', false)}
                        keyboardType="numeric"
                        secureTextEntry
                        maxLength={8}
                      />
                    </View>
                    {errors.pin && <Text style={styles.errorText}>{errors.pin}</Text>}
                  </View>

                  <Button
                    title="Register Wallet"
                    onPress={handleSignup}
                    loading={isLoading}
                    style={styles.button}
                    size="large"
                  />
                  
                  <View style={styles.footer}>
                    <Text style={styles.footerText}>Already have a wallet?</Text>
                    <Button 
                      title="Login" 
                      variant="text" 
                      onPress={() => router.push('/login')} 
                    />
                  </View>
                </View>
              </View>
            </FadeInSection>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: appTheme.spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100%',
  },
  responsiveWrapper: {
    width: '100%',
    maxWidth: 400,
  },
  header: {
    alignItems: 'center',
    marginBottom: appTheme.spacing.xl,
  },
  title: {
    fontSize: normalize(28),
    fontWeight: 'bold',
    color: appTheme.colors.text,
    marginBottom: appTheme.spacing.xs,
  },
  subtitle: {
    fontSize: normalize(16),
    color: appTheme.colors.textSecondary,
    textAlign: 'center',
  },
  card: {
    backgroundColor: appTheme.colors.card,
    borderRadius: appTheme.borderRadius.xl,
    padding: appTheme.spacing.lg,
    ...appTheme.shadows.medium,
  },
  form: {
    gap: appTheme.spacing.md,
  },
  inputContainer: {
    marginBottom: appTheme.spacing.sm,
  },
  label: {
    fontSize: normalize(14),
    fontWeight: '600',
    color: appTheme.colors.text,
    marginBottom: appTheme.spacing.xs,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.borderRadius.md,
    paddingHorizontal: appTheme.spacing.md,
    height: 54,
    backgroundColor: appTheme.colors.background,
  },
  inputWrapperFocused: {
    borderColor: appTheme.colors.primary,
    borderWidth: 2,
  },
  inputWrapperError: {
    borderColor: appTheme.colors.error,
  },
  input: {
    flex: 1,
    marginLeft: appTheme.spacing.sm,
    fontSize: normalize(16),
    color: appTheme.colors.text,
  },
  errorText: {
    color: appTheme.colors.error,
    fontSize: normalize(12),
    marginTop: 4,
  },
  button: {
    marginTop: appTheme.spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: appTheme.spacing.md,
  },
  footerText: {
    color: appTheme.colors.textSecondary,
    fontSize: normalize(14),
  },
});
            {/* Header */}
            <FadeInSection>
              <View style={styles.header}>
                <View style={styles.logoContainer}>
                  <Image 
                    source={require('../../assets/images/icon.png')} 
                    style={styles.logo} 
                    resizeMode="contain"
                  />
                  <View style={styles.logoDecoration} />
                </View>
                <Text style={styles.title}>Create Account</Text>
                <Text style={styles.subtitle}>Join the National Digital Identity network</Text>
              </View>
            </FadeInSection>

            {/* Form */}
            <FadeInSection delay={80}>
              <View style={styles.card}>
                <View style={styles.form}>

                  {/* Profile picture picker */}
                  <View style={styles.avatarSection}>
                    <TouchableOpacity
                      style={styles.avatarPicker}
                      onPress={pickImage}
                      disabled={isLoading}
                      activeOpacity={0.8}
                    >
                      {profilePicture ? (
                        <View style={styles.avatarWrapper}>
                          <Image source={{ uri: profilePicture }} style={styles.avatarImage} />
                          <View style={styles.cameraOverlay}>
                            <Ionicons name="camera" size={18} color="#fff" />
                          </View>
                        </View>
                      ) : (
                        <View style={styles.avatarPlaceholder}>
                          <Ionicons name="person-add" size={32} color={appTheme.colors.primary} />
                          <Text style={styles.avatarPlaceholderText}>Photo</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                    <View style={styles.avatarInfo}>
                      <Text style={styles.avatarTitle}>Identity Photo</Text>
                      <Text style={styles.avatarSubtitle}>Recommended for verification</Text>
                    </View>
                  </View>

                  {/* Full name */}
                  <View style={styles.fieldGroup}>
                    <Text style={styles.label}>Full Name</Text>
                    <Pressable 
                      onPress={() => nameRef.current?.focus()}
                      style={[styles.inputRow, focused.fullName && styles.inputFocused, errors.fullName ? styles.inputError : null]}
                    >
                      <Ionicons name="person" size={20} color={focused.fullName ? appTheme.colors.primary : appTheme.colors.textSubtle} />
                      <TextInput
                        ref={nameRef}
                        style={styles.input}
                        placeholder="Enter your full name"
                        placeholderTextColor={appTheme.colors.textSubtle}
                        value={fullName}
                        onChangeText={(v) => { setFullName(v); setFieldError('fullName', undefined); }}
                        onFocus={() => setFieldFocus('fullName', true)}
                        onBlur={() => setFieldFocus('fullName', false)}
                        editable={!isLoading}
                      />
                    </Pressable>
                    {errors.fullName && <Text style={styles.errorText}>{errors.fullName}</Text>}
                  </View>

                  {/* Email */}
                  <View style={styles.fieldGroup}>
                    <Text style={styles.label}>Email Address</Text>
                    <Pressable 
                      onPress={() => emailRef.current?.focus()}
                      style={[styles.inputRow, focused.email && styles.inputFocused, errors.email ? styles.inputError : null]}
                    >
                      <Ionicons name="mail" size={20} color={focused.email ? appTheme.colors.primary : appTheme.colors.textSubtle} />
                      <TextInput
                        ref={emailRef}
                        style={styles.input}
                        placeholder="you@example.com"
                        placeholderTextColor={appTheme.colors.textSubtle}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        value={email}
                        onChangeText={(v) => { setEmail(v); setFieldError('email', undefined); }}
                        onFocus={() => setFieldFocus('email', true)}
                        onBlur={() => setFieldFocus('email', false)}
                        editable={!isLoading}
                      />
                    </Pressable>
                    {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
                  </View>

                  {/* Phone */}
                  <View style={styles.fieldGroup}>
                    <Text style={styles.label}>Phone Number (Optional)</Text>
                    <Pressable 
                      onPress={() => phoneRef.current?.focus()}
                      style={[styles.inputRow, focused.phone && styles.inputFocused]}
                    >
                      <Ionicons name="call" size={20} color={focused.phone ? appTheme.colors.primary : appTheme.colors.textSubtle} />
                      <TextInput
                        ref={phoneRef}
                        style={styles.input}
                        placeholder="0912345678"
                        placeholderTextColor={appTheme.colors.textSubtle}
                        keyboardType="phone-pad"
                        value={phone}
                        onChangeText={setPhone}
                        onFocus={() => setFieldFocus('phone', true)}
                        onBlur={() => setFieldFocus('phone', false)}
                        editable={!isLoading}
                      />
                    </Pressable>
                  </View>

                  {/* Password */}
                  <View style={styles.fieldGroup}>
                    <Text style={styles.label}>Password</Text>
                    <Pressable 
                      onPress={() => passwordRef.current?.focus()}
                      style={[styles.inputRow, focused.password && styles.inputFocused, errors.password ? styles.inputError : null]}
                    >
                      <Ionicons name="lock-closed" size={20} color={focused.password ? appTheme.colors.primary : appTheme.colors.textSubtle} />
                      <TextInput
                        ref={passwordRef}
                        style={styles.input}
                        placeholder="Minimum 8 characters"
                        placeholderTextColor={appTheme.colors.textSubtle}
                        secureTextEntry
                        value={password}
                        onChangeText={(v) => { setPassword(v); setFieldError('password', undefined); }}
                        onFocus={() => setFieldFocus('password', true)}
                        onBlur={() => setFieldFocus('password', false)}
                        editable={!isLoading}
                      />
                    </Pressable>
                    {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
                  </View>

                  <Button 
                    title="Create Secure Wallet" 
                    onPress={handleSignup} 
                    loading={isLoading} 
                    variant="primary" 
                    fullWidth 
                    size="lg"
                    style={styles.signupBtn}
                  />

                  <View style={styles.footer}>
                    <Text style={styles.footerText}>Already have an account?</Text>
                    <TouchableOpacity onPress={() => router.push('/login')} disabled={isLoading}>
                      <Text style={styles.link}>Sign In</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </FadeInSection>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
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
  header: {
    alignItems: 'center',
    marginBottom: normalize(32),
  },
  logoContainer: {
    position: 'relative',
    marginBottom: normalize(20),
  },
  logo: {
    width: normalize(100),
    height: normalize(100),
    zIndex: 1,
  },
  logoDecoration: {
    position: 'absolute',
    width: normalize(130),
    height: normalize(130),
    borderRadius: normalize(65),
    backgroundColor: appTheme.colors.primarySoft,
    top: normalize(-15),
    left: normalize(-15),
    opacity: 0.5,
  },
  title: {
    fontSize: normalize(26),
    fontWeight: appTheme.typography.weight.heavy,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.primaryDeep,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: normalize(14),
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textSubtle,
    textAlign: 'center',
    marginTop: normalize(6),
    maxWidth: '80%',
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
  form: { gap: normalize(16) },
  avatarSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: normalize(16),
    marginBottom: normalize(8),
    backgroundColor: appTheme.colors.background,
    padding: normalize(12),
    borderRadius: appTheme.radius.lg,
  },
  avatarPicker: {
    width: normalize(80),
    height: normalize(80),
    borderRadius: normalize(40),
    backgroundColor: appTheme.colors.surface,
    ...appTheme.shadow.xs,
  },
  avatarWrapper: {
    width: '100%',
    height: '100%',
    borderRadius: normalize(40),
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarPlaceholderText: {
    fontSize: normalize(10),
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.primary,
    marginTop: 2,
  },
  cameraOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: appTheme.colors.primary,
    width: normalize(28),
    height: normalize(28),
    borderRadius: normalize(14),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  avatarInfo: {
    flex: 1,
  },
  avatarTitle: {
    fontSize: normalize(14),
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.text,
  },
  avatarSubtitle: {
    fontSize: normalize(12),
    color: appTheme.colors.textSubtle,
    marginTop: 2,
  },
  fieldGroup: { gap: normalize(6) },
  label: {
    fontSize: normalize(12),
    fontWeight: appTheme.typography.weight.semibold,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textMuted,
    marginLeft: 4,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
  inputError: {
    borderColor: appTheme.colors.danger,
    backgroundColor: appTheme.colors.dangerSoft,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: normalize(14),
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.text,
    paddingVertical: 0,
  },
  signupBtn: {
    marginTop: normalize(8),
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
    marginTop: normalize(8),
    gap: normalize(6),
  },
  footerText: {
    fontSize: normalize(14),
    color: appTheme.colors.textMuted,
  },
  link: {
    fontSize: normalize(14),
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.primary,
  },
});
