import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';

import { appTheme } from '@/src/constants/design';
import { Button, FadeInSection } from '../../../components/common';
import { AuthLayout } from '../components/AuthLayout';
import { authStyles as styles } from '../components/AuthStyles';
import { useForgotPassword } from './useForgotPassword';

export default function ForgotPasswordScreen() {
    const router = useRouter();
    const {
        step,
        email, setEmail,
        verificationCode, setVerificationCode,
        newPassword, setNewPassword,
        confirmPassword, setConfirmPassword,
        showPassword, setShowPassword,
        showConfirmPassword, setShowConfirmPassword,
        isLoading,
        handleSendCode,
        handleVerifyCode,
        handleResetPassword
    } = useForgotPassword();

    const title = step === 'email' ? 'Forgot Password?' : step === 'verification' ? 'Verify Code' : 'Reset Password';
    const subtitle = step === 'email'
        ? 'Enter your email to receive a password reset code.'
        : step === 'verification'
            ? 'Enter the verification code sent to your email.'
            : 'Choose a new password for your account.';

    return (
        <AuthLayout title={title} subtitle={subtitle}>
            {step === 'email' && (
                <FadeInSection>
                    <View style={styles.form}>
                        <View style={styles.fieldGroup}>
                            <Text style={styles.fieldLabel}>Enter Your Email</Text>
                            <View style={styles.inputRow}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="you@example.com"
                                    placeholderTextColor={appTheme.colors.textSubtle}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    value={email}
                                    onChangeText={setEmail}
                                    editable={!isLoading}
                                />
                            </View>
                        </View>
                        <Button
                            title={isLoading ? 'Sending...' : 'Send Code'}
                            onPress={handleSendCode}
                            disabled={isLoading}
                            fullWidth
                            size="lg"
                        />
                        <TouchableOpacity onPress={() => router.back()}>
                            <Text style={{ textAlign: 'center', color: appTheme.colors.primary, fontWeight: '600', marginTop: 10 }}>
                                Back to Login
                            </Text>
                        </TouchableOpacity>
                    </View>
                </FadeInSection>
            )}

            {step === 'verification' && (
                <FadeInSection>
                    <View style={styles.form}>
                        <View style={styles.fieldGroup}>
                            <Text style={styles.fieldLabel}>Verification Code</Text>
                            <View style={styles.inputRow}>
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
                        </View>
                        <Button
                            title={isLoading ? 'Continuing...' : 'Continue'}
                            onPress={handleVerifyCode}
                            disabled={isLoading || verificationCode.length !== 6}
                            fullWidth
                            size="lg"
                        />
                        <TouchableOpacity onPress={handleSendCode} disabled={isLoading}>
                            <Text style={{ textAlign: 'center', color: appTheme.colors.primary, fontWeight: '600', marginTop: 10 }}>
                                Didn't receive code? Resend
                            </Text>
                        </TouchableOpacity>
                    </View>
                </FadeInSection>
            )}

            {step === 'reset' && (
                <FadeInSection>
                    <View style={styles.form}>
                        <View style={{ alignItems: 'center', marginVertical: 10 }}>
                            <Ionicons name="checkmark-circle" size={48} color={appTheme.colors.success} />
                        </View>

                        <View style={styles.fieldGroup}>
                            <Text style={styles.fieldLabel}>New Password</Text>
                            <View style={styles.inputRow}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="New password (min 8 characters)"
                                    placeholderTextColor={appTheme.colors.textSubtle}
                                    secureTextEntry={!showPassword}
                                    value={newPassword}
                                    onChangeText={setNewPassword}
                                    editable={!isLoading}
                                />
                                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                    <Ionicons name={showPassword ? 'eye-outline' : 'eye-off-outline'} size={20} color={appTheme.colors.textSubtle} />
                                </TouchableOpacity>
                            </View>
                        </View>

                        <View style={styles.fieldGroup}>
                            <Text style={styles.fieldLabel}>Confirm Password</Text>
                            <View style={styles.inputRow}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Confirm password"
                                    placeholderTextColor={appTheme.colors.textSubtle}
                                    secureTextEntry={!showConfirmPassword}
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                    editable={!isLoading}
                                />
                                <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                                    <Ionicons name={showConfirmPassword ? 'eye-outline' : 'eye-off-outline'} size={20} color={appTheme.colors.textSubtle} />
                                </TouchableOpacity>
                            </View>
                        </View>

                        <Button
                            title={isLoading ? 'Resetting...' : 'Reset Password'}
                            onPress={handleResetPassword}
                            disabled={isLoading}
                            fullWidth
                            size="lg"
                            style={{ marginTop: 10 }}
                        />
                    </View>
                </FadeInSection>
            )}
        </AuthLayout>
    );
}
