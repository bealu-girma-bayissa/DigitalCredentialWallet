import React, { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { Button } from '../components/common';
import { appTheme } from '../constants/design';
import { passwordRecoveryService } from '../services/passwordRecoveryService';
import { authService } from '../services/authService';
import FadeInSection from '../components/common/FadeInSection';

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
  const [remainingTime, setRemainingTime] = useState(0);
  const [remainingAttempts, setRemainingAttempts] = useState(3);

  // Timer for verification code expiry
  useEffect(() => {
    if (step !== 'verification') return;

    const interval = setInterval(async () => {
      const time = await passwordRecoveryService.getRemainingTime();
      const attempts = await passwordRecoveryService.getRemainingAttempts();
      setRemainingTime(time);
      setRemainingAttempts(attempts);

      if (time <= 0) {
        clearInterval(interval);
        alert('Verification code has expired. Please request a new one.');
        setStep('email');
        setVerificationCode('');
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [step]);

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
      const success = await passwordRecoveryService.sendVerificationCode(email);
      if (success) {
        setStep('verification');
        const time = await passwordRecoveryService.getRemainingTime();
        setRemainingTime(time);
        alert('Verification code sent to your email!\n\nCheck the console for the demo code.');
      } else {
        alert('Failed to send verification code. Please try again.');
      }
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
      await passwordRecoveryService.verifyCode(email, verificationCode);
      setStep('reset');
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Verification failed';
      alert('Error: ' + errorMsg);
      const attempts = await passwordRecoveryService.getRemainingAttempts();
      setRemainingAttempts(attempts);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!newPassword.trim() || !confirmPassword.trim()) {
      alert('Please enter both passwords');
      return;
    }

    if (newPassword.length < 6) {
      alert('Password must be at least 6 characters');
      return;
    }

    if (newPassword !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    setIsLoading(true);
    try {
      // Update password in auth service
      await authService.resetPassword(email, newPassword);
      
      // Clear verification code
      await passwordRecoveryService.clearVerificationCode();

      alert('Password reset successfully!\n\nYou can now login with your new password.');
      router.replace('/login');
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Password reset failed';
      alert('Error: ' + errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (ms: number) => {
    const seconds = Math.floor((ms / 1000) % 60);
    const minutes = Math.floor((ms / (1000 * 60)) % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="chevron-back" size={28} color={appTheme.colors.primary} />
          </TouchableOpacity>
          <Text style={styles.title}>Reset Password</Text>
          <View style={styles.placeholder} />
        </View>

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

              <View style={styles.timerContainer}>
                <Ionicons name="time-outline" size={20} color={appTheme.colors.warning} />
                <Text style={styles.timerText}>
                  Code expires in: {formatTime(remainingTime)}
                </Text>
              </View>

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

              <Text style={styles.attemptsText}>
                Attempts remaining: {remainingAttempts}
              </Text>

              <Button
                title={isLoading ? 'Verifying...' : 'Verify Code'}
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
                  placeholder="New password"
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
    paddingTop: appTheme.spacing.screenTop,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: appTheme.spacing.xl,
  },
  backButton: {
    padding: 8,
  },
  placeholder: {
    width: 44,
  },
  title: {
    fontSize: appTheme.typography.size.title,
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyHeading,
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
