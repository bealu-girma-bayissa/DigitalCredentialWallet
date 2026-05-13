import React, { useRef, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { appTheme, normalize } from '@/src/constants/design';

interface OTPInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  error?: boolean;
  disabled?: boolean;
}

export function OTPInput({
  value,
  onChange,
  length = 6,
  error = false,
  disabled = false,
}: OTPInputProps) {
  const inputRef = useRef<TextInput>(null);
  const digits = value.split('');

  const handlePress = () => {
    if (!disabled) {
      inputRef.current?.focus();
    }
  };

  const handleChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '');
    if (cleaned.length <= length) {
      if (cleaned.length > value.length) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      onChange(cleaned);
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPress={handlePress}
      style={styles.container}
    >
      <View style={styles.boxesContainer}>
        {Array.from({ length }).map((_, i) => {
          const isFocused = value.length === i;
          const digit = digits[i];
          const hasDigit = digit !== undefined;

          return (
            <View
              key={i}
              style={[
                styles.box,
                isFocused && styles.boxFocused,
                error && styles.boxError,
                hasDigit && styles.boxFilled,
              ]}
            >
              {isFocused && !disabled && (
                <View style={styles.cursor} />
              )}
              {hasDigit ? (
                <Text style={styles.digitText}>{digit}</Text>
              ) : (
                <View style={styles.placeholderDot} />
              )}
            </View>
          );
        })}
      </View>

      <TextInput
        ref={inputRef}
        style={styles.hiddenInput}
        value={value}
        onChangeText={handleChange}
        keyboardType="number-pad"
        maxLength={length}
        autoFocus
        editable={!disabled}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingVertical: normalize(20),
  },
  boxesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  box: {
    width: normalize(48),
    height: normalize(56),
    borderRadius: normalize(16),
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  boxFocused: {
    borderColor: appTheme.colors.accent,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: appTheme.colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 5,
  },
  boxError: {
    borderColor: appTheme.colors.danger,
    backgroundColor: 'rgba(225, 29, 72, 0.1)',
  },
  boxFilled: {
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  digitText: {
    fontSize: normalize(24),
    fontWeight: '700',
    color: '#fff',
    fontFamily: appTheme.typography.familyBody,
  },
  placeholderDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  cursor: {
    position: 'absolute',
    width: 2,
    height: 24,
    backgroundColor: appTheme.colors.accent,
    borderRadius: 1,
  },
  hiddenInput: {
    position: 'absolute',
    width: 0,
    height: 0,
    opacity: 0,
  },
});
