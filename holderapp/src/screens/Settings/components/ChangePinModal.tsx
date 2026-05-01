import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, Modal, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { appTheme } from '../../../constants/design';
import { useAppTheme } from '../../../hooks/useAppTheme';
import * as LocalAuth from '../../../services/auth/localAuth';

interface ChangePinModalProps {
  visible: boolean;
  onClose: () => void;
}

const PIN_LENGTH = 6;

export function ChangePinModal({ visible, onClose }: ChangePinModalProps) {
  const theme = useAppTheme();
  const [step, setStep] = useState<'current' | 'new' | 'confirm'>('current');
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const getCurrentStepPin = () => {
    if (step === 'current') return currentPin;
    if (step === 'new') return newPin;
    return confirmPin;
  };

  const setCurrentStepPin = (value: string) => {
    if (step === 'current') setCurrentPin(value);
    else if (step === 'new') setNewPin(value);
    else setConfirmPin(value);
  };

  const reset = () => {
    setStep('current');
    setCurrentPin('');
    setNewPin('');
    setConfirmPin('');
    setError('');
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleNumberPress = (num: string) => {
    const pin = getCurrentStepPin();
    if (pin.length < PIN_LENGTH && !isLoading) {
      const newPinValue = pin + num;
      setCurrentStepPin(newPinValue);
      setError('');
      
      if (newPinValue.length === PIN_LENGTH) {
        setTimeout(() => handleStepComplete(newPinValue), 300);
      }
    }
  };

  const handleBackspace = () => {
    if (!isLoading) {
      const pin = getCurrentStepPin();
      setCurrentStepPin(pin.slice(0, -1));
      setError('');
    }
  };

  const handleStepComplete = async (pinValue: string) => {
    if (step === 'current') {
      // Verify current PIN
      setIsLoading(true);
      try {
        const isValid = await LocalAuth.verifyPIN(pinValue);
        if (isValid) {
          setStep('new');
        } else {
          setError('Incorrect PIN. Please try again.');
          setCurrentPin('');
        }
      } catch (error) {
        setError(error instanceof Error ? error.message : 'Failed to verify PIN');
        setCurrentPin('');
      } finally {
        setIsLoading(false);
      }
    } else if (step === 'new') {
      // Move to confirm step
      setStep('confirm');
    } else {
      // Confirm and change PIN
      if (pinValue !== newPin) {
        setError('PINs do not match. Please try again.');
        setTimeout(() => {
          setConfirmPin('');
          setNewPin('');
          setStep('new');
        }, 1000);
        return;
      }

      setIsLoading(true);
      try {
        await LocalAuth.changePIN(currentPin, newPin);
        Alert.alert('Success', 'Your PIN has been updated successfully!');
        handleClose();
      } catch (error) {
        setError(error instanceof Error ? error.message : 'Failed to change PIN');
        reset();
      } finally {
        setIsLoading(false);
      }
    }
  };

  const getStepTitle = () => {
    if (step === 'current') return 'Enter Current PIN';
    if (step === 'new') return 'Enter New PIN';
    return 'Confirm New PIN';
  };

  const getStepSubtitle = () => {
    if (step === 'current') return 'VERIFY YOUR IDENTITY';
    if (step === 'new') return 'CREATE YOUR NEW 6-DIGIT PIN';
    return 'ENTER YOUR NEW PIN AGAIN';
  };

  const renderPinDots = () => {
    const pin = getCurrentStepPin();
    return (
      <View style={localStyles.dotsContainer}>
        {Array.from({ length: PIN_LENGTH }).map((_, i) => (
          <View
            key={i}
            style={[
              localStyles.dot,
              {
                backgroundColor: i < pin.length ? appTheme.colors.accent : 'rgba(255,255,255,0.2)',
                borderWidth: 2,
                borderColor: error ? appTheme.colors.danger : i < pin.length ? appTheme.colors.accent : 'rgba(255,255,255,0.3)',
              }
            ]}
          />
        ))}
      </View>
    );
  };

  const renderKeypad = () => (
    <View style={localStyles.keypadContainer}>
      {[
        ['1', '2', '3'],
        ['4', '5', '6'],
        ['7', '8', '9'],
        ['', '0', 'back'],
      ].map((row, rowIndex) => (
        <View key={rowIndex} style={localStyles.keypadRow}>
          {row.map((key) => {
            if (key === '') {
              return <View key="empty" style={localStyles.keyWrapper} />;
            }
            if (key === 'back') {
              return (
                <TouchableOpacity
                  key="back"
                  onPress={handleBackspace}
                  disabled={isLoading}
                  style={localStyles.keyWrapper}
                  activeOpacity={0.7}
                >
                  <View style={localStyles.backspaceBtn}>
                    <Ionicons name="backspace-outline" size={28} color="#fff" />
                  </View>
                </TouchableOpacity>
              );
            }
            return (
              <TouchableOpacity
                key={key}
                onPress={() => handleNumberPress(key)}
                disabled={isLoading}
                style={[localStyles.keyWrapper, localStyles.keyButton]}
                activeOpacity={0.7}
              >
                <Text style={localStyles.keyText}>{key}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ))}
    </View>
  );

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={localStyles.overlay}>
        <View style={[localStyles.content, { backgroundColor: theme.colors.primary }]}>
          <TouchableOpacity onPress={handleClose} style={localStyles.closeBtn}>
            <Ionicons name="close" size={28} color="#fff" />
          </TouchableOpacity>

          <View style={localStyles.header}>
            <View style={localStyles.iconBox}>
              <Ionicons name="key" size={40} color={appTheme.colors.accent} />
            </View>
            <Text style={localStyles.title}>{getStepTitle()}</Text>
            <Text style={localStyles.subtitle}>{getStepSubtitle()}</Text>
            
            {renderPinDots()}
            {error && (
              <Text style={localStyles.errorText}>{error}</Text>
            )}
          </View>

          {renderKeypad()}

          {step !== 'current' && (
            <TouchableOpacity
              onPress={() => {
                if (step === 'new') {
                  setNewPin('');
                  setStep('current');
                } else {
                  setConfirmPin('');
                  setStep('new');
                }
              }}
              disabled={isLoading}
              style={localStyles.backButton}
              activeOpacity={0.7}
            >
              <Text style={localStyles.backButtonText}>Go Back</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  );
}

const localStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    width: '90%',
    maxWidth: 400,
    borderRadius: 24,
    padding: 32,
    paddingBottom: Platform.OS === 'ios' ? 48 : 32,
  },
  closeBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  iconBox: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 1.5,
    textAlign: 'center',
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 32,
    marginBottom: 16,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  errorText: {
    color: appTheme.colors.danger,
    fontSize: 14,
    marginTop: 8,
    fontWeight: '600',
    textAlign: 'center',
  },
  keypadContainer: {
    width: '100%',
    maxWidth: 320,
    alignSelf: 'center',
  },
  keypadRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  keyWrapper: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyButton: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  keyText: {
    fontSize: 28,
    fontWeight: '600',
    color: '#fff',
  },
  backspaceBtn: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButton: {
    marginTop: 20,
    paddingVertical: 12,
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 14,
    color: appTheme.colors.accent,
    fontWeight: '600',
  },
});
