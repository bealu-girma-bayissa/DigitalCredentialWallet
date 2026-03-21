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
  const isNationalId = title.toLowerCase().includes('national id') || title.toLowerCase().includes('fayda');

  return (
    <View style={styles.card}>
      {isNationalId && (
        <View style={styles.flagStripes}>
          <View style={[styles.flagStripe, { backgroundColor: '#009A44' }]} />
          <View style={[styles.flagStripe, { backgroundColor: '#FEDD00' }]} />
          <View style={[styles.flagStripe, { backgroundColor: '#EF3340' }]} />
        </View>
      )}
      <View style={styles.cardContent}>
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          <Badge 
            label={status === 'Verified' ? 'VERIFIED' : 'PENDING'} 
            tone={status === 'Verified' ? 'success' : 'warning'} 
          />
        </View>
        <Text style={styles.issuer}>Issued by: {issuer}</Text>
        <Button title="View Details" variant="outline" size="sm" onPress={onView} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.xl,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    overflow: 'hidden',
    ...appTheme.shadow.soft,
  },
  flagStripes: {
    height: 4,
    flexDirection: 'row',
  },
  flagStripe: {
    flex: 1,
  },
  cardContent: {
    padding: appTheme.spacing.lg,
    gap: 12,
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
