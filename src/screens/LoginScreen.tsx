import React, { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { Button } from '../components/common';
import { appTheme } from '../constants/design';
import { useAuth } from '../contexts/AuthContext';
import { biometricService } from '../services/biometricService';

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState('Biometric');
  const [isBiometricEnabled, setIsBiometricEnabled] = useState(false);

  useEffect(() => {
    checkBiometricAvailability();
  }, []);

  const checkBiometricAvailability = async () => {
    try {
      const available = await biometricService.isBiometricAvailable();
      setBiometricAvailable(available);

      if (available) {
        const type = await biometricService.getBiometricTypeName();
        setBiometricType(type);

        const enabled = await biometricService.isBiometricEnabled();
        setIsBiometricEnabled(enabled);
      }
    } catch (error) {
      console.error('Error checking biometric:', error);
    }
  };

  const handleBiometricLogin = async () => {
    setIsLoading(true);
    try {
      console.log('Starting biometric login...');
      const credentials = await biometricService.biometricLogin();

      if (!credentials) {
        console.log('Biometric authentication cancelled or failed');
        alert('Biometric authentication cancelled. Please use email and password to login.');
        setIsLoading(false);
        return;
      }

      console.log('Biometric authentication successful for:', credentials.email);
      // Auto-login with the stored email and password
      const user = await login(credentials.email, credentials.password);
      console.log('Login successful! User:', user);
      router.replace('/(tabs)');
      alert('Welcome back ' + user.fullName);
    } catch (error) {
      console.error('Biometric login error:', error);
      const errorMsg = error instanceof Error ? error.message : 'Biometric login failed';
      alert('Login failed: ' + errorMsg + '\n\nPlease use email and password instead.');
    } finally {
      setIsLoading(false);
    }
  };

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
        {/* Header Section - Shield Icon */}
        <View style={styles.header}>
          <View style={styles.shieldContainer}>
            <Ionicons name="shield-checkmark" size={64} color={appTheme.colors.primary} />
          </View>
          
          <Text style={styles.mainTitle}>Wallet Access</Text>
          <Text style={styles.subtitle}>Secure your digital identity</Text>
        </View>

        {/* Form Section */}
        <View style={styles.form}>
          {/* Email Input */}
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Email or Username"
              placeholderTextColor={appTheme.colors.textSubtle}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              value={email}
              onChangeText={setEmail}
              editable={!isLoading}
            />
          </View>

          {/* Password Input */}
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Passkey / Biometric"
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
                size={20} 
                color={appTheme.colors.textSubtle}
              />
            </TouchableOpacity>
          </View>

          {/* Biometric Button */}
          {biometricAvailable && isBiometricEnabled && (
            <TouchableOpacity 
              style={styles.biometricButton}
              onPress={handleBiometricLogin}
              disabled={isLoading}
            >
              <Ionicons 
                name="finger-print" 
                size={24} 
                color={appTheme.colors.primary}
              />
              <Text style={styles.biometricButtonText}>
                Login with {biometricType}
              </Text>
            </TouchableOpacity>
          )}

          {/* Continue Button */}
          <Button 
            title={isLoading ? "Continuing..." : "Continue"} 
            onPress={handleLogin} 
            disabled={isLoading}
            fullWidth
          />

          {/* Bottom Links */}
          <View style={styles.bottomLinks}>
            <TouchableOpacity disabled={isLoading} onPress={() => router.push('/forgot-password')}>
              <Text style={styles.linkText}>Forgot Password?</Text>
            </TouchableOpacity>
            
            <Text style={styles.orText}>or</Text>
            
            <TouchableOpacity 
              onPress={() => router.push('/signup')} 
              disabled={isLoading}
            >
              <Text style={styles.linkText}>Register New Wallet</Text>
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
    paddingTop: 80,
    paddingBottom: 40,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 60,
  },
  shieldContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: appTheme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
    ...appTheme.shadow.soft,
  },
  mainTitle: {
    fontSize: 32,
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
  },
  form: {
    gap: appTheme.spacing.lg,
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
  biometricButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: appTheme.colors.primarySoft,
    borderRadius: appTheme.radius.lg,
    paddingVertical: appTheme.spacing.md,
    gap: appTheme.spacing.sm,
    borderWidth: 1,
    borderColor: appTheme.colors.primary,
  },
  biometricButtonText: {
    fontSize: appTheme.typography.size.body,
    fontWeight: appTheme.typography.weight.semibold,
    color: appTheme.colors.primary,
    fontFamily: appTheme.typography.familyBody,
  },
  bottomLinks: {
    alignItems: 'center',
    gap: appTheme.spacing.sm,
    marginTop: appTheme.spacing.lg,
  },
  linkText: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.primary,
    fontWeight: appTheme.typography.weight.medium,
    fontFamily: appTheme.typography.familyBody,
    textAlign: 'center',
  },
  orText: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textMuted,
    fontFamily: appTheme.typography.familyBody,
  },
});
