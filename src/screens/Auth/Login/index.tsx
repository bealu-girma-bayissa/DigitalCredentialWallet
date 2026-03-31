import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { Pressable, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { appTheme } from '@/src/constants/design';
import { Button } from '../../../components/common';
import { AuthLayout } from '../components/AuthLayout';
import { authStyles as styles } from '../components/AuthStyles';
import { useLogin } from './useLogin';

export default function LoginScreen() {
    const router = useRouter();
    const {
        email, setEmail,
        password, setPassword,
        showPassword, setShowPassword,
        isLoading,
        biometricAvailable,
        biometricType,
        isBiometricEnabled,
        errors, setErrors,
        handleLogin,
        handleBiometricLogin
    } = useLogin();

    const emailRef = useRef<TextInput>(null);
    const passwordRef = useRef<TextInput>(null);
    const [focused, setFocused] = useState({ email: false, password: false });

    const footer = (
        <>
            <Text style={styles.footerText}>New to the platform?</Text>
            <TouchableOpacity onPress={() => router.push('/signup')} disabled={isLoading}>
                <Text style={styles.footerLink}>Create your Wallet</Text>
            </TouchableOpacity>
        </>
    );

    return (
        <AuthLayout title="Sign In" subtitle="Access your secure vault" footer={footer}>
            <View style={styles.form}>
                <View style={styles.fieldGroup}>
                    <Text style={styles.fieldLabel}>Email Address</Text>
                    <Pressable
                        onPress={() => emailRef.current?.focus()}
                        style={[styles.inputRow, focused.email && styles.inputFocused, errors.email ? styles.inputError : null]}
                    >
                        <Ionicons name="mail" size={20} color={focused.email ? appTheme.colors.accent : 'rgba(255,255,255,0.4)'} />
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
                            <Text style={[styles.footerLink, { fontSize: 12 }]}>Forgot Password?</Text>
                        </TouchableOpacity>
                    </View>
                    <Pressable
                        onPress={() => passwordRef.current?.focus()}
                        style={[styles.inputRow, focused.password && styles.inputFocused, errors.password ? styles.inputError : null]}
                    >
                        <Ionicons name="lock-closed" size={20} color={focused.password ? appTheme.colors.accent : 'rgba(255,255,255,0.4)'} />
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
                    style={{ marginTop: 10 }}
                />

                {biometricAvailable && isBiometricEnabled && (
                    <TouchableOpacity
                        style={{
                            flexDirection: 'row', 
                            alignItems: 'center', 
                            justifyContent: 'center', 
                            gap: 12, 
                            marginTop: 24,
                            padding: 16,
                            borderRadius: appTheme.radius.lg,
                            backgroundColor: 'rgba(255,255,255,0.05)',
                            borderWidth: 1,
                            borderColor: 'rgba(255,255,255,0.1)',
                        }}
                        onPress={handleBiometricLogin}
                        disabled={isLoading}
                        activeOpacity={0.7}
                    >
                        <View style={{
                            width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center'
                        }}>
                            <Ionicons name="finger-print" size={22} color={appTheme.colors.accent} />
                        </View>
                        <Text style={{ fontSize: 15, fontWeight: '600', color: '#fff' }}>Quick Sign-in with {biometricType}</Text>
                    </TouchableOpacity>
                )}
            </View>
        </AuthLayout>
    );
}
