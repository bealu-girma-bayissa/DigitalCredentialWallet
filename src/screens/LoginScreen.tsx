import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { Button } from '../components/common';
import { appTheme } from '../constants/design';
import { useAuth } from '../contexts/AuthContext';

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      alert('Please fill in all fields');
      return;
    }

    if (!email.includes('@')) {
      alert('Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    console.log('=== LOGIN ATTEMPT ===');
    console.log('Email:', email);
    console.log('Password length:', password.length);
    
    try {
      console.log('Calling login function...');
      const user = await login(email, password);
      console.log('Login successful! User:', user);
      router.replace('/(tabs)');
      alert('Login successful! Welcome ' + user.fullName);
    } catch (error) {
      console.error('=== LOGIN ERROR ===');
      console.error('Error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Login failed. Please try again.';
      console.error('Error message:', errorMessage);
      alert('Login Error: ' + errorMessage);
    } finally {
      setIsLoading(false);
      console.log('=== LOGIN ATTEMPT COMPLETE ===');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.content} 
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header Section */}
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Ionicons name="wallet" size={48} color={appTheme.colors.primary} />
          </View>
          <Text style={styles.welcomeText}>Welcome</Text>
          <Text style={styles.title}>Login to Your Wallet</Text>
          <Text style={styles.subtitle}>
            Securely access your digital credentials
          </Text>
        </View>

        {/* Form Section */}
        <View style={styles.form}>
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Email Address</Text>
            <View style={styles.inputContainer}>
              <Ionicons 
                name="mail-outline" 
                size={20} 
                color={appTheme.colors.textSubtle} 
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor={appTheme.colors.textSubtle}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                value={email}
                onChangeText={setEmail}
                editable={!isLoading}
              />
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputContainer}>
              <Ionicons 
                name="lock-closed-outline" 
                size={20} 
                color={appTheme.colors.textSubtle} 
                style={styles.inputIcon}
              />
              <TextInput
                style={[styles.input, styles.passwordInput]}
                placeholder="Enter your password"
                placeholderTextColor={appTheme.colors.textSubtle}
                secureTextEntry={!showPassword}
                autoComplete="password"
                value={password}
                onChangeText={setPassword}
                editable={!isLoading}
              />
              <TouchableOpacity 
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeIcon}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons 
                  name={showPassword ? "eye-outline" : "eye-off-outline"} 
                  size={22} 
                  color={appTheme.colors.textSubtle}
                />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={styles.forgotPassword}>
            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
          </TouchableOpacity>

          <Button 
            title={isLoading ? "Logging in..." : "Login"} 
            onPress={handleLogin} 
            disabled={isLoading}
            fullWidth
          />

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR</Text>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Don&apos;t have an account? </Text>
            <TouchableOpacity onPress={() => router.push('/signup')} disabled={isLoading}>
              <Text style={styles.link}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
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
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: appTheme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    ...appTheme.shadow.soft,
  },
  welcomeText: {
    fontSize: 16,
    color: appTheme.colors.primary,
    fontWeight: appTheme.typography.weight.semibold,
    fontFamily: appTheme.typography.familyBody,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.textMuted,
    fontFamily: appTheme.typography.familyBody,
    textAlign: 'center',
    lineHeight: 22,
  },
  form: {
    gap: appTheme.spacing.lg,
  },
  fieldGroup: {
    gap: 8,
  },
  label: {
    fontSize: appTheme.typography.size.body,
    fontWeight: appTheme.typography.weight.semibold,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyBody,
    marginLeft: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: appTheme.colors.surfaceStrong,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    paddingHorizontal: 14,
    minHeight: 52,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: appTheme.typography.size.bodyLg,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyBody,
    paddingVertical: 14,
  },
  passwordInput: {
    paddingRight: 40,
  },
  eyeIcon: {
    position: 'absolute',
    right: 14,
    padding: 4,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginTop: -8,
  },
  forgotPasswordText: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.primary,
    fontWeight: appTheme.typography.weight.medium,
    fontFamily: appTheme.typography.familyBody,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: appTheme.colors.border,
  },
  dividerText: {
    marginHorizontal: 16,
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textSubtle,
    fontWeight: appTheme.typography.weight.medium,
    fontFamily: appTheme.typography.familyBody,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  footerText: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.textMuted,
    fontFamily: appTheme.typography.familyBody,
  },
  link: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.primary,
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyBody,
  },
});
