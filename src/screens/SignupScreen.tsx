import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
    Image,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    useWindowDimensions,
    View
} from 'react-native';

import { Button, FadeInSection, ScreenBackground } from '../components/common';
import { appTheme, normalize } from '../constants/design';
import { authService, ProfilePhotoUpload } from '../services/authService';
import { validateEmail, validateRequiredField } from '../utils/uiHelpers';

type FieldErrors = Record<string, string | undefined>;
type FieldFocus = Record<string, boolean>;

export default function SignupScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const isLargeScreen = width >= 768;
  const contentWidth = isLargeScreen ? appTheme.layout.authMaxWidth : '100%';

  const nameRef = useRef<TextInput>(null);
  const emailRef = useRef<TextInput>(null);
  const phoneRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const [profilePhotoUpload, setProfilePhotoUpload] = useState<ProfilePhotoUpload | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [errors, setErrors] = useState<FieldErrors>({});
  const [focused, setFocused] = useState<FieldFocus>({});

  const setFieldError = (field: string, value: string | undefined) =>
    setErrors((prev) => ({ ...prev, [field]: value }));

  const setFieldFocus = (field: string, value: boolean) =>
    setFocused((prev) => ({ ...prev, [field]: value }));

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: true,
      });
      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        const mimeType = asset.mimeType ?? 'image/jpeg';
        const extension = mimeType.split('/')[1] ?? 'jpg';
        const name = asset.fileName ?? `profile_photo.${extension}`;
        const previewUri = asset.base64
          ? `data:${mimeType};base64,${asset.base64}`
          : asset.uri;
        setProfilePicture(previewUri);
        setProfilePhotoUpload({ uri: asset.uri, name, type: mimeType, file: asset.file });
      }
    } catch (error) {
      console.error('Error picking image:', error);
    }
  };

  const validate = (): boolean => {
    const nameErr = validateRequiredField(fullName, 'Full name');
    const emailErr = validateEmail(email);
    const passwordErr =
      !password || !password.trim()
        ? 'Password is required'
        : password.length < 8
        ? 'Password must be at least 8 characters'
        : undefined;
    setErrors({ fullName: nameErr, email: emailErr, password: passwordErr });
    return !nameErr && !emailErr && !passwordErr;
  };

  const handleSignup = async () => {
    if (!validate()) return;
    setIsLoading(true);
    try {
      const sanitizedPhone = phone.trim() || undefined;
      const user = await authService.signup(
        fullName,
        email,
        password,
        sanitizedPhone,
        profilePhotoUpload ?? undefined
      );
      if (profilePicture) {
        user.profilePicture = profilePicture;
        await authService.updateUserProfile(user);
      }
      await authService.logout();
      alert('Account created successfully! Please login with your credentials.');
      router.replace('/login');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Could not create account. Please try again.';
      setErrors((prev) => ({ ...prev, password: msg }));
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
          <View style={[styles.responsiveWrapper, { width: contentWidth }]}>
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
