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

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';

export interface ButtonProps extends Omit<PressableProps, 'style'> {
  title: string;
  variant?: ButtonVariant;
  loading?: boolean;
  fullWidth?: boolean;
  size?: 'sm' | 'md' | 'lg';
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

const variantConfig: Record<ButtonVariant, { bg: string; border: string; text: string; pressedBg: string }> = {
  primary: {
    bg: appTheme.colors.primary,
    border: appTheme.colors.primary,
    text: '#ffffff',
    pressedBg: appTheme.colors.primaryDeep,
  },
  secondary: {
    bg: appTheme.colors.surface,
    border: appTheme.colors.border,
    text: appTheme.colors.text,
    pressedBg: appTheme.colors.primarySoft,
  },
  outline: {
    bg: 'transparent',
    border: appTheme.colors.primary,
    text: appTheme.colors.primary,
    pressedBg: appTheme.colors.primarySoft,
  },
  danger: {
    bg: appTheme.colors.danger,
    border: appTheme.colors.danger,
    text: '#ffffff',
    pressedBg: appTheme.colors.dangerSoft,
  },
  ghost: {
    bg: 'transparent',
    border: 'transparent',
    text: appTheme.colors.primary,
    pressedBg: appTheme.colors.primarySoft,
  },
};

const sizeConfig = {
  sm: { height: 38, paddingH: 14, fontSize: appTheme.typography.size.body },
  md: { height: 48, paddingH: 20, fontSize: appTheme.typography.size.bodyMd },
  lg: { height: 56, paddingH: 28, fontSize: appTheme.typography.size.bodyLg },
};

export const Button: React.FC<ButtonProps> = ({
  title,
  variant = 'primary',
  loading = false,
  disabled,
  fullWidth = false,
  size = 'md',
  style,
  textStyle,
  ...pressableProps
}) => {
  const cfg = variantConfig[variant];
  const sz = sizeConfig[size];
  const isDisabled = Boolean(disabled || loading);

  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: pressed ? cfg.pressedBg : cfg.bg,
          borderColor: cfg.border,
          height: sz.height,
          paddingHorizontal: sz.paddingH,
          opacity: isDisabled ? 0.52 : 1,
          transform: [{ scale: pressed ? 0.978 : 1 }],
        },
        variant === 'primary' && styles.primaryShadow,
        fullWidth && styles.fullWidth,
        style,
      ]}
      {...pressableProps}>
      {loading ? (
        <ActivityIndicator color={cfg.text} size="small" />
      ) : (
        <Text style={[styles.label, { color: cfg.text, fontSize: sz.fontSize }, textStyle]}>
          {title}
        </Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    minWidth: 100,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryShadow: {
    ...appTheme.shadow.colored,
  },
  fullWidth: {
    width: '100%',
  },
  label: {
    fontWeight: appTheme.typography.weight.semibold,
    fontFamily: appTheme.typography.familyBody,
    letterSpacing: 0.3,
  },
});

export default Button;
