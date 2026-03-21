import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { Button } from '../components/common';
import FadeInSection from '../components/common/FadeInSection';
import { appTheme } from '../constants/design';
import { authService } from '../services/authService';

type Step = 'email' | 'verification' | 'reset';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSendCode = async () => {
    if (!email.trim()) {
      alert('Please enter your email address');
      return;
    }

    if (!email.includes('@')) {
      alert('Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    try {
      await authService.forgotPassword(email);
      setStep('verification');
      alert('Verification code sent to your email.');
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      alert('Error: ' + errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    if (!verificationCode.trim()) {
      alert('Please enter the verification code');
      return;
    }

    setIsLoading(true);
    try {
      setStep('reset');
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Verification failed';
      alert('Error: ' + errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!newPassword.trim() || !confirmPassword.trim()) {
      alert('Please enter both passwords');
      return;
    }

    if (newPassword.length < 8) {
      alert('Password must be at least 8 characters');
      return;
    }

    if (newPassword !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    setIsLoading(true);
    try {
      // Update password in auth service
      await authService.resetPassword(email, verificationCode, newPassword);

      alert('Password reset successfully!\n\nYou can now login with your new password.');
      router.replace('/login');
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Password reset failed';
      alert('Error: ' + errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <FadeInSection>
          <View style={styles.hero}>
            <Image 
              source={require('../../assets/images/icon.png')} 
              style={styles.logo} 
              resizeMode="contain"
            />
            <Text style={styles.title}>
              {step === 'email' ? 'Forgot Password?' : step === 'verification' ? 'Verify Code' : 'Reset Password'}
            </Text>
            <Text style={styles.subtitle}>
              {step === 'email' 
                ? 'Enter your email to receive a password reset code.' 
                : step === 'verification' 
                ? 'Enter the verification code sent to your email.' 
                : 'Choose a new password for your account.'}
            </Text>
          </View>
        </FadeInSection>

        {/* Step 1: Email */}
        {step === 'email' && (
          <FadeInSection>
            <View style={styles.stepContainer}>
              <Text style={styles.stepTitle}>Enter Your Email</Text>
              <Text style={styles.stepDescription}>
                We'll send you a verification code to reset your password.
              </Text>

              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your email"
                  placeholderTextColor={appTheme.colors.textSubtle}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                  editable={!isLoading}
                />
              </View>

              <Button
                title={isLoading ? 'Sending...' : 'Send Code'}
                onPress={handleSendCode}
                disabled={isLoading}
                fullWidth
              />

              <TouchableOpacity onPress={() => router.back()}>
                <Text style={styles.backLink}>Back to Login</Text>
              </TouchableOpacity>
            </View>
          </FadeInSection>
        )}

        {/* Step 2: Verification Code */}
        {step === 'verification' && (
          <FadeInSection>
            <View style={styles.stepContainer}>
              <Text style={styles.stepTitle}>Verify Your Email</Text>
              <Text style={styles.stepDescription}>
                Enter the 6-digit code we sent to {email}
              </Text>

              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Enter 6-digit code"
                  placeholderTextColor={appTheme.colors.textSubtle}
                  keyboardType="number-pad"
                  maxLength={6}
                  value={verificationCode}
                  onChangeText={setVerificationCode}
                  editable={!isLoading}
                />
              </View>

              <Button
                title={isLoading ? 'Continuing...' : 'Continue'}
                onPress={handleVerifyCode}
                disabled={isLoading || verificationCode.length !== 6}
                fullWidth
              />

              <TouchableOpacity onPress={handleSendCode} disabled={isLoading}>
                <Text style={styles.resendLink}>Didn't receive code? Resend</Text>
              </TouchableOpacity>
            </View>
          </FadeInSection>
        )}

        {/* Step 3: Reset Password */}
        {step === 'reset' && (
          <FadeInSection>
            <View style={styles.stepContainer}>
              <View style={styles.successIcon}>
                <Ionicons name="checkmark-circle" size={48} color={appTheme.colors.success} />
              </View>

              <Text style={styles.stepTitle}>Create New Password</Text>
              <Text style={styles.stepDescription}>
                Enter a new password for your account.
              </Text>

              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="New password (min 8 characters)"
                  placeholderTextColor={appTheme.colors.textSubtle}
                  secureTextEntry={!showPassword}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  editable={!isLoading}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeIcon}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons
                    name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                    size={20}
                    color={appTheme.colors.textSubtle}
                  />
                </TouchableOpacity>
              </View>

              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Confirm password"
                  placeholderTextColor={appTheme.colors.textSubtle}
                  secureTextEntry={!showConfirmPassword}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  editable={!isLoading}
                />
                <TouchableOpacity
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={styles.eyeIcon}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons
                    name={showConfirmPassword ? 'eye-outline' : 'eye-off-outline'}
                    size={20}
                    color={appTheme.colors.textSubtle}
                  />
                </TouchableOpacity>
              </View>

              <Button
                title={isLoading ? 'Resetting...' : 'Reset Password'}
                onPress={handleResetPassword}
                disabled={isLoading}
                fullWidth
              />
            </View>
          </FadeInSection>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appTheme.colors.background,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: appTheme.spacing.xl,
    paddingTop: 60,
    paddingBottom: 40,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 20,
  },
  title: {
    fontSize: appTheme.typography.size.titleLg,
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyHeading,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 8,
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.textMuted,
    fontFamily: appTheme.typography.familyBody,
    textAlign: 'center',
    lineHeight: 22,
  },
  stepContainer: {
    gap: appTheme.spacing.lg,
  },
  stepTitle: {
    fontSize: appTheme.typography.size.title,
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyHeading,
  },
  stepDescription: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.textMuted,
    fontFamily: appTheme.typography.familyBody,
    lineHeight: 22,
  },
  inputWrapper: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    paddingHorizontal: appTheme.spacing.lg,
    minHeight: 56,
    justifyContent: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    ...appTheme.shadow.soft,
  },
  input: {
    flex: 1,
    fontSize: appTheme.typography.size.bodyLg,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyBody,
    paddingVertical: appTheme.spacing.md,
  },
  eyeIcon: {
    padding: 8,
    marginLeft: 8,
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: appTheme.colors.primarySoft,
    borderRadius: appTheme.radius.md,
    paddingHorizontal: appTheme.spacing.lg,
    paddingVertical: appTheme.spacing.md,
    gap: appTheme.spacing.sm,
  },
  timerText: {
    fontSize: appTheme.typography.size.body,
    fontWeight: appTheme.typography.weight.semibold,
    color: appTheme.colors.warning,
    fontFamily: appTheme.typography.familyBody,
  },
  attemptsText: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
    textAlign: 'center',
  },
  backLink: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.primary,
    fontWeight: appTheme.typography.weight.medium,
    fontFamily: appTheme.typography.familyBody,
    textAlign: 'center',
  },
  resendLink: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.primary,
    fontWeight: appTheme.typography.weight.medium,
    fontFamily: appTheme.typography.familyBody,
    textAlign: 'center',
  },
  successIcon: {
    alignItems: 'center',
    marginVertical: appTheme.spacing.lg,
  },
});
