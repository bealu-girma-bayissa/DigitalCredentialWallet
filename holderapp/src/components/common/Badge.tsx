import React from 'react';
import { StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';

import { appTheme } from '../../constants/design';

type BadgeTone = 'default' | 'success' | 'warning' | 'error' | 'info';

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

const toneMap: Record<BadgeTone, { bg: string; text: string; dot: string }> = {
  default: { bg: 'rgba(51, 62, 80, 0.06)', text: appTheme.colors.textMuted, dot: appTheme.colors.textSubtle },
  success: { bg: 'rgba(0, 154, 68, 0.08)', text: appTheme.colors.success, dot: appTheme.colors.success },
  warning: { bg: 'rgba(255, 183, 3, 0.08)', text: appTheme.colors.warning, dot: appTheme.colors.warning },
  error:   { bg: 'rgba(239, 51, 64, 0.08)', text: appTheme.colors.danger, dot: appTheme.colors.danger },
  info:    { bg: 'rgba(0, 109, 119, 0.08)', text: appTheme.colors.primary, dot: appTheme.colors.primary },
};

export const Badge: React.FC<BadgeProps> = ({ label, tone = 'default', style, textStyle }) => {
  const t = toneMap[tone];
  return (
    <View style={[styles.container, { backgroundColor: t.bg }, style]}>
      <View style={[styles.dot, { backgroundColor: t.dot }]} />
      <Text style={[styles.text, { color: t.text }, textStyle]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignSelf: 'flex-start',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  text: {
    fontSize: 10,
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyBody,
    letterSpacing: 0.2,
    textTransform: 'uppercase',
  },
});

export default Badge;
