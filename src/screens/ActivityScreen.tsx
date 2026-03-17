import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Badge, EmptyState, FadeInSection, ScreenBackground, SkeletonLoader } from '../components/common';
import { appTheme } from '../constants/design';
import { Activity, activityService } from '../services/activityService';

export default function ActivityScreen() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState<Activity['type'] | 'all'>('all');

  useFocusEffect(
    React.useCallback(() => { loadActivities(); }, [])
  );

  const loadActivities = async () => {
    setIsLoading(true);
    try {
      setActivities(await activityService.getActivities());
    } catch {
      setActivities([]);
    } finally {
      setIsLoading(false);
    }
  };

  const getTypeLabel = (type: Activity['type']): string => ({
    share: 'Shared', verify: 'Verified', request: 'Requested',
    login: 'Login', logout: 'Logout',
    credential_added: 'Added', credential_viewed: 'Viewed',
  }[type] ?? 'Activity');

  const getTypeColor = (type: Activity['type']): string => {
    switch (type) {
      case 'login': return appTheme.colors.success;
      case 'logout': return appTheme.colors.warning;
      case 'share':
      case 'request':
      case 'credential_viewed': return appTheme.colors.primary;
      default: return appTheme.colors.textSubtle;
    }
  };

  const getTypeTone = (type: Activity['type']): 'success' | 'warning' | 'info' | 'default' => {
    if (type === 'login') return 'success';
    if (type === 'logout') return 'warning';
    if (type === 'share' || type === 'request') return 'info';
    return 'default';
  };

  const filtered = selectedFilter === 'all' ? activities : activities.filter((a) => a.type === selectedFilter);
  const activityTypes: Array<Activity['type'] | 'all'> = ['all', 'login', 'logout', 'credential_viewed', 'share', 'request', 'credential_added', 'verify'];

  return (
    <ScreenBackground>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        <FadeInSection>
          <Text style={styles.title}>Activity Log</Text>
          <Text style={styles.subtitle}>Complete audit trail of your wallet</Text>
        </FadeInSection>

        {/* Filter chips */}
        <FadeInSection delay={20}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={styles.filterContent}>
            {activityTypes.map((type) => {
              const count = type === 'all' ? activities.length : activities.filter((a) => a.type === type).length;
              const active = selectedFilter === type;
              return (
                <TouchableOpacity
                  key={type}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setSelectedFilter(type)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {type === 'all' ? 'All' : getTypeLabel(type as Activity['type'])}
                    <Text style={[styles.chipCount, active && styles.chipCountActive]}> {count}</Text>
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </FadeInSection>

        {/* Content */}
        {isLoading ? (
          <View style={styles.skeletonList}>
            {[0, 1, 2, 3, 4].map((i) => <SkeletonLoader key={i} width="100%" height={84} borderRadius={appTheme.radius.xl} />)}
          </View>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="document-text-outline"
            title="No activities yet"
            subtitle={selectedFilter === 'all' ? 'Your activity log will appear here' : `No ${getTypeLabel(selectedFilter as Activity['type']).toLowerCase()} activities`}
          />
        ) : (
          <View style={styles.timeline}>
            {filtered.map((activity, index) => {
              const color = getTypeColor(activity.type);
              const isLast = index === filtered.length - 1;
              return (
                <FadeInSection key={activity.id} delay={60 + index * 20}>
                  <View style={styles.timelineRow}>
                    <View style={styles.timelineLeft}>
                      <View style={[styles.iconCircle, { backgroundColor: color + '18' }]}>
                        <Ionicons name={activityService.getActivityIcon(activity.type)} size={20} color={color} />
                      </View>
                      {!isLast && <View style={styles.connector} />}
                    </View>
                    <View style={styles.activityCard}>
                      <View style={styles.cardTop}>
                        <Text style={styles.activityTitle} numberOfLines={1}>{activity.title}</Text>
                        <Badge label={getTypeLabel(activity.type)} tone={getTypeTone(activity.type)} />
                      </View>
                      <Text style={styles.activityDesc} numberOfLines={2}>{activity.description}</Text>
                      <Text style={styles.activityTime}>{activityService.formatTimeAgo(activity.timestamp)}</Text>
                    </View>
                  </View>
                </FadeInSection>
              );
            })}
          </View>
        )}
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
  title: {
    fontSize: appTheme.typography.size.hero,
    fontWeight: appTheme.typography.weight.heavy,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: 4,
    fontSize: appTheme.typography.size.body,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textMuted,
  },
  filterScroll: { marginBottom: -4 },
  filterContent: { gap: 8, paddingRight: 4 },
  chip: {
    paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: appTheme.radius.pill,
    backgroundColor: appTheme.colors.surface,
    borderWidth: 1.5,
    borderColor: appTheme.colors.border,
  },
  chipActive: {
    backgroundColor: appTheme.colors.primary,
    borderColor: appTheme.colors.primary,
  },
  chipText: {
    fontSize: appTheme.typography.size.body,
    fontWeight: appTheme.typography.weight.semibold,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.text,
  },
  chipTextActive: { color: '#fff' },
  chipCount: { color: appTheme.colors.textSubtle },
  chipCountActive: { color: 'rgba(255,255,255,0.7)' },
  skeletonList: { gap: 10 },
  timeline: { gap: 0 },
  timelineRow: { flexDirection: 'row', gap: 12 },
  timelineLeft: { alignItems: 'center', width: 48 },
  iconCircle: {
    width: 48, height: 48, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center',
  },
  connector: {
    width: 2, flex: 1, minHeight: 12,
    backgroundColor: appTheme.colors.border,
    marginVertical: 4,
  },
  activityCard: {
    flex: 1,
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.xl,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    padding: 14,
    marginBottom: 12,
    gap: 5,
    ...appTheme.shadow.soft,
  },
  cardTop: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', gap: 8,
  },
  activityTitle: {
    flex: 1,
    fontSize: appTheme.typography.size.bodyMd,
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.text,
  },
  activityDesc: {
    fontSize: appTheme.typography.size.body,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textMuted,
    lineHeight: 20,
  },
  activityTime: {
    fontSize: appTheme.typography.size.caption,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textSubtle,
  },
});
