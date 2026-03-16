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
  default: { bg: 'rgba(44, 62, 80, 0.08)', text: '#2C3E50', dot: '#6B7C93' },
  success: { bg: 'rgba(15, 157, 106, 0.10)', text: '#0A7A52', dot: '#0F9D6A' },
  warning: { bg: 'rgba(224, 123, 0, 0.10)', text: '#B86500', dot: '#E07B00' },
  error:   { bg: 'rgba(217, 48, 37, 0.10)', text: '#B02419', dot: '#D93025' },
  info:    { bg: 'rgba(26, 111, 232, 0.10)', text: '#1258C4', dot: '#1A6FE8' },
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
    borderRadius: appTheme.radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  text: {
    fontSize: appTheme.typography.size.caption,
    fontWeight: appTheme.typography.weight.semibold,
    fontFamily: appTheme.typography.familyBody,
    letterSpacing: 0.3,
  },
});

export default Badge;
