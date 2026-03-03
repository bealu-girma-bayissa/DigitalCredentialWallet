import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { appTheme } from '../../constants/design';

interface QuickActionCardProps {
  title: string;
  subtitle: string;
  onPress?: () => void;
}

export default function QuickActionCard({ title, subtitle, onPress }: QuickActionCardProps) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.dot} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    padding: appTheme.spacing.lg,
    gap: 6,
    ...appTheme.shadow.soft,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: appTheme.radius.pill,
    backgroundColor: appTheme.colors.primary,
  },
  title: {
    fontSize: appTheme.typography.size.bodyLg,
    fontWeight: appTheme.typography.weight.semibold,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.text,
  },
  subtitle: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
  },
});
