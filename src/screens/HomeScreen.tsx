import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Badge, EmptyState, FadeInSection, ScreenBackground, SkeletonLoader } from '../components/common';
import { appTheme } from '../constants/design';
import { useAuth } from '../contexts/AuthContext';
import { Activity, activityService } from '../services/activityService';
import type { Credential, CredentialRequest } from '../services/api/types';
import { credentialRequestService } from '../services/credentialRequestService';
import { credentialService } from '../services/credentialService';
import { getStatusAccentColor, isShareable } from '../utils/uiHelpers';

function getCredentialIcon(type: string): keyof typeof Ionicons.glyphMap {
  const t = type.toLowerCase();
  if (t.includes('government') || t.includes('national id')) return 'shield-checkmark';
  if (t.includes('driver') || t.includes('license')) return 'car';
  if (t.includes('passport')) return 'document';
  if (t.includes('birth')) return 'person';
  if (t.includes('employment')) return 'briefcase';
  if (t.includes('salary')) return 'cash';
  if (t.includes('degree') || t.includes('university')) return 'school';
  if (t.includes('diploma')) return 'ribbon';
  if (t.includes('certificate') || t.includes('transcript')) return 'checkmark-circle';
  if (t.includes('bank') || t.includes('account')) return 'card';
  if (t.includes('credit')) return 'wallet';
  if (t.includes('health') || t.includes('insurance')) return 'medical';
  if (t.includes('vaccination')) return 'shield';
  return 'document-text';
}

interface StatCardProps {
  label: string;
  value: number;
  iconName: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  bgColor: string;
}

function StatCard({ label, value, iconName, iconColor, bgColor }: StatCardProps) {
  return (
    <View style={statStyles.card}>
      <View style={[statStyles.iconWrap, { backgroundColor: bgColor }]}>
        <Ionicons name={iconName} size={20} color={iconColor} />
      </View>
      <Text style={statStyles.value}>{value}</Text>
      <Text style={statStyles.label}>{label}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.xl,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    paddingVertical: 16,
    paddingHorizontal: 10,
    alignItems: 'center',
    gap: 6,
    ...appTheme.shadow.soft,
  },
  iconWrap: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
  },
  value: {
    fontSize: appTheme.typography.size.titleLg,
    fontWeight: appTheme.typography.weight.heavy,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.text,
  },
  label: {
    fontSize: appTheme.typography.size.caption,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textSubtle,
    textAlign: 'center',
  },
});

