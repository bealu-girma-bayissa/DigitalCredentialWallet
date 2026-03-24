import { Ionicons } from '@expo/vector-icons';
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
  /** Optional Ionicons icon name to display before the label */
  icon?: keyof typeof Ionicons.glyphMap;
}

const variantConfig: Record<ButtonVariant, { bg: string; border: string; text: string; pressedBg: string }> = {
  primary: {
    bg: appTheme.colors.primary,
    border: appTheme.colors.primary,
    text: '#ffffff',    pressedBg: appTheme.colors.primaryDeep,
  },
  secondary: {
    bg: appTheme.colors.accent,
    border: appTheme.colors.accent,
    text: appTheme.colors.text,
    pressedBg: appTheme.colors.accentBright,
  },
  outline: {
    bg: 'transparent',    border: appTheme.colors.primary,
    text: appTheme.colors.primary,
    pressedBg: appTheme.colors.primarySoft,
  },
  danger: {
    bg: appTheme.colors.danger,    border: appTheme.colors.danger,    text: '#ffffff',    pressedBg: appTheme.colors.dangerSoft,
  },
  ghost: {
    bg: 'transparent',    border: 'transparent',    text: appTheme.colors.primary,
    pressedBg: appTheme.colors.primarySoft,
  },
};

const sizeConfig = {
  sm: { height: 40, paddingH: 16, fontSize: appTheme.typography.size.body },
  md: { height: 52, paddingH: 24, fontSize: appTheme.typography.size.bodyMd },
  lg: { height: 60, paddingH: 32, fontSize: appTheme.typography.size.bodyLg },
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
  icon,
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
          opacity: isDisabled ? 0.6 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        variant === 'primary' && styles.primaryShadow,
        fullWidth && styles.fullWidth,
        style,
      ]}
      {...pressableProps}>
      {loading ? (
        <ActivityIndicator color={cfg.text} size="small" />
      ) : (
        <>
          {icon ? (
            <Ionicons
              name={icon}
              size={sz.fontSize + 2}
              color={cfg.text}
              style={{ marginRight: 6 }}
            />
          ) : null}
          <Text
            style={[
              styles.text,
              {
                color: cfg.text,
                fontSize: sz.fontSize,
                fontWeight: variant === 'primary' ? appTheme.typography.weight.bold : appTheme.typography.weight.semibold,
              },
              textStyle,
            ]}>
            {title}
          </Text>
        </>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',    justifyContent: 'center',
    borderRadius: appTheme.radius.md,
    borderWidth: 1.5,
  },
  fullWidth: {
    width: '100%',
  },
  text: {
    fontFamily: appTheme.typography.familyBody,
    textAlign: 'center',    letterSpacing: 0.2,
  },
  primaryShadow: {
    ...appTheme.shadow.soft,
  },
});

export default Button;
