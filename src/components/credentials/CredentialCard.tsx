import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { appTheme } from '../../constants/design';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';

interface CredentialCardProps {
  title: string;
  issuer: string;
  status: 'Verified' | 'Pending';
  onView?: () => void;
}

export default function CredentialCard({ title, issuer, status, onView }: CredentialCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <Badge label={status} tone={status === 'Verified' ? 'success' : 'warning'} />
      </View>
      <Text style={styles.issuer}>Issued by: {issuer}</Text>
      <Button title="View Details" variant="outline" onPress={onView} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    padding: appTheme.spacing.lg,
    gap: 12,
    ...appTheme.shadow.soft,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    flex: 1,
    fontSize: appTheme.typography.size.bodyLg,
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.text,
  },
  issuer: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
  },
});
