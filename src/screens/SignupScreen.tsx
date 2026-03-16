import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { Button, FadeInSection, ScreenBackground } from '../components/common';
import { appTheme } from '../constants/design';
import { authService, ProfilePhotoUpload } from '../services/authService';
import { validateEmail, validateRequiredField } from '../utils/uiHelpers';

type FieldErrors = Record<string, string | undefined>;
type FieldFocus = Record<string, boolean>;

export default function SignupScreen() {
  const router = useRouter();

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
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <FadeInSection>
          <View style={styles.header}>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Sign up to start using your digital wallet</Text>
          </View>
        </FadeInSection>

        {/* Form */}
        <FadeInSection delay={80}>
          <View style={styles.form}>

            {/* Profile picture picker */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Profile Picture (Optional)</Text>
              <TouchableOpacity
                style={styles.avatarPicker}
                onPress={pickImage}
                disabled={isLoading}
                activeOpacity={0.82}
              >
                {profilePicture ? (
                  <>
                    <Image source={{ uri: profilePicture }} style={styles.avatarImage} />
                    <View style={styles.cameraOverlay}>
                      <Ionicons name="camera" size={22} color="#fff" />
                    </View>
                  </>
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <Ionicons name="person-add" size={36} color={appTheme.colors.primary} />
                    <Text style={styles.avatarPlaceholderText}>Add Photo</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>

            {/* Full name */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Full Name</Text>
              <TextInput
                style={[
                  styles.input,
                  focused.fullName && styles.inputFocused,
                  errors.fullName ? styles.inputError : null,
                ]}
                placeholder="Your full name"
                placeholderTextColor={appTheme.colors.textSubtle}
                value={fullName}
                onChangeText={(v) => { setFullName(v); setFieldError('fullName', undefined); }}
                onFocus={() => setFieldFocus('fullName', true)}
                onBlur={() => setFieldFocus('fullName', false)}
                editable={!isLoading}
              />
              {errors.fullName && <Text style={styles.errorText}>{errors.fullName}</Text>}
            </View>

            {/* Email */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={[
                  styles.input,
                  focused.email && styles.inputFocused,
                  errors.email ? styles.inputError : null,
                ]}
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
              {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
            </View>

            {/* Phone */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Phone (Optional)</Text>
              <TextInput
                style={[styles.input, focused.phone && styles.inputFocused]}
                placeholder="0712345678"
                placeholderTextColor={appTheme.colors.textSubtle}
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
                onFocus={() => setFieldFocus('phone', true)}
                onBlur={() => setFieldFocus('phone', false)}
                editable={!isLoading}
              />
            </View>

            {/* Password */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Password</Text>
              <TextInput
                style={[
                  styles.input,
                  focused.password && styles.inputFocused,
                  errors.password ? styles.inputError : null,
                ]}
                placeholder="Min 8 characters"
                placeholderTextColor={appTheme.colors.textSubtle}
                secureTextEntry
                value={password}
                onChangeText={(v) => { setPassword(v); setFieldError('password', undefined); }}
                onFocus={() => setFieldFocus('password', true)}
                onBlur={() => setFieldFocus('password', false)}
                editable={!isLoading}
              />
              {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
            </View>

            <Button title="Create Account" onPress={handleSignup} loading={isLoading} fullWidth />

            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => router.push('/login')} disabled={isLoading}>
                <Text style={styles.link}>Login</Text>
              </TouchableOpacity>
            </View>
          </View>
        </FadeInSection>
      </ScrollView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: appTheme.spacing.screenH,
    paddingTop: 60,
    paddingBottom: 40,
    gap: appTheme.spacing.xxxl,
  },
  header: {
    gap: 6,
  },
  title: {
    fontSize: appTheme.typography.size.hero,
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.text,
  },
  subtitle: {
    fontSize: appTheme.typography.size.body,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textMuted,
  },
  form: {
    gap: appTheme.spacing.lg,
  },
  fieldGroup: {
    gap: 4,
  },
  label: {
    fontSize: appTheme.typography.size.caption,
    fontWeight: appTheme.typography.weight.semibold,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  // Circular avatar picker
  avatarPicker: {
    width: 100,
    height: 100,
    borderRadius: appTheme.radius.pill,
    borderWidth: 2,
    borderColor: appTheme.colors.border,
    overflow: 'hidden',
    backgroundColor: appTheme.colors.surface,
    alignSelf: 'center',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  cameraOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: appTheme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarPlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  avatarPlaceholderText: {
    fontSize: appTheme.typography.size.caption,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.primary,
    fontWeight: appTheme.typography.weight.semibold,
  },
  input: {
    backgroundColor: appTheme.colors.surfaceStrong,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: appTheme.typography.size.bodyLg,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.text,
  },
  inputFocused: {
    borderColor: appTheme.colors.primary,
  },
  inputError: {
    borderColor: appTheme.colors.danger,
  },
  errorText: {
    fontSize: appTheme.typography.size.caption,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.danger,
    marginLeft: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: appTheme.spacing.md,
  },
  footerText: {
    fontSize: appTheme.typography.size.body,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textMuted,
  },
  link: {
    fontSize: appTheme.typography.size.body,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.primary,
    fontWeight: appTheme.typography.weight.semibold,
  },
});
