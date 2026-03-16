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
    React.useCallback(() => {
      loadActivities();
    }, [])
  );

  const loadActivities = async () => {
    setIsLoading(true);
    try {
      const all = await activityService.getActivities();
      setActivities(all);
    } catch (error) {
      console.error('Failed to load activities:', error);
      setActivities([]);
    } finally {
      setIsLoading(false);
    }
  };

  const getActivityTypeLabel = (type: Activity['type']): string => {
    const labels: Record<Activity['type'], string> = {
      share: 'Shared',
      verify: 'Verified',
      request: 'Requested',
      login: 'Login',
      logout: 'Logout',
      credential_added: 'Added',
      credential_viewed: 'Viewed',
    };
    return labels[type] ?? 'Activity';
  };

  const getActivityColor = (type: Activity['type']): string => {
    switch (type) {
      case 'login': return appTheme.colors.success;
      case 'logout': return appTheme.colors.warning;
      case 'share':
      case 'request':
      case 'credential_viewed': return appTheme.colors.primary;
      default: return appTheme.colors.textSubtle;
    }
  };

  const filteredActivities =
    selectedFilter === 'all'
      ? activities
      : activities.filter((a) => a.type === selectedFilter);

  const activityTypes: Array<Activity['type'] | 'all'> = [
    'all', 'login', 'logout', 'credential_viewed', 'share', 'request', 'credential_added', 'verify',
  ];

  return (
    <ScreenBackground>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <FadeInSection>
          <Text style={styles.title}>Activity Log</Text>
          <Text style={styles.subtitle}>Complete audit trail of all wallet activities</Text>
        </FadeInSection>

        {/* Filter chips */}
        <FadeInSection delay={20}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
            {activityTypes.map((type) => {
              const count =
                type === 'all'
                  ? activities.length
                  : activities.filter((a) => a.type === type).length;
              return (
                <TouchableOpacity
                  key={type}
                  style={[styles.filterButton, selectedFilter === type && styles.filterButtonActive]}
                  onPress={() => setSelectedFilter(type)}
                >
                  <Text style={[styles.filterText, selectedFilter === type && styles.filterTextActive]}>
                    {type === 'all' ? 'All' : getActivityTypeLabel(type as Activity['type'])} ({count})
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </FadeInSection>

        {/* Content */}
        {isLoading ? (
          <View style={styles.skeletonList}>
            {[0, 1, 2, 3, 4].map((i) => (
              <SkeletonLoader key={i} width="100%" height={80} borderRadius={appTheme.radius.lg} />
            ))}
          </View>
        ) : filteredActivities.length === 0 ? (
          <EmptyState
            icon="document-text-outline"
            title="No activities yet"
            subtitle={
              selectedFilter === 'all'
                ? 'Your activity log will appear here'
                : `No ${getActivityTypeLabel(selectedFilter as Activity['type']).toLowerCase()} activities`
            }
          />
        ) : (
          <View style={styles.timeline}>
            {filteredActivities.map((activity, index) => {
              const color = getActivityColor(activity.type);
              const isLast = index === filteredActivities.length - 1;
              return (
                <FadeInSection key={activity.id} delay={60 + index * 20}>
                  {/* Timeline row: connector + card */}
                  <View style={styles.timelineRow}>
                    {/* Left column: icon circle + vertical connector */}
                    <View style={styles.timelineLeft}>
                      <View style={[styles.iconCircle, { backgroundColor: color + '20' }]}>
                        <Ionicons
                          name={activityService.getActivityIcon(activity.type)}
                          size={22}
                          color={color}
                        />
                      </View>
                      {!isLast && <View style={styles.connector} />}
                    </View>

                    {/* Card */}
                    <View style={styles.activityCard}>
                      <View style={styles.cardHeader}>
                        <Text style={styles.activityTitle}>{activity.title}</Text>
                        <Badge
                          label={getActivityTypeLabel(activity.type)}
                          tone={
                            activity.type === 'login'
                              ? 'success'
                              : activity.type === 'logout'
                              ? 'warning'
                              : 'default'
                          }
                        />
                      </View>
                      <Text style={styles.activityDescription}>{activity.description}</Text>
                      <Text style={styles.activityTime}>
                        {activityService.formatTimeAgo(activity.timestamp)}
                      </Text>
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
    gap: appTheme.spacing.lg,
  },
  title: {
    fontSize: appTheme.typography.size.hero,
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.text,
  },
  subtitle: {
    marginTop: 4,
    fontSize: appTheme.typography.size.body,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textMuted,
  },
  filterContainer: {
    marginBottom: appTheme.spacing.sm,
  },
  filterButton: {
    paddingHorizontal: appTheme.spacing.lg,
    paddingVertical: appTheme.spacing.sm,
    borderRadius: appTheme.radius.pill,
    backgroundColor: appTheme.colors.surface,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    marginRight: appTheme.spacing.sm,
  },
  filterButtonActive: {
    backgroundColor: appTheme.colors.primary,
    borderColor: appTheme.colors.primary,
  },
  filterText: {
    fontSize: appTheme.typography.size.body,
    fontWeight: appTheme.typography.weight.semibold,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.text,
  },
  filterTextActive: {
    color: '#fff',
  },
  skeletonList: {
    gap: appTheme.spacing.sm,
  },
  // Timeline layout
  timeline: {
    gap: 0,
  },
  timelineRow: {
    flexDirection: 'row',
    gap: appTheme.spacing.md,
  },
  timelineLeft: {
    alignItems: 'center',
    width: 48,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  connector: {
    width: 2,
    flex: 1,
    minHeight: 16,
    backgroundColor: appTheme.colors.border,
    marginVertical: 4,
  },
  activityCard: {
    flex: 1,
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    padding: appTheme.spacing.md,
    marginBottom: appTheme.spacing.md,
    gap: appTheme.spacing.xs,
    ...appTheme.shadow.soft,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: appTheme.spacing.sm,
  },
  activityTitle: {
    flex: 1,
    fontSize: appTheme.typography.size.body,
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.text,
  },
  activityDescription: {
    fontSize: appTheme.typography.size.body,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textMuted,
  },
  activityTime: {
    fontSize: appTheme.typography.size.caption,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textSubtle,
  },
});
