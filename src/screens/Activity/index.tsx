import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';

import { EmptyState, FadeInSection, ScreenBackground, SkeletonLoader } from '../../components/common';
import { appTheme } from '@/src/constants/design';
import { ActivityItem } from './components/ActivityItem';
import { useActivity } from './hooks/useActivity';
import { styles } from './styles';

export default function ActivityScreen() {
    const {
        isLoading, selectedFilter, setSelectedFilter,
        loadActivities, getTypeLabel, getTypeColor, filtered, activityTypes
    } = useActivity();

    useFocusEffect(
        React.useCallback(() => { loadActivities(); }, [])
    );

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

                <FadeInSection delay={40}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={styles.filterContent}>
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
                                        {type === 'all' ? 'All' : getTypeLabel(type as any)}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>
                </FadeInSection>

                {isLoading ? (
                    <View style={styles.skeletonList}>
                        {[0, 1, 2, 3, 4].map((i) => <SkeletonLoader key={i} width="100%" height={90} borderRadius={appTheme.radius.lg} />)}
                    </View>
                ) : filtered.length === 0 ? (
                    <EmptyState
                        icon="document-text-outline"
                        title="No activities yet"
                        subtitle={selectedFilter === 'all' ? 'Your activity log will appear here' : `No ${getTypeLabel(selectedFilter as any).toLowerCase()} activities`}
                    />
                ) : (
                    <View style={styles.timeline}>
                        {filtered.map((activity, index) => (
                            <FadeInSection key={activity.id} delay={60 + index * 20}>
                                <ActivityItem
                                    activity={activity}
                                    index={index}
                                    total={filtered.length}
                                    getTypeLabel={getTypeLabel}
                                    getTypeColor={getTypeColor}
                                />
                            </FadeInSection>
                        ))}
                    </View>
                )}
            </ScrollView>
        </ScreenBackground>
    );
}
