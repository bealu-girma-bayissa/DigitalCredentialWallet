/**
 * PIN Setup Screen - Create secure PIN for local authentication
 * Redesigned to match the premium Local Authentication aesthetic
 */
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View, Image, Dimensions } from 'react-native';
import * as Haptics from 'expo-haptics';

import { appTheme, normalize } from '@/src/constants/design';
import { Button, FadeInSection, ScreenBackground } from '../../../components/common';
import { useAuth } from '../../../contexts/AuthContext';
import { useAppTheme } from '../../../hooks/useAppTheme';

const { height } = Dimensions.get('window');
const PIN_LENGTH = 6;

export default function PINSetupScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const { setupLocalAuth } = useAuth();
  
  const [step, setStep] = useState<'create' | 'confirm'>('create');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showBiometricSetup, setShowBiometricSetup] = useState(false);
  const [isBiometricAvailable, setIsBiometricAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState<string | null>(null);

  useEffect(() => {
    const checkBiometrics = async () => {
      const { biometricAvailable, biometricType } = useAuth(); // This might not work if I don't destructure properly
    };
    // Use values from context
  }, []);

  const { biometricAvailable, biometricType: type } = useAuth();

  const currentPin = step === 'create' ? pin : confirmPin;
  const setCurrentPin = step === 'create' ? setPin : setConfirmPin;

  const handleNumberPress = (num: string) => {
    if (currentPin.length < PIN_LENGTH && !isLoading) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const newPinValue = currentPin + num;
      setCurrentPin(newPinValue);
      setError('');
      
      if (newPinValue.length === PIN_LENGTH) {
        if (step === 'create') {
          // Move to confirmation step after a short delay for visual feedback
          setTimeout(() => {
            setStep('confirm');
          }, 300);
        } else {
          // Handle final submission
          handleSetupSubmit(newPinValue);
        }
      }
    }
  };

  const handleBackspace = () => {
    if (!isLoading) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setCurrentPin(currentPin.slice(0, -1));
      setError('');
    }
  };

  const handleSetupSubmit = async (finalPin: string) => {
    if (finalPin !== pin) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError('PINs do not match. Please try again.');
      // Keep confirmPin for a moment so dots show error, then reset
      setTimeout(() => {
        setConfirmPin('');
        setPin('');
        setStep('create');
      }, 1000);
      return;
    }

    setIsLoading(true);
    try {
      // Don't call setupLocalAuth yet if we want to show biometric step first
      // Or call it with biometric false, then update later.
      // Better: Store the pin, show biometric step, then call setupLocalAuth with both.
      if (biometricAvailable) {
        setShowBiometricSetup(true);
      } else {
        await setupLocalAuth(finalPin, false);
        Alert.alert(
          'Success!',
          'Your vault is now secured with a PIN.',
          [{ text: 'Continue', onPress: () => router.replace('/(tabs)') }]
        );
      }
    } catch (error) {
      console.error('[PINSetup] Error:', error);
      setError('Failed to setup PIN. Please try again.');
      setPin('');
      setConfirmPin('');
      setStep('create');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBiometricToggle = async (enable: boolean) => {
    setIsLoading(true);
    try {
      await setupLocalAuth(pin, enable);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        'Setup Complete!',
        `Your vault is now secured with a PIN and ${enable ? biometricType : 'no biometric'}.`,
        [{ text: 'Enter Vault', onPress: () => router.replace('/(tabs)') }]
      );
    } catch (error) {
      console.error('[PINSetup] Biometric setup error:', error);
      setError('Failed to complete setup. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderPinDots = () => (
    <View style={styles.dotsContainer}>
      {Array.from({ length: PIN_LENGTH }).map((_, i) => {
        const isFilled = i < currentPin.length;
        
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
        ['', '0', 'back'],
      ].map((row, rowIndex) => (
        <View key={rowIndex} style={styles.keypadRow}>
          {row.map((key) => {
            if (key === '') {
              return <View key="empty" style={styles.keyWrapper} />;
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
        {showBiometricSetup ? (
          <FadeInSection style={{ alignItems: 'center', width: '100%', paddingHorizontal: normalize(20) }}>
             <View style={[styles.biometricCard, { backgroundColor: theme.colors.surface }]}>
                <View style={[styles.biometricIconWrapper, { backgroundColor: theme.colors.primarySoft }]}>
                   <Ionicons 
                    name={biometricType?.toLowerCase().includes('face') ? 'scan' : 'finger-print'} 
                    size={normalize(50)} 
                    color={theme.colors.text} 
                   />
                </View>
                <Text style={[styles.title, { color: theme.colors.text, marginTop: normalize(20) }]}>
                    Enable {biometricType}
                </Text>
                <Text style={[styles.subtitle, { color: theme.colors.textSubtle, marginBottom: normalize(32) }]}>
                    USE YOUR {biometricType?.toUpperCase()} FOR QUICK AND SECURE ACCESS TO YOUR IDENTITY VAULT.
                </Text>
                
                <Button 
                    title={`Enable ${biometricType}`}
                    onPress={() => handleBiometricToggle(true)}
                    loading={isLoading}
                    variant="primary"
                    fullWidth
                    size="lg"
                />
                
                <TouchableOpacity 
                    onPress={() => handleBiometricToggle(false)}
                    style={{ marginTop: normalize(20) }}
                    disabled={isLoading}
                >
                    <Text style={[styles.actionLinkText, { color: theme.colors.textMuted }]}>
                        SKIP FOR NOW
                    </Text>
                </TouchableOpacity>
             </View>
          </FadeInSection>
        ) : (
          <>
            <FadeInSection style={{ alignItems: 'center' }}>
                <View style={[styles.logoOuter, theme.shadows.premium, { backgroundColor: theme.colors.surface }]}>
                    <View style={[styles.logoInner, { backgroundColor: theme.colors.primarySoft }]}>
                        <Image source={require('../../../../assets/images/icon.png')} style={styles.logoImage} resizeMode="contain" />
                    </View>
                </View>
                
                <Text style={[styles.title, { color: theme.colors.text }]}>
                    {step === 'create' ? 'Create Your PIN' : 'Confirm Your PIN'}
                </Text>
                <Text style={[styles.subtitle, { color: theme.colors.textSubtle }]}>
                    {step === 'create' ? 'SECURE YOUR VAULT WITH A 6-DIGIT PIN' : 'ENTER YOUR PIN AGAIN TO CONFIRM'}
                </Text>
                
                {renderPinDots()}
                {error ? <Text style={styles.errorText}>{error}</Text> : null}
            </FadeInSection>
    
            <FadeInSection delay={100} style={{ alignItems: 'center' }}>
                {renderKeypad()}
    
                <TouchableOpacity 
                    onPress={() => step === 'confirm' ? setStep('create') : router.back()} 
                    activeOpacity={0.7}
                    style={{ marginTop: normalize(20) }}
                >
                    <Text style={styles.actionLinkText}>
                        {step === 'confirm' ? 'GO BACK TO CREATE' : 'CANCEL SETUP'}
                    </Text>
                </TouchableOpacity>
            </FadeInSection>
          </>
        )}
      </View>

      <View style={styles.footer}>
          <Ionicons name="lock-closed" size={12} color={theme.colors.textMuted} />
          <Text style={[styles.footerText, { color: theme.colors.textMuted }]}>END-TO-END ENCRYPTED SOVEREIGN SETUP</Text>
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
    textAlign: 'center',
  },
  subtitle: {
    fontSize: normalize(11),
    fontWeight: '600',
    letterSpacing: 1.5,
    textAlign: 'center',
    paddingHorizontal: normalize(20),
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
  actionLinkText: {
    color: appTheme.colors.success,
    fontSize: normalize(12),
    fontWeight: '700',
    letterSpacing: 1.5,
    marginVertical: normalize(10),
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
  },
  biometricCard: {
    width: '100%',
    padding: normalize(32),
    borderRadius: normalize(32),
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  biometricIconWrapper: {
    width: normalize(100),
    height: normalize(100),
    borderRadius: normalize(50),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: normalize(16),
  },
});
