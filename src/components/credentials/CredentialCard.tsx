import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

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
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 14,
    gap: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
  },
  issuer: {
    fontSize: 13,
    color: '#64748b',
  },
});
