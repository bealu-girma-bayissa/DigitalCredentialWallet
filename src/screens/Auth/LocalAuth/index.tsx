/**
 * Local Authentication Screen - PIN/Biometric entry for app access
 */
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FadeInSection, ScreenBackground } from '../../../components/common';
import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View, Image, Dimensions } from 'react-native';

import { appTheme, normalize } from '@/src/constants/design';
import { useAuth } from '../../../contexts/AuthContext';
import { useAppTheme } from '../../../hooks/useAppTheme';

const { width, height } = Dimensions.get('window');
const PIN_LENGTH = 6;

export default function LocalAuthScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const { authenticateLocally, biometricAvailable, biometricType } = useAuth();
  
  const [pin, setPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Auto-trigger biometric if available
    if (biometricAvailable) {
      handleBiometricAuth();
    }
  }, []);

  const handleNumberPress = (num: string) => {
    if (pin.length < PIN_LENGTH && !isLoading) {
      const newPin = pin + num;
      setPin(newPin);
      setError('');
      
      // Auto-submit when PIN is complete
      if (newPin.length === PIN_LENGTH) {
        handlePinAuth(newPin);
      }
    }
  };

  const handleBackspace = () => {
    if (!isLoading) {
      setPin(pin.slice(0, -1));
      setError('');
    }
  };

  const handlePinAuth = async (pinToVerify: string) => {
    setIsLoading(true);
    setError('');
    try {
      const success = await authenticateLocally(pinToVerify, false); // PIN provided, no biometric
      if (success) {
        router.replace('/(tabs)');
      } else {
        setError('Incorrect PIN. Please try again.');
        setPin('');
      }
    } catch (error) {
      console.error('[LocalAuth] PIN authentication error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Authentication failed';
      
      if (errorMessage.includes('SESSION_EXPIRED:')) {
        const friendlyMessage = errorMessage.split('SESSION_EXPIRED:')[1] || errorMessage;
        Alert.alert(
          'Session Expired',
          friendlyMessage,
          [
            { text: 'Cancel', style: 'cancel', onPress: () => setPin('') },
            { text: 'Go to Settings', onPress: () => router.replace('/(tabs)/settings') }
          ]
        );
      } else {
        setError(errorMessage);
      }
      setPin('');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBiometricAuth = async () => {
    setIsLoading(true);
    setError('');
    try {
      const success = await authenticateLocally(undefined, true);
      if (success) {
        router.replace('/(tabs)');
      }
    } catch (error) {
      console.log('[LocalAuth] Biometric error:', error);
      const errorMessage = error instanceof Error ? error.message : '';
      
      if (errorMessage.includes('SESSION_EXPIRED:')) {
        const friendlyMessage = errorMessage.split('SESSION_EXPIRED:')[1] || errorMessage;
        Alert.alert(
          'Session Expired',
          friendlyMessage,
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Go to Settings', onPress: () => router.replace('/(tabs)/settings') }
          ]
        );
      } else if (errorMessage && !errorMessage.includes('cancelled')) {
        setError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const renderPinDots = () => (
    <View style={styles.dotsContainer}>
      {Array.from({ length: PIN_LENGTH }).map((_, i) => {
        const isFilled = i < pin.length;
        
        let dynamicColor = 'transparent';
        let borderColor = theme.colors.borderStrong; // default empty dot
        
        if (error) {
            dynamicColor = appTheme.colors.danger;
            borderColor = appTheme.colors.danger;
        } else if (isFilled) {
            dynamicColor = theme.colors.text;
            borderColor = theme.colors.text;
        }

        return (
          <View
            key={i}
            style={[
              styles.dot,
              { backgroundColor: dynamicColor, borderColor: borderColor },
              isFilled && !error ? {
                shadowColor: theme.colors.text,
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.8,
                shadowRadius: 10,
                elevation: 5,
              } : null
            ]}
          />
        );
      })}
    </View>
  );

  const lettersMap: Record<string, string> = {
    '1': 'ABC', '2': 'DEF', '3': 'GHI',
    '4': 'JKL', '5': 'MNO', '6': 'PQR',
    '7': 'STU', '8': 'VWX', '9': 'YZ'
  };

  const renderKeypad = () => (
    <View style={styles.keypadContainer}>
      {[
        ['1', '2', '3'],
        ['4', '5', '6'],
        ['7', '8', '9'],
        ['bio', '0', 'back'],
      ].map((row, rowIndex) => (
        <View key={rowIndex} style={styles.keypadRow}>
          {row.map((key) => {
            if (key === 'bio') {
              return (
                <TouchableOpacity
                  key="bio"
                  onPress={biometricAvailable ? handleBiometricAuth : undefined}
                  disabled={isLoading || !biometricAvailable}
                  style={[styles.keyWrapper, { backgroundColor: 'transparent' }]}
                  activeOpacity={0.7}
                >
                  {biometricAvailable && <Ionicons name="finger-print" size={normalize(32)} color={theme.colors.textSubtle} />}
                </TouchableOpacity>
              );
            }
            if (key === 'back') {
              return (
                <TouchableOpacity
                  key="back"
                  onPress={handleBackspace}
                  disabled={isLoading}
                  style={[styles.keyWrapper, { backgroundColor: 'transparent' }]}
                  activeOpacity={0.7}
                >
                  <View style={[styles.backspaceBtn, { backgroundColor: theme.colors.surfaceSubtle }]}>
                      <Ionicons name="backspace" size={normalize(22)} color={theme.colors.text} />
                  </View>
                </TouchableOpacity>
              );
            }
            return (
              <TouchableOpacity
                key={key}
                onPress={() => handleNumberPress(key)}
                disabled={isLoading}
                style={[styles.keyWrapper, { backgroundColor: theme.colors.surface }]}
                activeOpacity={0.7}
              >
                <Text style={[styles.keyText, { color: theme.colors.text }]}>{key}</Text>
                {key !== '0' && (
                    <Text style={[styles.keyLetters, { color: theme.colors.textMuted }]}>{lettersMap[key]}</Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      ))}
    </View>
  );

  return (
    <ScreenBackground>
      <View style={styles.content}>
        <FadeInSection style={{ alignItems: 'center' }}>
            <View style={[styles.logoOuter, theme.shadows.premium, { backgroundColor: theme.colors.surface }]}>
                <View style={[styles.logoInner, { backgroundColor: theme.colors.primarySoft }]}>
                    <Image source={require('../../../../assets/images/icon.png')} style={styles.logoImage} resizeMode="contain" />
                </View>
            </View>
            
            <Text style={[styles.title, { color: theme.colors.text }]}>Welcome Back</Text>
            <Text style={[styles.subtitle, { color: theme.colors.textSubtle }]}>AUTHENTICATE TO ACCESS YOUR VAULT</Text>
            
            {renderPinDots()}
            {error ? <Text style={styles.errorText}>{error}</Text> : null}
        </FadeInSection>

        <FadeInSection delay={100} style={{ alignItems: 'center' }}>
            {renderKeypad()}

            <TouchableOpacity onPress={() => router.push('/forgot-pin')} activeOpacity={0.7}>
                <Text style={styles.forgotText}>FORGOT SECURITY PIN?</Text>
            </TouchableOpacity>

            {biometricAvailable && (
                <TouchableOpacity onPress={handleBiometricAuth} activeOpacity={0.7} style={[styles.biometricPill, { backgroundColor: theme.colors.surfaceSubtle, borderColor: theme.colors.border }]}>
                    <Ionicons name="checkmark-circle" size={18} color={appTheme.colors.success} />
                    <Text style={[styles.biometricPillText, { color: theme.colors.text }]}>Use Biometric Unlock</Text>
                </TouchableOpacity>
            )}
        </FadeInSection>
      </View>

      <View style={styles.footer}>
          <Ionicons name="lock-closed" size={12} color={theme.colors.textMuted} />
          <Text style={[styles.footerText, { color: theme.colors.textMuted }]}>END-TO-END ENCRYPTED SOVEREIGN SESSION</Text>
      </View>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingTop: height * 0.08,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: normalize(40),
  },
  logoOuter: {
    width: normalize(90),
    height: normalize(90),
    borderRadius: normalize(24),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: normalize(24),
  },
  logoInner: {
    width: normalize(60),
    height: normalize(60),
    borderRadius: normalize(12),
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: normalize(48),
    height: normalize(48),
  },
  title: {
    fontSize: normalize(28),
    fontWeight: '800',
    letterSpacing: -0.5,
    marginBottom: normalize(12),
  },
  subtitle: {
    fontSize: normalize(11),
    fontWeight: '600',
    letterSpacing: 1.5,
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: normalize(14),
    marginTop: normalize(32),
    marginBottom: normalize(16),
  },
  dot: {
    width: normalize(14),
    height: normalize(14),
    borderRadius: normalize(7),
    borderWidth: 2,
    marginHorizontal: normalize(4),
  },
  errorText: {
    color: appTheme.colors.danger,
    fontSize: normalize(13),
    marginTop: normalize(8),
    fontWeight: '600',
  },
  keypadContainer: {
    width: '100%',
    maxWidth: normalize(320),
    marginBottom: normalize(30),
  },
  keypadRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: normalize(12),
  },
  keyWrapper: {
    width: normalize(76),
    height: normalize(76),
    borderRadius: normalize(38),
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyText: {
    fontSize: normalize(28),
    fontWeight: '600',
  },
  keyLetters: {
    fontSize: normalize(9),
    fontWeight: '500',
    marginTop: -2,
    letterSpacing: 1,
  },
  backspaceBtn: {
    width: normalize(36),
    height: normalize(28),
    borderRadius: normalize(8),
    alignItems: 'center',
    justifyContent: 'center',
  },
  forgotText: {
    color: appTheme.colors.success,
    fontSize: normalize(12),
    fontWeight: '700',
    letterSpacing: 1.5,
    marginTop: normalize(20),
    marginBottom: normalize(24),
  },
  biometricPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: normalize(16),
    paddingHorizontal: normalize(24),
    borderRadius: normalize(30),
    borderWidth: 1,
    gap: normalize(10),
  },
  biometricPillText: {
    fontSize: normalize(14),
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    bottom: normalize(20),
    width: '100%',
    gap: normalize(6),
  },
  footerText: {
    fontSize: normalize(10),
    fontWeight: '700',
    letterSpacing: 1,
  }
});
