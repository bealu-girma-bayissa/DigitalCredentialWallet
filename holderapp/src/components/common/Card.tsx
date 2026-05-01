import React from 'react';
import { StyleProp, StyleSheet, View, ViewProps, ViewStyle } from 'react-native';

import { appTheme } from '../../constants/design';

interface CardProps extends ViewProps {
  style?: StyleProp<ViewStyle>;
  elevated?: boolean;
}

export default function Card({ style, children, elevated = false, ...props }: CardProps) {
  return (
    <View style={[styles.card, elevated && styles.elevated, style]} {...props}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.xl,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    padding: appTheme.spacing.lg,
    ...appTheme.shadows.soft,
  },
  elevated: {
    ...appTheme.shadows.premium,
    borderColor: 'transparent',
  },
});
