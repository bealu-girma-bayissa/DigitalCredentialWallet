/**
 * Forgot PIN Screen - Recover PIN with National ID + OTP
 */
import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { appTheme } from '@/holderapp/src/constants/design';
import { AuthLayout } from '../components/AuthLayout';
import { useForgotPIN } from './useForgotPIN';

export default function ForgotPINScreen() {
  const router = useRouter();
  const {
    step,
    nationalId,
    setNationalId,
    handleRequestOTP,
    maskedPhone,
    otp,
    setOtp,
    newPin,
    setNewPin,
    confirmPin,
    setConfirmPin,
    handleResetPIN,
    isLoading,
    errors,
    goBackToNationalId,
  } = useForgotPIN();

  if (step === 'national_id') {
    return (
      <AuthLayout
        title="Recover Your PIN"
        subtitle="Enter your National ID to receive a verification code"
      >
        <ScrollView
          style={{ flex: 1, width: '100%' }}
          contentContainerStyle={{ paddingVertical: 20 }}
          showsVerticalScrollIndicator={false}
        >
          <View style={{ gap: 20 }}>
            {/* National ID Input */}
            <View>
              <Text style={{ fontSize: 14, fontWeight: '600', color: '#fff', marginBottom: 8 }}>
                National ID
              </Text>
              <TextInput
                placeholder="Enter 12-digit National ID"
                placeholderTextColor="rgba(255,255,255,0.4)"
                value={nationalId}
                onChangeText={setNationalId}
                editable={!isLoading}
                keyboardType="numeric"
                maxLength={12}
                style={{
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  borderWidth: 1,
                  borderColor: errors.nationalId ? appTheme.colors.error : 'rgba(255,255,255,0.2)',
                  borderRadius: appTheme.radius.md,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  color: '#fff',
                  fontSize: 16,
                }}
              />
              {errors.nationalId && (
                <Text style={{ color: appTheme.colors.error, fontSize: 12, marginTop: 6 }}>
                  {errors.nationalId}
                </Text>
              )}
            </View>

            {/* Request OTP Button */}
            <TouchableOpacity
              onPress={handleRequestOTP}
              disabled={isLoading}
              style={{
                backgroundColor: appTheme.colors.accent,
                borderRadius: appTheme.radius.md,
                paddingVertical: 14,
                alignItems: 'center',
                opacity: isLoading ? 0.6 : 1,
              }}
              activeOpacity={0.8}
            >
              <Text style={{ fontSize: 16, fontWeight: '600', color: '#000' }}>
                {isLoading ? 'Sending...' : 'Send Verification Code'}
              </Text>
            </TouchableOpacity>

            {/* Back to Login */}
            <TouchableOpacity
              onPress={() => router.back()}
              disabled={isLoading}
              style={{
                paddingVertical: 12,
                alignItems: 'center',
              }}
              activeOpacity={0.7}
            >
              <Text style={{ fontSize: 14, color: appTheme.colors.accent }}>
                Back to Login
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </AuthLayout>
    );
  }

  // Step 2: OTP + New PIN
  return (
    <AuthLayout
      title="Reset Your PIN"
      subtitle={`Verification code sent to ${maskedPhone}`}
    >
      <ScrollView
        style={{ flex: 1, width: '100%' }}
        contentContainerStyle={{ paddingVertical: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ gap: 20 }}>
          {/* OTP Input */}
          <View>
            <Text style={{ fontSize: 14, fontWeight: '600', color: '#fff', marginBottom: 8 }}>
              Verification Code
            </Text>
            <TextInput
              placeholder="Enter 6-digit code"
              placeholderTextColor="rgba(255,255,255,0.4)"
              value={otp}
              onChangeText={setOtp}
              editable={!isLoading}
              keyboardType="numeric"
              maxLength={6}
              style={{
                backgroundColor: 'rgba(255,255,255,0.1)',
                borderWidth: 1,
                borderColor: errors.otp ? appTheme.colors.error : 'rgba(255,255,255,0.2)',
                borderRadius: appTheme.radius.md,
                paddingHorizontal: 16,
                paddingVertical: 12,
                color: '#fff',
                fontSize: 16,
              }}
            />
            {errors.otp && (
              <Text style={{ color: appTheme.colors.error, fontSize: 12, marginTop: 6 }}>
                {errors.otp}
              </Text>
            )}
          </View>

          {/* New PIN Input */}
          <View>
            <Text style={{ fontSize: 14, fontWeight: '600', color: '#fff', marginBottom: 8 }}>
              New PIN
            </Text>
            <TextInput
              placeholder="Enter new PIN (4+ digits)"
              placeholderTextColor="rgba(255,255,255,0.4)"
              value={newPin}
              onChangeText={setNewPin}
              editable={!isLoading}
              keyboardType="numeric"
              secureTextEntry
              style={{
                backgroundColor: 'rgba(255,255,255,0.1)',
                borderWidth: 1,
                borderColor: errors.newPin ? appTheme.colors.error : 'rgba(255,255,255,0.2)',
                borderRadius: appTheme.radius.md,
                paddingHorizontal: 16,
                paddingVertical: 12,
                color: '#fff',
                fontSize: 16,
              }}
            />
            {errors.newPin && (
              <Text style={{ color: appTheme.colors.error, fontSize: 12, marginTop: 6 }}>
                {errors.newPin}
              </Text>
            )}
          </View>

          {/* Confirm PIN Input */}
          <View>
            <Text style={{ fontSize: 14, fontWeight: '600', color: '#fff', marginBottom: 8 }}>
              Confirm PIN
            </Text>
            <TextInput
              placeholder="Confirm your new PIN"
              placeholderTextColor="rgba(255,255,255,0.4)"
              value={confirmPin}
              onChangeText={setConfirmPin}
              editable={!isLoading}
              keyboardType="numeric"
              secureTextEntry
              style={{
                backgroundColor: 'rgba(255,255,255,0.1)',
                borderWidth: 1,
                borderColor: errors.confirmPin ? appTheme.colors.error : 'rgba(255,255,255,0.2)',
                borderRadius: appTheme.radius.md,
                paddingHorizontal: 16,
                paddingVertical: 12,
                color: '#fff',
                fontSize: 16,
              }}
            />
            {errors.confirmPin && (
              <Text style={{ color: appTheme.colors.error, fontSize: 12, marginTop: 6 }}>
                {errors.confirmPin}
              </Text>
            )}
          </View>

          {/* Reset PIN Button */}
          <TouchableOpacity
            onPress={handleResetPIN}
            disabled={isLoading}
            style={{
              backgroundColor: appTheme.colors.accent,
              borderRadius: appTheme.radius.md,
              paddingVertical: 14,
              alignItems: 'center',
              opacity: isLoading ? 0.6 : 1,
              marginTop: 8,
            }}
            activeOpacity={0.8}
          >
            <Text style={{ fontSize: 16, fontWeight: '600', color: '#000' }}>
              {isLoading ? 'Resetting...' : 'Reset PIN'}
            </Text>
          </TouchableOpacity>

          {/* Back Button */}
          <TouchableOpacity
            onPress={goBackToNationalId}
            disabled={isLoading}
            style={{
              paddingVertical: 12,
              alignItems: 'center',
            }}
            activeOpacity={0.7}
          >
            <Text style={{ fontSize: 14, color: appTheme.colors.accent }}>
              Use Different National ID
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </AuthLayout>
  );
}
