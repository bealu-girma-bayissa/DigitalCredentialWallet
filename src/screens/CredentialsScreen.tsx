import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Badge, Button } from '../components/common';
import FadeInSection from '../components/common/FadeInSection';
import { appTheme } from '../constants/design';

const credentials = [
  { id: '1', title: 'Government ID', issuer: 'National Authority', status: 'Verified' as const },
  { id: '2', title: 'Driver License', issuer: 'National Authority', status: 'Verified' as const },
  { id: '3', title: 'Employment Proof', issuer: 'Acme Inc', status: 'Verified' as const },
  { id: '4', title: 'University Degree', issuer: 'AAU', status: 'Pending' as const },
];

export default function CredentialsScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: appTheme.colors.background }}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <FadeInSection>
          <Text style={styles.title}>Credentials</Text>
          <Text style={styles.subtitle}>Trusted records with verifiable status and issuer details.</Text>
        </FadeInSection>

        {credentials.map((item, index) => (
          <FadeInSection key={item.id}>
            <View style={styles.card}>
              <View style={styles.header}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Badge label={item.status} tone={item.status === 'Verified' ? 'success' : 'warning'} />
              </View>
              <Text style={styles.issuer}>Issued by: {item.issuer}</Text>
              <Button title="View Details" variant="outline" />
            </View>
          </FadeInSection>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: appTheme.spacing.screenH,
    paddingTop: appTheme.spacing.screenTop,
    paddingBottom: 132,
    gap: 12,
  },
  title: {
    fontSize: appTheme.typography.size.hero,
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyHeading,
  },
  subtitle: {
    marginTop: 4,
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.textMuted,
    fontFamily: appTheme.typography.familyBody,
    marginBottom: appTheme.spacing.sm,
  },
  card: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.xl,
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
    gap: 8,
  },
  cardTitle: {
    flex: 1,
    fontSize: appTheme.typography.size.bodyLg,
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyHeading,
  },
  issuer: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
  },
});
