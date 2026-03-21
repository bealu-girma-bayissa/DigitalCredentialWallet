import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import React, { useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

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
          <View style={styles.header}>
            <View style={styles.headerContent}>
              <View style={styles.headerIconWrap}>
                <Ionicons name="time" size={28} color={appTheme.colors.primary} />
              </View>
              <View>
                <Text style={styles.title}>Activity Log</Text>
                <Text style={styles.subtitle}>Audit trail of your wallet actions</Text>
              </View>
            </View>
          </View>
        </FadeInSection>

        {/* Filter chips */}
        <FadeInSection delay={40}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            style={styles.filterScroll} 
            contentContainerStyle={styles.filterContent}
          >
            {activityTypes.map((type) => {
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
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </FadeInSection>

        {/* Content */}
        {isLoading ? (
          <View style={styles.skeletonList}>
            {[0, 1, 2, 3, 4].map((i) => <SkeletonLoader key={i} width="100%" height={90} borderRadius={appTheme.radius.lg} />)}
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
                      <View style={[styles.iconCircle, { backgroundColor: color + '15' }]}>
                        <Ionicons name={activityService.getActivityIcon(activity.type)} size={20} color={color} />
                      </View>
                      {!isLast && <View style={styles.connector} />}
                    </View>
                    <View style={styles.activityCard}>
                      <View style={styles.cardTop}>
                        <Text style={styles.activityTitle} numberOfLines={1}>{activity.title}</Text>
                        <View style={[styles.typeBadge, { backgroundColor: color + '10' }]}>
                          <Text style={[styles.typeBadgeText, { color: color }]}>{getTypeLabel(activity.type).toUpperCase()}</Text>
                        </View>
                      </View>
                      <Text style={styles.activityDesc} numberOfLines={2}>{activity.description}</Text>
                      <View style={styles.cardFooter}>
                        <Ionicons name="time-outline" size={12} color={appTheme.colors.textSubtle} />
                        <Text style={styles.activityTime}>{activityService.formatTimeAgo(activity.timestamp)}</Text>
                      </View>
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
    paddingHorizontal: appTheme.spacing.xl,
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: appTheme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    ...appTheme.shadow.soft,
  },
  title: {
    fontSize: appTheme.typography.size.title,
    fontWeight: appTheme.typography.weight.heavy,
    color: appTheme.colors.text,
  },
  subtitle: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textSubtle,
    marginTop: 1,
  },
  filterScroll: {
    marginBottom: 16,
  },
  filterContent: {
    gap: 8,
    paddingRight: 16,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: appTheme.radius.pill,
    backgroundColor: appTheme.colors.surface,
    borderWidth: 1.5,
    borderColor: appTheme.colors.border,
    ...appTheme.shadow.xs,
  },
  chipActive: {
    backgroundColor: appTheme.colors.primary,
    borderColor: appTheme.colors.primary,
  },
  chipText: {
    fontSize: appTheme.typography.size.captionMd,
    fontWeight: 'bold',
    color: appTheme.colors.textMuted,
  },
  chipTextActive: {
    color: '#fff',
  },
  skeletonList: { gap: 12 },
  timeline: { gap: 0 },
  timelineRow: { flexDirection: 'row', gap: 16 },
  timelineLeft: { alignItems: 'center', width: 48 },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    ...appTheme.shadow.xs,
    backgroundColor: appTheme.colors.surface,
  },
  connector: {
    width: 2,
    flex: 1,
    minHeight: 20,
    backgroundColor: appTheme.colors.borderStrong,
    opacity: 0.5,
  },
  activityCard: {
    flex: 1,
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    padding: 16,
    marginBottom: 20,
    gap: 8,
    ...appTheme.shadow.soft,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  activityTitle: {
    flex: 1,
    fontSize: appTheme.typography.size.bodyMd,
    fontWeight: 'bold',
    color: appTheme.colors.text,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  typeBadgeText: {
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  activityDesc: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.textMuted,
    lineHeight: 20,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  activityTime: {
    fontSize: 11,
    color: appTheme.colors.textSubtle,
    fontWeight: '500',
  },
});
