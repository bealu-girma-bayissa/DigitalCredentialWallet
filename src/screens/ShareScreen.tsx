import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { appTheme } from '../constants/design';

export default function ShareScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Ionicons name="mail-outline" size={54} color={appTheme.colors.primary} />
        <Text style={styles.title}>Share by Email</Text>
        <Text style={styles.subtitle}>Use email to send your document securely to a verifier.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appTheme.colors.background,
    padding: appTheme.spacing.screenH,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.xl,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    padding: appTheme.spacing.xxl,
    alignItems: 'center',
    gap: 12,
    ...appTheme.shadow.soft,
  },
  title: {
    fontSize: appTheme.typography.size.title,
    color: appTheme.colors.text,
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyHeading,
  },
  subtitle: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.textMuted,
    textAlign: 'center',
    fontFamily: appTheme.typography.familyBody,
  },
});
