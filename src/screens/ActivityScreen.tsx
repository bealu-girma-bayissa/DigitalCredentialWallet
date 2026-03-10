import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { Badge, FadeInSection, ScreenBackground } from '../components/common';
import { appTheme } from '../constants/design';
import { activityService, Activity } from '../services/activityService';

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
      const allActivities = await activityService.getActivities();
      setActivities(allActivities);
    } catch (error) {
      console.error('Failed to load activities:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getActivityTypeLabel = (type: Activity['type']): string => {
    switch (type) {
      case 'share':
        return 'Shared';
      case 'verify':
        return 'Verified';
      case 'request':
        return 'Requested';
      case 'login':
        return 'Login';
      case 'logout':
        return 'Logout';
      case 'credential_added':
        return 'Added';
      case 'credential_viewed':
        return 'Viewed';
      default:
        return 'Activity';
    }
  };

  const getActivityColor = (type: Activity['type']): string => {
    switch (type) {
      case 'login':
        return appTheme.colors.success;
      case 'logout':
        return appTheme.colors.warning;
      case 'share':
        return appTheme.colors.primary;
      case 'request':
        return appTheme.colors.primary;
      case 'credential_viewed':
        return appTheme.colors.primary;
      default:
        return appTheme.colors.textSubtle;
    }
  };

  const filteredActivities = selectedFilter === 'all' 
    ? activities 
    : activities.filter(a => a.type === selectedFilter);

  const activityTypes: Array<Activity['type'] | 'all'> = [
    'all',
    'login',
    'logout',
    'credential_viewed',
    'share',
    'request',
    'credential_added',
    'verify',
  ];

  const getActivityTypeCount = (type: Activity['type']): number => {
    return activities.filter(a => a.type === type).length;
  };

  return (
    <ScreenBackground>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <FadeInSection>
          <Text style={styles.title}>Activity Log</Text>
          <Text style={styles.subtitle}>Complete audit trail of all wallet activities</Text>
        </FadeInSection>

        {/* Filter Buttons */}
        <FadeInSection delay={20}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
            {activityTypes.map((type) => {
              const count = type === 'all' ? activities.length : getActivityTypeCount(type as Activity['type']);
              return (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.filterButton,
                    selectedFilter === type && styles.filterButtonActive,
                  ]}
                  onPress={() => setSelectedFilter(type)}>
                  <Text style={[styles.filterText, selectedFilter === type && styles.filterTextActive]}>
                    {type === 'all' ? 'All' : getActivityTypeLabel(type as Activity['type'])} ({count})
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </FadeInSection>

        {/* Activities List */}
        <FadeInSection delay={40}>
          {isLoading ? (
            <Text style={styles.loadingText}>Loading activities...</Text>
          ) : filteredActivities.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="document-text-outline" size={48} color={appTheme.colors.textSubtle} />
              <Text style={styles.emptyTitle}>No activities yet</Text>
              <Text style={styles.emptyText}>
                {selectedFilter === 'all' 
                  ? 'Your activity log will appear here' 
                  : `No ${getActivityTypeLabel(selectedFilter as Activity['type']).toLowerCase()} activities`}
              </Text>
            </View>
          ) : (
            <View style={styles.activityList}>
              {filteredActivities.map((activity, index) => (
                <FadeInSection key={activity.id} delay={60 + index * 20}>
                  <View style={styles.activityCard}>
                    <View style={[styles.activityIconContainer, { backgroundColor: getActivityColor(activity.type) + '20' }]}>
                      <Ionicons 
                        name={activityService.getActivityIcon(activity.type)} 
                        size={24} 
                        color={getActivityColor(activity.type)}
                      />
                    </View>
                    
                    <View style={styles.activityContent}>
                      <View style={styles.activityHeader}>
                        <Text style={styles.activityTitle}>{activity.title}</Text>
                        <Badge 
                          label={getActivityTypeLabel(activity.type)} 
                          tone={activity.type === 'login' ? 'success' : activity.type === 'logout' ? 'warning' : 'default'}
                        />
                      </View>
                      <Text style={styles.activityDescription}>{activity.description}</Text>
                      <Text style={styles.activityTime}>
                        {activityService.formatTimeAgo(activity.timestamp)}
                      </Text>
                    </View>
                  </View>
                </FadeInSection>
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
    gap: appTheme.spacing.lg,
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
  filterContainer: {
    marginBottom: appTheme.spacing.md,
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
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyBody,
  },
  filterTextActive: {
    color: '#fff',
  },
  loadingText: {
    textAlign: 'center',
    color: appTheme.colors.textMuted,
    fontSize: appTheme.typography.size.body,
    marginTop: 20,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: appTheme.spacing.xl,
    gap: appTheme.spacing.md,
  },
  emptyTitle: {
    fontSize: appTheme.typography.size.title,
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyHeading,
  },
  emptyText: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.textMuted,
    fontFamily: appTheme.typography.familyBody,
    textAlign: 'center',
  },
  activityList: {
    gap: appTheme.spacing.md,
  },
  activityCard: {
    flexDirection: 'row',
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    padding: appTheme.spacing.lg,
    gap: appTheme.spacing.lg,
    ...appTheme.shadow.soft,
  },
  activityIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityContent: {
    flex: 1,
    gap: appTheme.spacing.sm,
  },
  activityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: appTheme.spacing.md,
  },
  activityTitle: {
    flex: 1,
    fontSize: appTheme.typography.size.bodyLg,
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyHeading,
  },
  activityDescription: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.textMuted,
    fontFamily: appTheme.typography.familyBody,
  },
  activityTime: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
  },
});
