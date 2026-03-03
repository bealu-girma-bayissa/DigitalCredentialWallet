import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  ViewStyle,
} from 'react-native';

import { appTheme } from '../../constants/design';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger';

export interface ButtonProps extends Omit<PressableProps, 'style'> {
  title: string;
  variant?: ButtonVariant;
  loading?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

const colorsByVariant: Record<ButtonVariant, { bg: string; border: string; text: string }> = {
  primary: {
    bg: appTheme.colors.primary,
    border: appTheme.colors.primary,
    text: '#ffffff',
  },
  secondary: {
    bg: appTheme.colors.surface,
    border: appTheme.colors.border,
    text: appTheme.colors.text,
  },
  outline: {
    bg: 'transparent',
    border: appTheme.colors.primary,
    text: appTheme.colors.primary,
  },
  danger: {
    bg: appTheme.colors.danger,
    border: appTheme.colors.danger,
    text: '#ffffff',
  },
};

export const Button: React.FC<ButtonProps> = ({
  title,
  variant = 'primary',
  loading = false,
  disabled,
  fullWidth = false,
  style,
  textStyle,
  ...pressableProps
}) => {
  const palette = colorsByVariant[variant];
  const isDisabled = Boolean(disabled || loading);

  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
          opacity: isDisabled ? 0.58 : 1,
          transform: [{ scale: pressed ? 0.985 : 1 }],
        },
        variant === 'primary' && styles.primaryShadow,
        fullWidth && styles.fullWidth,
        style,
      ]}
      {...pressableProps}>
      {loading ? (
        <ActivityIndicator color={palette.text} size="small" />
      ) : (
        <Text style={[styles.label, { color: palette.text }, textStyle]}>{title}</Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    minHeight: 46,
    minWidth: 124,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryShadow: {
    ...appTheme.shadow.soft,
  },
  fullWidth: {
    width: '100%',
  },
  label: {
    fontSize: appTheme.typography.size.body,
    fontWeight: appTheme.typography.weight.semibold,
    fontFamily: appTheme.typography.familyBody,
    letterSpacing: 0.2,
  },
});

export default Button;
