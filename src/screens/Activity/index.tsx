import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';

import { appTheme } from '@/src/constants/design';
import { EmptyState, FadeInSection, ScreenBackground, SkeletonLoader } from '../../components/common';
import { ActivityItem } from './components/ActivityItem';
import { RequestHistoryItem } from './components/RequestHistoryItem';
import { useActivity } from './hooks/useActivity';
import { styles } from './styles';

export default function ActivityScreen() {
    const {
        isLoading, selectedFilter, setSelectedFilter,
        loadActivities, getTypeLabel, getTypeColor, filtered, activityTypes,
        requestHistory
    } = useActivity();

    useFocusEffect(
        React.useCallback(() => { loadActivities(); }, [])
    );

    const friendlyDate = (dateValue?: string) => {
        if (!dateValue) return 'Unknown date';
        const date = new Date(dateValue);
        if (Number.isNaN(date.getTime())) return 'Unknown date';
        return date.toLocaleString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
        });
    };

    const statusMeta = (status: string) => {
        const normalized = status.toLowerCase();
        if (normalized === 'issued') {
            return {
                label: 'Issued',
                bg: 'rgba(16, 185, 129, 0.14)',
                color: '#047857',
                note: 'Credential is ready. You can open it from your wallet.',
                icon: 'checkmark-circle' as const,
            };
        }
        if (normalized === 'approved') {
            return {
                label: 'Approved',
                bg: 'rgba(14, 165, 233, 0.14)',
                color: '#0369A1',
                note: 'Issuer approved your request and is preparing issuance.',
                icon: 'thumbs-up' as const,
            };
        }
        if (normalized === 'rejected') {
            return {
                label: 'Rejected',
                bg: 'rgba(239, 68, 68, 0.14)',
                color: '#B91C1C',
                note: 'This request was not approved by the issuer.',
                icon: 'close-circle' as const,
            };
        }

        return {
            label: 'Pending',
            bg: 'rgba(245, 158, 11, 0.16)',
            color: '#B45309',
            note: 'Your request is in review by the issuer.',
            icon: 'time' as const,
        };
    };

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
                ) : selectedFilter === 'request_history' ? (
                    requestHistory.length === 0 ? (
                        <EmptyState
                            icon="document-text-outline"
                            title="No request history"
                            subtitle="Your credential requests will appear here"
                        />
                    ) : (
                        <View style={{ paddingHorizontal: 24, paddingVertical: 16 }}>
                            {requestHistory.map((request) => (
                                <RequestHistoryItem 
                                    key={request.id} 
                                    request={request} 
                                    statusMeta={statusMeta} 
                                    friendlyDate={friendlyDate} 
                                />
                            ))}
                        </View>
                    )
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
