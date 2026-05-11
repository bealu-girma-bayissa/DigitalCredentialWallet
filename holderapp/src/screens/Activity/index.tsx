import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';

import { useAppTheme } from '@/src/hooks/useAppTheme';
import { AppTopHeader, EmptyState, FadeInSection, ScreenBackground, SkeletonLoader } from '../../components/common';
import { useAuth } from '../../contexts/AuthContext';
import { ActivityItem } from './components/ActivityItem';
import { useActivity } from './hooks/useActivity';
import { styles } from './styles';

export default function ActivityScreen() {
    const router = useRouter();
    const theme = useAppTheme();
    const { authState } = useAuth();
    const {
        isLoading,
        activeTab,
        setActiveTab,
        selectedFilter,
        setSelectedFilter,
        loadActivities,
        getTypeLabel,
        getPresentationStatusColor,
        filtered,
        activityTypes,
        requestHistory,
        presentationHistory
    } = useActivity();

    useFocusEffect(
        React.useCallback(() => { loadActivities(); }, [])
    );

    const getPresentationStatusLabel = (status: string): string => {
        return ({
            pending: 'Pending',
            verified: 'Verified',
            failed: 'Failed',
            expired: 'Expired',
        }[status] ?? status);
    };

    return (
        <ScreenBackground>
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <FadeInSection>
                    <AppTopHeader
                        avatarUri={authState.user?.photo}
                        onPressAvatar={() => router.push('/settings')}
                        showNotificationDot={false}
                    />
                </FadeInSection>

                <FadeInSection delay={50}>
                    <View style={styles.pageHeader}>
                        <Text style={[styles.title, { color: theme.colors.text }]}>Activity</Text>
                        <Text style={[styles.subtitle, { color: theme.colors.textSubtle }]}>History of your wallet actions</Text>
                    </View>
                </FadeInSection>

                {/* Tabs */}
                <FadeInSection delay={100}>
                    <View style={[styles.tabContainer, { borderBottomColor: theme.colors.border }]}>
                        <TouchableOpacity
                            style={[styles.tab, activeTab === 'activities' && { borderBottomColor: theme.colors.primary }]}
                            onPress={() => setActiveTab('activities')}
                        >
                            <Text style={[styles.tabText, { color: activeTab === 'activities' ? theme.colors.primary : theme.colors.textSubtle }]}>
                                ACTIVITIES
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.tab, activeTab === 'requests' && { borderBottomColor: theme.colors.primary }]}
                            onPress={() => setActiveTab('requests')}
                        >
                            <Text style={[styles.tabText, { color: activeTab === 'requests' ? theme.colors.primary : theme.colors.textSubtle }]}>
                                REQUESTS ({requestHistory.length})
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.tab, activeTab === 'presentations' && { borderBottomColor: theme.colors.primary }]}
                            onPress={() => setActiveTab('presentations')}
                        >
                            <Text style={[styles.tabText, { color: activeTab === 'presentations' ? theme.colors.primary : theme.colors.textSubtle }]}>
                                PRESENTATIONS ({presentationHistory.length})
                            </Text>
                        </TouchableOpacity>
                    </View>
                </FadeInSection>

                {/* Filters */}
                {activeTab === 'activities' && (
                    <FadeInSection delay={150}>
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
                                        style={[styles.chip, { backgroundColor: active ? theme.colors.primary : theme.colors.surface, borderColor: active ? theme.colors.primary : theme.colors.border }]}
                                        onPress={() => setSelectedFilter(type)}
                                        activeOpacity={0.8}
                                    >
                                        <Text style={[styles.chipText, { color: active ? theme.colors.surface : theme.colors.text }]}>
                                            {(type === 'all' ? 'ALL' : getTypeLabel(type as any)).toUpperCase()}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </ScrollView>
                    </FadeInSection>
                )}

                {isLoading ? (
                    <View style={styles.skeletonList}>
                        {[0, 1, 2, 3].map((i) => <SkeletonLoader key={i} width="95%" height={120} borderRadius={20} style={{ marginHorizontal: '2.5%' }} />)}
                    </View>
                ) : activeTab === 'requests' ? (
                    <View style={{ paddingHorizontal: 24 }}>
                        {requestHistory.length === 0 ? (
                            <EmptyState icon="document-text-outline" title="No requests" subtitle="Request history will appear here" />
                        ) : (
                            <View style={styles.timeline}>
                                {requestHistory.map((request, index) => (
                                    <FadeInSection key={request.id || index} delay={150 + index * 50}>
                                        <View style={[styles.requestItem, { borderColor: theme.colors.border, backgroundColor: theme.colors.surface }]}>
                                            <View style={[styles.requestIcon, { backgroundColor: theme.colors.surfaceSubtle }]}>
                                                <Ionicons
                                                    name={request.status === 'pending' ? 'ellipsis-horizontal-circle' : request.status === 'approved' ? 'checkmark-circle' : 'close-circle'}
                                                    size={20}
                                                    color={request.status === 'pending' ? theme.colors.warning : request.status === 'approved' ? theme.colors.success : theme.colors.danger}
                                                />
                                            </View>
                                            <View style={{ flex: 1 }}>
                                                <Text style={[styles.requestTitle, { color: theme.colors.text }]}>
                                                    {request.credential_type_name || 'Credential Request'}
                                                </Text>
                                                <Text style={[styles.requestStatus, { color: theme.colors.textSubtle }]}>
                                                    <Text style={{ color: request.status === 'pending' ? theme.colors.warning : request.status === 'approved' ? theme.colors.success : theme.colors.danger, fontWeight: '700' }}>
                                                        {request.status?.toUpperCase() || 'UNKNOWN'}
                                                    </Text>
                                                </Text>
                                                {request.created_at && (
                                                    <Text style={[styles.requestTime, { color: theme.colors.textSubtle }]}>
                                                        {new Date(request.created_at).toLocaleDateString()}
                                                    </Text>
                                                )}
                                            </View>
                                        </View>
                                    </FadeInSection>
                                ))}
                            </View>
                        )}
                    </View>
                ) : activeTab === 'presentations' ? (
                    <View style={{ paddingHorizontal: 24 }}>
                        {presentationHistory.length === 0 ? (
                            <EmptyState icon="share-social-outline" title="No presentations" subtitle="Your shared credentials will appear here" />
                        ) : (
                            <View style={styles.timeline}>
                                {presentationHistory.map((presentation, index) => (
                                    <FadeInSection key={presentation.id} delay={150 + index * 50}>
                                        <View style={[styles.requestItem, { borderColor: theme.colors.border, backgroundColor: theme.colors.surface }]}>
                                            <View style={[styles.requestIcon, { backgroundColor: theme.colors.surfaceSubtle }]}>
                                                <Ionicons
                                                    name={presentation.status === 'verified' ? 'checkmark-circle' : presentation.status === 'pending' ? 'ellipsis-horizontal-circle' : 'close-circle'}
                                                    size={20}
                                                    color={getPresentationStatusColor(presentation.status)}
                                                />
                                            </View>
                                            <View style={{ flex: 1 }}>
                                                <Text style={[styles.requestTitle, { color: theme.colors.text }]}>
                                                    {presentation.credential_type || 'Credential Presentation'}
                                                </Text>
                                                <Text style={[styles.requestStatus, { color: theme.colors.textSubtle }]}>
                                                    <Text style={{ color: getPresentationStatusColor(presentation.status), fontWeight: '700' }}>
                                                        {getPresentationStatusLabel(presentation.status).toUpperCase()}
                                                    </Text>
                                                    {presentation.verifier_org_name && (
                                                        <Text style={{ color: theme.colors.textSubtle }}>
                                                            {' • '}{presentation.verifier_org_name}
                                                        </Text>
                                                    )}
                                                </Text>
                                                {presentation.created_at && (
                                                    <Text style={[styles.requestTime, { color: theme.colors.textSubtle }]}>
                                                        {new Date(presentation.created_at).toLocaleDateString()}
                                                        {presentation.disclosed_claims_count ? ` • ${presentation.disclosed_claims_count} fields` : ''}
                                                    </Text>
                                                )}
                                            </View>
                                        </View>
                                    </FadeInSection>
                                ))}
                            </View>
                        )}
                    </View>
                ) : (
                    <View style={styles.timeline}>
                        {filtered.length === 0 ? (
                            <View style={{ paddingHorizontal: 24 }}>
                                <EmptyState icon="time-outline" title="No activities" subtitle="Your actions will appear here" />
                            </View>
                        ) : (
                            filtered.map((activity, index) => (
                                <FadeInSection key={activity.id} delay={150 + index * 50}>
                                    <ActivityItem
                                        activity={activity}
                                        index={index}
                                        total={filtered.length}
                                    />
                                </FadeInSection>
                            ))
                        )}
                    </View>
                )}
            </ScrollView>
        </ScreenBackground>
    );
}
