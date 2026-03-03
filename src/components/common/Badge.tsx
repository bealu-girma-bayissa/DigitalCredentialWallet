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

const toneStyles: Record<BadgeTone, { bg: string; border: string; text: string }> = {
  default: { bg: 'rgba(48, 70, 95, 0.1)', border: 'rgba(48, 70, 95, 0.25)', text: '#30465F' },
  success: { bg: 'rgba(20, 125, 82, 0.12)', border: 'rgba(20, 125, 82, 0.25)', text: '#106445' },
  warning: { bg: 'rgba(157, 103, 6, 0.12)', border: 'rgba(157, 103, 6, 0.3)', text: '#7F5305' },
  error: { bg: 'rgba(180, 35, 24, 0.1)', border: 'rgba(180, 35, 24, 0.3)', text: '#A4322A' },
  info: { bg: 'rgba(0, 109, 204, 0.1)', border: 'rgba(0, 109, 204, 0.3)', text: '#005FAA' },
};

export const Badge: React.FC<BadgeProps> = ({ label, tone = 'default', style, textStyle }) => {
  const colors = toneStyles[tone];

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.bg,
          borderColor: colors.border,
        },
        style,
      ]}>
      <Text style={[styles.text, { color: colors.text }, textStyle]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignSelf: 'flex-start',
    borderRadius: appTheme.radius.pill,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  text: {
    fontSize: appTheme.typography.size.caption,
    fontWeight: appTheme.typography.weight.semibold,
    fontFamily: appTheme.typography.familyBody,
    letterSpacing: 0.2,
  },
});

export default Badge;
