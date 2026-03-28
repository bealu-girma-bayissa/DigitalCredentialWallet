import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { Image, Pressable, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { appTheme } from '@/src/constants/design';
import { Button } from '../../../components/common';
import { AuthLayout } from '../components/AuthLayout';
import { authStyles as styles } from '../components/AuthStyles';
import { useSignup } from './useSignup';

export default function SignupScreen() {
    const router = useRouter();
    const {
        fullName, setFullName,
        email, setEmail,
        password, setPassword,
        phone, setPhone,
        profilePicture,
        isLoading,
        errors, setErrors,
        pickImage,
        handleSignup
    } = useSignup();

    const nameRef = useRef<TextInput>(null);
    const emailRef = useRef<TextInput>(null);
    const phoneRef = useRef<TextInput>(null);
    const passwordRef = useRef<TextInput>(null);
    const [focused, setFocused] = useState<Record<string, boolean>>({});

    const setFieldFocus = (field: string, value: boolean) =>
        setFocused(prev => ({ ...prev, [field]: value }));

    const footer = (
        <>
            <Text style={styles.footerText}>Already have an account?</Text>
            <TouchableOpacity onPress={() => router.push('/login')} disabled={isLoading}>
                <Text style={styles.footerLink}>Sign In</Text>
            </TouchableOpacity>
        </>
    );

    return (
        <AuthLayout title="Create Account" subtitle="Join the National Digital Identity network" footer={footer}>
            <View style={styles.form}>
                {/* Profile picture picker */}
                <View style={{
                    flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 8,
                    backgroundColor: appTheme.colors.background, padding: 12, borderRadius: appTheme.radius.lg
                }}>
                    <TouchableOpacity
                        style={{
                            width: 80, height: 80, borderRadius: 40, backgroundColor: appTheme.colors.surface,
                            ...appTheme.shadow.xs
                        }}
                        onPress={pickImage}
                        disabled={isLoading}
                        activeOpacity={0.8}
                    >
                        {profilePicture ? (
                            <View style={{ width: '100%', height: '100%', borderRadius: 40, overflow: 'hidden' }}>
                                <Image source={{ uri: profilePicture }} style={{ width: '100%', height: '100%' }} />
                                <View style={{
                                    position: 'absolute', bottom: 0, right: 0, backgroundColor: appTheme.colors.primary,
                                    width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center',
                                    borderWidth: 2, borderColor: '#fff'
                                }}>
                                    <Ionicons name="camera" size={18} color="#fff" />
                                </View>
                            </View>
                        ) : (
                            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                                <Ionicons name="person-add" size={32} color={appTheme.colors.primary} />
                                <Text style={{ fontSize: 10, fontWeight: 'bold', color: appTheme.colors.primary, marginTop: 2 }}>Photo</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                    <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 14, fontWeight: 'bold', color: appTheme.colors.text }}>Identity Photo</Text>
                        <Text style={{ fontSize: 12, color: appTheme.colors.textSubtle, marginTop: 2 }}>Recommended for verification</Text>
                    </View>
                </View>

                {/* Full name */}
                <View style={styles.fieldGroup}>
                    <Text style={styles.fieldLabel}>Full Name</Text>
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
                            onChangeText={(v) => { setFullName(v); setErrors(prev => ({ ...prev, fullName: undefined })); }}
                            onFocus={() => setFieldFocus('fullName', true)}
                            onBlur={() => setFieldFocus('fullName', false)}
                            editable={!isLoading}
                        />
                    </Pressable>
                    {errors.fullName && <Text style={styles.errorText}>{errors.fullName}</Text>}
                </View>

                {/* Email */}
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
                            placeholder="you@example.com"
                            placeholderTextColor={appTheme.colors.textSubtle}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            value={email}
                            onChangeText={(v) => { setEmail(v); setErrors(prev => ({ ...prev, email: undefined })); }}
                            onFocus={() => setFieldFocus('email', true)}
                            onBlur={() => setFieldFocus('email', false)}
                            editable={!isLoading}
                        />
                    </Pressable>
                    {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
                </View>

                {/* Phone */}
                <View style={styles.fieldGroup}>
                    <Text style={styles.fieldLabel}>Phone Number (Optional)</Text>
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
                    <Text style={styles.fieldLabel}>Password</Text>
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
                            onChangeText={(v) => { setPassword(v); setErrors(prev => ({ ...prev, password: undefined })); }}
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
                    style={{ marginTop: 8 }}
                />
            </View>
        </AuthLayout>
    );
}
