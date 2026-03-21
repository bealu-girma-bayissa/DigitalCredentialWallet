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

function getCredentialIcon(type: string): keyof typeof Ionicons.glyphMap {
  const t = type.toLowerCase();
  if (t.includes('government') || t.includes('national id') || t.includes('credential')) return 'shield-checkmark';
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
        <Ionicons name={iconName} size={18} color={iconColor} />
      </View>
      <View style={statStyles.textWrap}>
        <Text style={statStyles.value}>{value}</Text>
        <Text style={statStyles.label} numberOfLines={1}>{label}</Text>
      </View>
    </View>
  );
}

const statStyles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.lg,
    padding: 10,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    ...appTheme.shadow.soft,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.02)',
    minHeight: 80,
  },
  iconWrap: {
    width: 32, height: 32, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  textWrap: { alignItems: 'center' },
  value: {
    fontSize: appTheme.typography.size.title,
    fontWeight: appTheme.typography.weight.heavy,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.text,
    lineHeight: 22,
  },
  label: {
    fontSize: 9,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textSubtle,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 1,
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
  const finNumber = authState.user?.walletDid?.slice(-12) || '1234 5678 9012';

  return (
    <ScreenBackground>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* Header Section */}
        <FadeInSection>
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <View>
                <Text style={styles.greetingText}>Good day,</Text>
                <Text style={styles.userNameText}>{firstName}</Text>
              </View>
              <TouchableOpacity style={styles.profileBtn} onPress={() => router.push('/(tabs)/settings')}>
                {authState.user?.profilePicture ? (
                  <Image source={{ uri: authState.user.profilePicture }} style={styles.profileImg} />
                ) : (
                  <View style={styles.profilePlaceholder}>
                    <Text style={styles.profileInitial}>{firstName.charAt(0).toUpperCase()}</Text>
                  </View>
                )}
                <View style={styles.onlineDot} />
              </TouchableOpacity>
            </View>

            <View style={styles.idCard}>
              <View style={styles.idCardPattern} />
              <View style={styles.idCardHeader}>
                <Image source={require('../../assets/images/icon.png')} style={styles.idLogo} />
                <View style={styles.verifiedBadge}>
                  <Ionicons name="shield-checkmark" size={12} color="#fff" />
                  <Text style={styles.verifiedText}>SECURE WALLET</Text>
                </View>
              </View>
              <View style={styles.idCardBody}>
                <Text style={styles.idLabel}>WALLET IDENTIFIER</Text>
                <Text style={styles.idNumber}>{finNumber}</Text>
              </View>
              <View style={styles.idCardFooter}>
                <View style={styles.flagStripesSmall}>
                  <View style={[styles.flagStripeSmall, { backgroundColor: '#009A44' }]} />
                  <View style={[styles.flagStripeSmall, { backgroundColor: '#FEDD00' }]} />
                  <View style={[styles.flagStripeSmall, { backgroundColor: '#EF3340' }]} />
                </View>
                <Text style={styles.nationalText}>Federal Digital Identity</Text>
              </View>
            </View>
          </View>
        </FadeInSection>

        {/* Stats Grid */}
        <FadeInSection delay={60}>
          <View style={styles.statsRow}>
            <StatCard label="Total" value={credentials.length} iconName="id-card" iconColor={appTheme.colors.primary} bgColor={appTheme.colors.primarySoft} />
            <StatCard label="Active" value={activeCount} iconName="checkmark-circle" iconColor={appTheme.colors.success} bgColor={appTheme.colors.successSoft} />
            <StatCard label="Pending" value={pendingRequests.length} iconName="time" iconColor={appTheme.colors.warning} bgColor={appTheme.colors.warningSoft} />
          </View>
        </FadeInSection>

        {/* Action Button */}
        <FadeInSection delay={100}>
          <TouchableOpacity 
            style={styles.actionBtn} 
            activeOpacity={0.9} 
            onPress={() => router.push('/(tabs)/credentials')}
          >
            <View style={styles.actionBtnContent}>
              <View style={styles.actionIconWrap}>
                <Ionicons name="add" size={28} color="#fff" />
              </View>
              <View style={styles.actionTextWrap}>
                <Text style={styles.actionTitle}>New Credential</Text>
                <Text style={styles.actionSub}>Request verified document</Text>
              </View>
              <View style={styles.actionArrow}>
                <Ionicons name="chevron-forward" size={20} color="#fff" />
              </View>
            </View>
          </TouchableOpacity>
        </FadeInSection>

        {/* Credentials Section */}
        <FadeInSection delay={140}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>My Credentials</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/credentials')} style={styles.seeAllBtn}>
              <Text style={styles.seeAllText}>See all</Text>
              <Ionicons name="arrow-forward" size={14} color={appTheme.colors.primary} />
            </TouchableOpacity>
          </View>
          
          {isLoading ? (
            <View style={styles.list}>
              {[0, 1].map((i) => <SkeletonLoader key={i} width="100%" height={90} borderRadius={appTheme.radius.lg} />)}
            </View>
          ) : credentials.length === 0 ? (
            <EmptyState 
              icon="id-card-outline" 
              title="No credentials found" 
              subtitle="Start by requesting your first digital identity" 
              actionLabel="Request Now" 
              onAction={() => router.push('/(tabs)/credentials')} 
            />
          ) : (
            <View style={styles.list}>
              {credentials.map((credential) => {
                const typeName = credential.credential_type_name ?? credential.credential_type;
                const isNationalId = typeName.toLowerCase().includes('national id') || typeName.toLowerCase().includes('credential');
                
                return (
                  <TouchableOpacity key={credential.id} style={styles.credCard} activeOpacity={0.8} onPress={() => router.push('/(tabs)/credentials')}>
                    <View style={styles.credCardInner}>
                      <View style={[styles.credIconContainer, { backgroundColor: appTheme.colors.background }]}>
                        <Ionicons name={getCredentialIcon(typeName)} size={24} color={appTheme.colors.primary} />
                      </View>
                      <View style={styles.credInfo}>
                        <Text style={styles.credType} numberOfLines={1}>{typeName}</Text>
                        <Text style={styles.credIssuer} numberOfLines={1}>{credential.organization_name ?? 'National Authority'}</Text>
                      </View>
                      <Badge label={credential.status.toUpperCase()} tone={credential.status === 'active' ? 'success' : 'error'} />
                    </View>
                    {isNationalId && <View style={styles.nationalIndicator} />}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </FadeInSection>

        {/* Recent Activity */}
        <FadeInSection delay={180}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/activity')} style={styles.seeAllBtn}>
              <Text style={styles.seeAllText}>View history</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.activityContainer}>
            {recentActivities.length === 0 ? (
              <View style={styles.emptyActivity}>
                <Text style={styles.emptyActivityText}>No recent activity found</Text>
              </View>
            ) : (
              recentActivities.map((activity, idx) => (
                <View key={activity.id} style={[styles.activityItem, idx === recentActivities.length - 1 && { borderBottomWidth: 0 }]}>
                  <View style={[styles.activityIconWrap, { backgroundColor: appTheme.colors.background }]}>
                    <Ionicons name={activityService.getActivityIcon(activity.type)} size={16} color={appTheme.colors.primary} />
                  </View>
                  <View style={styles.activityInfo}>
                    <Text style={styles.activityText} numberOfLines={1}>{activity.description}</Text>
                    <Text style={styles.activityTime}>{new Date(activity.timestamp).toLocaleDateString()}</Text>
                  </View>
                </View>
              ))
            )}
          </View>
        </FadeInSection>

      </ScrollView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: appTheme.spacing.xl,
    paddingTop: appTheme.spacing.screenTop,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 20,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  greetingText: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
    lineHeight: 14,
  },
  userNameText: {
    fontSize: appTheme.typography.size.title,
    fontWeight: appTheme.typography.weight.heavy,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyHeading,
    lineHeight: 28,
  },
  profileBtn: {
    position: 'relative',
  },
  profileImg: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: appTheme.colors.primarySoft,
  },
  profilePlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: appTheme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInitial: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  onlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: appTheme.colors.success,
    borderWidth: 2,
    borderColor: '#fff',
  },
  idCard: {
    backgroundColor: appTheme.colors.primaryDeep,
    borderRadius: appTheme.radius.xl,
    padding: 20,
    height: 160,
    justifyContent: 'space-between',
    overflow: 'hidden',
    ...appTheme.shadow.medium,
  },
  idCardPattern: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  idCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  idLogo: {
    width: 40,
    height: 40,
    tintColor: '#fff',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: appTheme.radius.pill,
    gap: 6,
  },
  verifiedText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  idCardBody: {
    marginTop: 10,
  },
  idLabel: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  idNumber: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    fontFamily: appTheme.typography.familyHeading,
    marginTop: 4,
    letterSpacing: 1,
  },
  idCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  flagStripesSmall: {
    flexDirection: 'row',
    gap: 4,
  },
  flagStripeSmall: {
    width: 12,
    height: 4,
    borderRadius: 2,
  },
  nationalText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  actionBtn: {
    backgroundColor: appTheme.colors.primary,
    borderRadius: appTheme.radius.lg,
    padding: 16,
    marginBottom: 24,
    ...appTheme.shadow.soft,
  },
  actionBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTextWrap: {
    flex: 1,
  },
  actionTitle: {
    color: '#fff',
    fontSize: appTheme.typography.size.bodyMd,
    fontWeight: 'bold',
  },
  actionSub: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: appTheme.typography.size.caption,
  },
  actionArrow: {
    opacity: 0.8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: appTheme.typography.size.bodyLg,
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.text,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  seeAllText: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.primary,
    fontWeight: 'bold',
  },
  list: {
    gap: 12,
    marginBottom: 28,
  },
  credCard: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.lg,
    ...appTheme.shadow.soft,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    overflow: 'hidden',
  },
  credCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 16,
  },
  credIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  credInfo: {
    flex: 1,
  },
  credType: {
    fontSize: appTheme.typography.size.bodyMd,
    fontWeight: 'bold',
    color: appTheme.colors.text,
  },
  credIssuer: {
    fontSize: appTheme.typography.size.captionMd,
    color: appTheme.colors.textSubtle,
    marginTop: 2,
  },
  nationalIndicator: {
    height: 3,
    backgroundColor: appTheme.colors.accent,
    width: '100%',
  },
  activityContainer: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.lg,
    padding: 16,
    ...appTheme.shadow.soft,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: appTheme.colors.border,
    gap: 12,
  },
  activityIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityInfo: {
    flex: 1,
  },
  activityText: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.text,
    fontWeight: '500',
  },
  activityTime: {
    fontSize: 10,
    color: appTheme.colors.textSubtle,
    marginTop: 2,
  },
  emptyActivity: {
    padding: 20,
    alignItems: 'center',
  },
  emptyActivityText: {
    color: appTheme.colors.textSubtle,
    fontSize: appTheme.typography.size.body,
  },
});