export default function HomeScreen() {
  const router = useRouter();
  const { authState } = useAuth();
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [pendingRequests, setPendingRequests] = useState<CredentialRequest[]>([]);
  const [recentActivities, setRecentActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useFocusEffect(
    React.useCallback(() => { loadAll(); }, [])
  );

  const loadAll = async () => {
    setIsLoading(true);
    try {
      const [creds, requests, activities] = await Promise.allSettled([
        credentialService.listCredentials(),
        credentialRequestService.listRequests(),
        activityService.getRecentActivities(5),
      ]);
      setCredentials(creds.status === 'fulfilled' && Array.isArray(creds.value) ? creds.value.slice(0, 3) : []);
      setPendingRequests(requests.status === 'fulfilled' && Array.isArray(requests.value) ? requests.value : []);
      setRecentActivities(activities.status === 'fulfilled' ? activities.value : []);
    } finally {
      setIsLoading(false);
    }
  };

  const activeCount = credentials.filter((c) => c.status === 'active').length;
  const userName = authState.user?.fullName || 'User';
  const firstName = userName.split(' ')[0];

  return (
    <ScreenBackground>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* Hero banner */}
        <FadeInSection>
          <View style={styles.heroBanner}>
            <View style={styles.heroLeft}>
              <Text style={styles.heroGreeting}>Good day,</Text>
              <Text style={styles.heroName}>{firstName}</Text>
              <Text style={styles.heroSub}>Your wallet is secure</Text>
            </View>
            <TouchableOpacity style={styles.avatarWrap} onPress={() => router.push('/(tabs)/settings')}>
              {authState.user?.profilePicture ? (
                <Image source={{ uri: authState.user.profilePicture }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarInitial}>{firstName.charAt(0).toUpperCase()}</Text>
                </View>
              )}
              <View style={styles.verifiedDot} />
            </TouchableOpacity>
          </View>
        </FadeInSection>

        {/* Stats */}
        <FadeInSection delay={60}>
          <View style={styles.statsRow}>
            <StatCard label="Total" value={credentials.length} iconName="id-card-outline" iconColor={appTheme.colors.primary} bgColor={appTheme.colors.primarySoft} />
            <StatCard label="Active" value={activeCount} iconName="checkmark-circle-outline" iconColor={appTheme.colors.success} bgColor={appTheme.colors.successSoft} />
            <StatCard label="Pending" value={pendingRequests.length} iconName="time-outline" iconColor={appTheme.colors.warning} bgColor={appTheme.colors.warningSoft} />
          </View>
        </FadeInSection>

        {/* CTA */}
        <FadeInSection delay={80}>
          <TouchableOpacity style={styles.ctaButton} activeOpacity={0.85} onPress={() => router.push('/(tabs)/credentials')}>
            <View style={styles.ctaIconWrap}>
              <Ionicons name="add" size={22} color={appTheme.colors.primary} />
            </View>
            <View style={styles.ctaText}>
              <Text style={styles.ctaTitle}>Request New Credential</Text>
              <Text style={styles.ctaSub}>Add to your wallet</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={appTheme.colors.primary} />
          </TouchableOpacity>
        </FadeInSection>

        {/* Credentials */}
        <FadeInSection delay={120}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>My Credentials</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/credentials')}>
              <Text style={styles.sectionLink}>See all</Text>
            </TouchableOpacity>
          </View>
          {isLoading ? (
            <View style={styles.list}>
              {[0, 1, 2].map((i) => <SkeletonLoader key={i} width="100%" height={76} borderRadius={appTheme.radius.xl} />)}
            </View>
          ) : credentials.length === 0 ? (
            <EmptyState icon="id-card-outline" title="No credentials yet" subtitle="Request your first credential to get started" actionLabel="Request Credential" onAction={() => router.push('/(tabs)/credentials')} />
          ) : (
            <View style={styles.list}>
              {credentials.map((credential) => {
                const typeName = credential.credential_type_name ?? credential.credential_type;
                const accentColor = getStatusAccentColor(credential.status);
                const shareable = isShareable(credential.status);
                return (
                  <TouchableOpacity key={credential.id} style={styles.credCard} activeOpacity={0.82} onPress={() => router.push('/(tabs)/credentials')}>
                    <View style={[styles.accentStrip, { backgroundColor: accentColor }]} />
                    <View style={styles.credCardInner}>
                      <View style={[styles.credIconWrap, { backgroundColor: appTheme.colors.primarySoft }]}>
                        <Ionicons name={getCredentialIcon(typeName)} size={24} color={appTheme.colors.primary} />
                      </View>
                      <View style={styles.credInfo}>
                        <Text style={styles.credType} numberOfLines={1}>{typeName}</Text>
                        <Text style={styles.credIssuer} numberOfLines={1}>{credential.organization_name ?? 'Unknown issuer'}</Text>
                      </View>
                      <View style={styles.credRight}>
                        <Badge label={credential.status.toUpperCase()} tone={credential.status === 'active' ? 'success' : 'error'} />
                        {!shareable && (
                          <View style={styles.notShareable}>
                            <Ionicons name="ban-outline" size={11} color={appTheme.colors.textSubtle} />
                            <Text style={styles.notShareableText}>Not shareable</Text>
                          </View>
                        )}
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </FadeInSection>

        {/* Activity */}
        <FadeInSection delay={160}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/activity')}>
              <Text style={styles.sectionLink}>See all</Text>
            </TouchableOpacity>
          </View>
          {recentActivities.length === 0 ? (
            <View style={styles.emptyActivity}>
              <Ionicons name="pulse-outline" size={20} color={appTheme.colors.textSubtle} />
              <Text style={styles.emptyActivityText}>No recent activity</Text>
            </View>
          ) : (
            <View style={styles.activityList}>
              {recentActivities.map((activity, idx) => (
                <View key={activity.id} style={[styles.activityItem, idx === recentActivities.length - 1 && { borderBottomWidth: 0 }]}>
                  <View style={styles.activityIcon}>
                    <Ionicons name={activityService.getActivityIcon(activity.type)} size={16} color={appTheme.colors.primary} />
                  </View>
                  <View style={styles.activityContent}>
                    <Text style={styles.activityTitle} numberOfLines={1}>{activity.title}</Text>
                    <Text style={styles.activityTime}>{activityService.formatTimeAgo(activity.timestamp)}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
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
    gap: appTheme.spacing.xl,
  },

  // Hero banner
  heroBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: appTheme.colors.primary,
    borderRadius: appTheme.radius.xxl,
    padding: 22,
    ...appTheme.shadow.colored,
  },
  heroLeft: { gap: 2 },
  heroGreeting: {
    fontSize: appTheme.typography.size.body,
    fontFamily: appTheme.typography.familyBody,
    color: 'rgba(255,255,255,0.75)',
  },
  heroName: {
    fontSize: appTheme.typography.size.titleLg,
    fontWeight: appTheme.typography.weight.heavy,
    fontFamily: appTheme.typography.familyHeading,
    color: '#fff',
    letterSpacing: -0.3,
  },
  heroSub: {
    fontSize: appTheme.typography.size.captionMd,
    fontFamily: appTheme.typography.familyBody,
    color: 'rgba(255,255,255,0.65)',
    marginTop: 4,
  },
  avatarWrap: { position: 'relative' },
  avatar: {
    width: 56, height: 56, borderRadius: 28,
    borderWidth: 2.5, borderColor: 'rgba(255,255,255,0.6)',
  },
  avatarPlaceholder: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2.5, borderColor: 'rgba(255,255,255,0.5)',
  },
  avatarInitial: {
    fontSize: appTheme.typography.size.title,
    fontWeight: appTheme.typography.weight.bold,
    color: '#fff',
  },
  verifiedDot: {
    position: 'absolute', bottom: 1, right: 1,
    width: 14, height: 14, borderRadius: 7,
    backgroundColor: appTheme.colors.success,
    borderWidth: 2, borderColor: appTheme.colors.primary,
  },

  // Stats
  statsRow: { flexDirection: 'row', gap: 10 },

  // CTA
  ctaButton: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.xl,
    borderWidth: 1.5,
    borderColor: appTheme.colors.primary,
    padding: 16,
    gap: 14,
    ...appTheme.shadow.soft,
  },
  ctaIconWrap: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: appTheme.colors.primarySoft,
    alignItems: 'center', justifyContent: 'center',
  },
  ctaText: { flex: 1 },
  ctaTitle: {
    fontSize: appTheme.typography.size.bodyMd,
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.primary,
  },
  ctaSub: {
    fontSize: appTheme.typography.size.caption,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textSubtle,
    marginTop: 2,
  },

  // Section
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: {
    fontSize: appTheme.typography.size.bodyLg,
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.text,
  },
  sectionLink: {
    fontSize: appTheme.typography.size.body,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.primary,
    fontWeight: appTheme.typography.weight.semibold,
  },
  list: { gap: 10 },

  // Credential card
  credCard: {
    flexDirection: 'row',
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.xl,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    overflow: 'hidden',
    ...appTheme.shadow.soft,
  },
  accentStrip: { width: 4 },
  credCardInner: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    padding: 14, gap: 12,
  },
  credIconWrap: {
    width: 46, height: 46, borderRadius: 23,
    alignItems: 'center', justifyContent: 'center',
  },
  credInfo: { flex: 1, gap: 3 },
  credType: {
    fontSize: appTheme.typography.size.bodyMd,
    fontWeight: appTheme.typography.weight.semibold,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.text,
  },
  credIssuer: {
    fontSize: appTheme.typography.size.caption,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textSubtle,
  },
  credRight: { alignItems: 'flex-end', gap: 4 },
  notShareable: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  notShareableText: { fontSize: 10, fontFamily: appTheme.typography.familyBody, color: appTheme.colors.textSubtle },

  // Activity
  activityList: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.xl,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    overflow: 'hidden',
    ...appTheme.shadow.soft,
  },
  activityItem: {
    flexDirection: 'row', alignItems: 'center',
    gap: 12, paddingHorizontal: 16, paddingVertical: 13,
    borderBottomWidth: 1, borderBottomColor: appTheme.colors.border,
  },
  activityIcon: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: appTheme.colors.primarySoft,
    alignItems: 'center', justifyContent: 'center',
  },
  activityContent: { flex: 1 },
  activityTitle: {
    fontSize: appTheme.typography.size.body,
    fontWeight: appTheme.typography.weight.semibold,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.text,
  },
  activityTime: {
    fontSize: appTheme.typography.size.caption,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textSubtle,
    marginTop: 2,
  },
  emptyActivity: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 24,
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.xl,
    borderWidth: 1, borderColor: appTheme.colors.border,
  },
  emptyActivityText: {
    fontSize: appTheme.typography.size.body,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textSubtle,
  },
});
