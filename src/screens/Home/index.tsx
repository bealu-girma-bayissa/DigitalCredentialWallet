import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { useAppTheme } from '@/src/hooks/useAppTheme';
import { FadeInSection, ScreenBackground, SkeletonLoader } from '../../components/common';
import { useAuth } from '../../contexts/AuthContext';
import { activityService } from '../../services/activity';
import { IDCard } from './components/IDCard';
import { QuickAction } from './components/QuickAction';
import { StatCard } from './components/StatCard';
import { useHome } from './hooks/useHome';
import { styles } from './styles';

export default function HomeScreen() {
    const router = useRouter();
    const theme = useAppTheme();
    const { authState } = useAuth();
    const {
        credentials,
        pendingRequests,
        recentActivities,
        isLoading,
        activeCount,
        finNumber,
        loadAll,
    } = useHome();

    const welcomeName = authState.user?.full_name || authState.user?.name || 'Holder';
    const displayFin = finNumber || authState.user?.national_id || '';
    
    return (
        <ScreenBackground>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <View style={styles.responsiveWrapper}>
                    {/* Top Bar */}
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
                            <TouchableOpacity style={styles.notificationBtn}>
                                <Ionicons name="notifications" size={24} color={theme.colors.text} />
                                <View style={[styles.notificationDot, { borderColor: theme.colors.background }]} />
                            </TouchableOpacity>
                        </View>
                    </FadeInSection>

                    {/* Greeting */}
                    <FadeInSection delay={50}>
                        <View style={styles.greetingHeader}>
                            <Text style={[styles.greetingSub, { color: theme.colors.textSubtle }]}>SOVEREIGN IDENTITY ACCESS</Text>
                            <Text style={[styles.welcomeText, { color: theme.colors.text }]}>Welcome back, {welcomeName.split(' ')[0]}</Text>
                        </View>
                    </FadeInSection>

                    {/* ID Card */}
                    <FadeInSection delay={100}>
                        <IDCard finNumber={displayFin} fullName={welcomeName} />
                    </FadeInSection>

                    {/* Quick Actions */}
                    <FadeInSection delay={150}>
                        <View style={styles.quickGrid}>
                            <QuickAction icon="scan-outline" label="Scan" onPress={() => router.push('/scan')} />
                            <QuickAction icon="share-outline" label="Share" onPress={() => router.push('/share')} />
                            <QuickAction icon="add-circle-outline" label="Request" onPress={() => router.push('/credentials')} />
                            <QuickAction icon="mail-outline" label="Verify" onPress={() => router.push('/credentials')} />
                        </View>
                    </FadeInSection>

                    {/* Credential Summary — Horizontal */}
                    <FadeInSection delay={200}>
                        <View style={styles.sectionHeader}>
                            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Credential Summary</Text>
                            <TouchableOpacity onPress={() => router.push('/credentials')}>
                                <Text style={[localStyles.seeAll, { color: theme.colors.info }]}>See all</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={localStyles.statsRow}>
                            <StatCard 
                                label="Total" 
                                value={credentials.length} 
                                iconName="layers" 
                                iconColor={theme.colors.text} 
                                bgColor={theme.colors.surfaceSubtle} 
                            />
                            <StatCard 
                                label="Active" 
                                value={activeCount} 
                                iconName="checkmark-circle" 
                                iconColor={theme.colors.success} 
                                bgColor={theme.colors.successSoft} 
                            />
                            <StatCard 
                                label="Pending" 
                                value={pendingRequests.length} 
                                iconName="ellipsis-horizontal-circle" 
                                iconColor={theme.colors.warning} 
                                bgColor={theme.colors.warningSoft} 
                            />
                        </View>
                    </FadeInSection>

                    {/* Recent Activity */}
                    <FadeInSection delay={250}>
                        <View style={styles.sectionHeader}>
                            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Recent Activity</Text>
                            <TouchableOpacity onPress={() => router.push('/activity')}>
                                <Text style={[localStyles.seeAll, { color: theme.colors.info }]}>View all</Text>
                            </TouchableOpacity>
                        </View>

                        {isLoading ? (
                            <View style={{ gap: 12 }}>
                                <SkeletonLoader width="100%" height={72} borderRadius={16} />
                                <SkeletonLoader width="100%" height={72} borderRadius={16} />
                            </View>
                        ) : recentActivities.length === 0 ? (
                            <View style={[localStyles.emptyActivity, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
                                <Ionicons name="time-outline" size={32} color={theme.colors.textSubtle} />
                                <Text style={[localStyles.emptyText, { color: theme.colors.textSubtle }]}>No recent activity</Text>
                            </View>
                        ) : (
                            recentActivities.slice(0, 3).map((activity, index) => (
                                <TouchableOpacity 
                                    key={activity.id} 
                                    style={[localStyles.activityRow, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
                                    onPress={() => router.push('/activity')}
                                    activeOpacity={0.7}
                                >
                                    <View style={[localStyles.activityIcon, { backgroundColor: theme.colors.surfaceSubtle }]}>
                                        <Ionicons 
                                            name={activityService.getActivityIcon(activity.type)} 
                                            size={18} 
                                            color={activity.type === 'login' || activity.type === 'registration' ? theme.colors.success : theme.colors.text} 
                                        />
                                    </View>
                                    <View style={localStyles.activityText}>
                                        <Text style={[localStyles.activityTitle, { color: theme.colors.text }]} numberOfLines={1}>
                                            {activity.title}
                                        </Text>
                                        <Text style={[localStyles.activityTime, { color: theme.colors.textSubtle }]}>
                                            {activityService.formatTimeAgo(activity.timestamp)}
                                        </Text>
                                    </View>
                                    <Ionicons name="chevron-forward" size={16} color={theme.colors.textSubtle} />
                                </TouchableOpacity>
                            ))
                        )}
                    </FadeInSection>

                    {/* Issuance Tracker — Pending Requests */}
                    {pendingRequests.length > 0 && (
                        <FadeInSection delay={300}>
                            <View style={styles.sectionHeader}>
                                <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Pending Requests</Text>
                            </View>
                            {pendingRequests.slice(0, 2).map((req, idx) => (
                                <View 
                                    key={idx} 
                                    style={[localStyles.pendingRow, { backgroundColor: theme.colors.warningSoft, borderColor: theme.colors.border }]}
                                >
                                    <View style={[localStyles.pendingIcon, { backgroundColor: theme.colors.warning + '20' }]}>
                                        <Ionicons name="document-text-outline" size={18} color={theme.colors.warning} />
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <Text style={[localStyles.pendingTitle, { color: theme.colors.text }]}>
                                            {req.credential_type_name || 'Credential Request'}
                                        </Text>
                                        <Text style={[localStyles.pendingStatus, { color: theme.colors.warning }]}>
                                            {'Awaiting approval'}
                                        </Text>
                                    </View>
                                </View>
                            ))}
                        </FadeInSection>
                    )}

                    {/* Bottom spacer for tab bar */}
                    <View style={{ height: 100 }} />
                </View>
            </ScrollView>
        </ScreenBackground>
    );
}

const localStyles = StyleSheet.create({
    statsRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 32,
    },
    seeAll: {
        fontSize: 13,
        fontWeight: '700',
    },
    activityRow: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 16,
        marginBottom: 10,
        borderWidth: 1,
        gap: 14,
    },
    activityIcon: {
        width: 40,
        height: 40,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    activityText: {
        flex: 1,
    },
    activityTitle: {
        fontSize: 15,
        fontWeight: '700',
        letterSpacing: -0.2,
    },
    activityTime: {
        fontSize: 12,
        marginTop: 2,
        fontWeight: '500',
    },
    emptyActivity: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 32,
        borderRadius: 16,
        borderWidth: 1,
        gap: 8,
    },
    emptyText: {
        fontSize: 14,
        fontWeight: '600',
    },
    pendingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 16,
        marginBottom: 10,
        borderWidth: 1,
        gap: 14,
    },
    pendingIcon: {
        width: 40,
        height: 40,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    pendingTitle: {
        fontSize: 15,
        fontWeight: '700',
        letterSpacing: -0.2,
    },
    pendingStatus: {
        fontSize: 12,
        fontWeight: '600',
        marginTop: 2,
    },
});
