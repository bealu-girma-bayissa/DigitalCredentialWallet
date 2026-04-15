import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';

import { useAppTheme } from '@/src/hooks/useAppTheme';
import { EmptyState, FadeInSection, ScreenBackground, SkeletonLoader } from '../../components/common';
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
        filtered, 
        activityTypes,
        requestHistory
    } = useActivity();

    useFocusEffect(
        React.useCallback(() => { loadActivities(); }, [])
    );

    return (
        <ScreenBackground>
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {/* Header (Consistent with Home) */}
                <FadeInSection>
                    <View style={styles.topBar}>
                        <TouchableOpacity onPress={() => router.push('/settings')}>
                            {authState.user?.photo ? (
                                <Image source={{ uri: authState.user.photo }} style={styles.headerAvatar} />
                            ) : (
                                <View style={[styles.avatarPlaceholder, { backgroundColor: theme.colors.surfaceSubtle, borderColor: theme.colors.border }]}>
                                    <Ionicons name="person" size={20} color={theme.colors.primary} />
                                </View>
                            )}
                        </TouchableOpacity>
                        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Sovereign Vault</Text>
                        <TouchableOpacity style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                            <Ionicons name="notifications" size={24} color={theme.colors.text} />
                        </TouchableOpacity>
                    </View>
                </FadeInSection>

                <FadeInSection delay={50}>
                    <View style={styles.pageHeader}>
                        <Text style={[styles.title, { color: theme.colors.text }]}>Activity Log</Text>
                        <Text style={[styles.subtitle, { color: theme.colors.info }]}>Audit trail of your wallet actions</Text>
                    </View>
                </FadeInSection>

                {/* Tabs */}
                <FadeInSection delay={100}>
                    <View style={[styles.tabContainer, { borderBottomColor: theme.colors.borderStrong }]}>
                        <TouchableOpacity
                            style={[styles.tab, activeTab === 'activities' && { borderBottomColor: theme.colors.text }]}
                            onPress={() => setActiveTab('activities')}
                        >
                            <Text style={[styles.tabText, { color: activeTab === 'activities' ? theme.colors.text : theme.colors.textSubtle }]}>
                                ACTIVITIES
                            </Text>
                        </TouchableOpacity>
                        
                        <TouchableOpacity
                            style={[styles.tab, activeTab === 'requests' && { borderBottomColor: theme.colors.text }]}
                            onPress={() => setActiveTab('requests')}
                        >
                            <Text style={[styles.tabText, { color: activeTab === 'requests' ? theme.colors.text : theme.colors.textSubtle }]}>
                                REQUESTS ({requestHistory.length})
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
                                        style={[styles.chip, { backgroundColor: active ? theme.colors.text : theme.colors.surfaceSubtle }]}
                                        onPress={() => setSelectedFilter(type)}
                                        activeOpacity={0.8}
                                    >
                                        <Text style={[styles.chipText, { color: active ? theme.colors.background : theme.colors.textMuted }]}>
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
                            <EmptyState icon="document-text-outline" title="No request history" subtitle="Your requests will appear here" />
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
                                                    Status: <Text style={{ color: request.status === 'pending' ? theme.colors.warning : request.status === 'approved' ? theme.colors.success : theme.colors.danger }}>
                                                        {request.status?.toUpperCase() || 'UNKNOWN'}
                                                    </Text>
                                                </Text>
                                                {request.requested_at && (
                                                    <Text style={[styles.requestTime, { color: theme.colors.textSubtle }]}>
                                                        {new Date(request.requested_at).toLocaleDateString()}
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
                                <EmptyState icon="time-outline" title="No activities yet" subtitle="Your actions will be recorded here" />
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
