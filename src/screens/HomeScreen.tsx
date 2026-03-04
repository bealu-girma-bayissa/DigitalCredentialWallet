import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { Badge, Button, FadeInSection, ScreenBackground } from '../components/common';
import ActivityItem from '../components/home/ActivityItem';
import QuickActionCard from '../components/home/QuickActionCard';
import { appTheme } from '../constants/design';

const activities = [
  { id: '1', title: 'Credential Verified', date: 'Today', status: 'Completed' as const },
  { id: '2', title: 'Wallet Backup', date: 'Yesterday', status: 'Completed' as const },
  { id: '3', title: 'Credential Share Request', date: '2 days ago', status: 'Pending' as const },
];

export default function HomeScreen() {
  const router = useRouter();

  return (
    <ScreenBackground>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <FadeInSection>
          <Text style={styles.eyebrow}>Identity Hub</Text>
          <Text style={styles.title}>VC Wallet</Text>
          <Text style={styles.subtitle}>Manage credentials and identity with privacy-first controls.</Text>
        </FadeInSection>

        <FadeInSection delay={40} style={styles.statusCard}>
          <View style={styles.statusRow}>
            <View style={styles.statusHeader}>
              <Ionicons name="shield-checkmark" size={24} color={appTheme.colors.primary} />
              <Text style={styles.statusTitle}>Wallet Status</Text>
            </View>
            <Badge label="Active" tone="success" />
          </View>
          <Text style={styles.statusText}>Last sync: just now</Text>
        </FadeInSection>

        <FadeInSection delay={80} style={styles.actions}>
          <QuickActionCard
            title="Add"
            subtitle="New credential"
            onPress={() => router.push('/(tabs)/credentials')}
          />
          <QuickActionCard
            title="Share"
            subtitle="Send credential"
            onPress={() => router.push('/share')}
          />
        </FadeInSection>

        <FadeInSection delay={120}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
          </View>
          <View style={styles.row}>
            <Button
              title="View Credentials"
              style={styles.button}
              onPress={() => router.push('/(tabs)/credentials')}
            />
            <Button 
              title="Explore" 
              variant="secondary" 
              style={styles.button}
              onPress={() => router.push('/(tabs)/explore')}
            />
          </View>
        </FadeInSection>

        <FadeInSection delay={160}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
          </View>
          <View style={styles.list}>
            {activities.map((item, index) => (
              <ActivityItem
                key={item.id}
                title={item.title}
                date={item.date}
                status={item.status}
                border={index < activities.length - 1}
              />
            ))}
          </View>
        </FadeInSection>
      </ScrollView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: appTheme.spacing.screenH,
    paddingTop: appTheme.spacing.screenTop,
    paddingBottom: 132,
    gap: appTheme.spacing.lg,
  },
  eyebrow: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.primary,
    fontWeight: appTheme.typography.weight.semibold,
    fontFamily: appTheme.typography.familyBody,
    textTransform: 'uppercase',
    letterSpacing: 0.9,
  },
  title: {
    marginTop: 2,
    fontSize: appTheme.typography.size.hero,
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.text,
  },
  subtitle: {
    marginTop: 4,
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.textMuted,
    fontFamily: appTheme.typography.familyBody,
  },
  statusCard: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.xl,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    padding: appTheme.spacing.lg,
    gap: appTheme.spacing.sm,
    ...appTheme.shadow.strong,
  },
  authCard: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.xl,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    padding: appTheme.spacing.lg,
    gap: appTheme.spacing.md,
    ...appTheme.shadow.soft,
  },
  authHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  authTitle: {
    fontSize: appTheme.typography.size.bodyLg,
    fontWeight: appTheme.typography.weight.semibold,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.text,
  },
  authActions: {
    flexDirection: 'row',
    gap: 10,
  },
  authButton: {
    flex: 1,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusTitle: {
    fontSize: appTheme.typography.size.title,
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.text,
  },
  statusText: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  sectionHeader: {
    marginBottom: appTheme.spacing.sm,
  },
  sectionTitle: {
    fontSize: appTheme.typography.size.title,
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.text,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    flex: 1,
  },
  list: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.xl,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    overflow: 'hidden',
    ...appTheme.shadow.soft,
  },
});
