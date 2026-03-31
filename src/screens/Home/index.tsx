import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';

import { EmptyState, FadeInSection, ScreenBackground, SkeletonLoader, ProgressIndicator } from '../../components/common';
import { appTheme } from '@/src/constants/design';
import { useAuth } from '../../contexts/AuthContext';
import { ActivityItem } from './components/ActivityItem';
import { CredentialItem } from './components/CredentialItem';
import { IDCard } from './components/IDCard';
import { StatCard } from './components/StatCard';
import { QuickAction } from './components/QuickAction';
import { useHome } from './hooks/useHome';
import { styles, statStyles } from './styles';

export default function HomeScreen() {
    const router = useRouter();
    const { authState } = useAuth();
    const { width } = useWindowDimensions();
    const {
        credentials,
        pendingRequests,
        recentActivities,
        isLoading,
        activeCount,
        finNumber
    } = useHome();

    const isLargeScreen = width >= 768;
    const contentWidth = isLargeScreen ? appTheme.layout.maxWidth : '100%';
    const welcomeName = authState.user?.identity?.full_name || 'Holder';
    // For the initial in profile placeholder, keep firstName
    const firstName = welcomeName.split(' ')[0];
    
    // Use the dynamic FIN number from useHome, or fallback to the one in authState (cached)
    const displayFin = finNumber || authState.user?.fin;
    const formattedFin = displayFin 
        ? displayFin.replace(/(.{4})/g, '$1 ').trim() 
        : '•••• •••• ••••';

    return (
        <ScreenBackground>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <View style={[styles.responsiveWrapper, { width: contentWidth }]}>
                    {/* Header Section */}
                    <FadeInSection>
                        <View style={styles.header}>
                            <View style={styles.headerTop}>
                                <View style={styles.greetingRow}>
                                    <Image
                                        source={require('../../../assets/images/icon.png')}
                                        style={styles.headerLogo}
                                        resizeMode="contain"
                                    />
                                    <View>
                                        <Text style={styles.greetingText}>Welcome back,</Text>
                                        <Text style={[styles.userNameText, { fontSize: welcomeName.length > 15 ? 18 : 24 }]} numberOfLines={1}>{welcomeName}</Text>
                                    </View>
                                </View>
                                <TouchableOpacity style={styles.profileBtn} onPress={() => router.push('/settings')}>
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

                            <IDCard finNumber={formattedFin} fullName={welcomeName} />
                        </View>
                    </FadeInSection>

                    {/* Quick Actions Row */}
                    <FadeInSection delay={80}>
                        <View style={styles.quickActionsRow}>
                            <QuickAction 
                                icon="scan" 
                                label="Scan" 
                                onPress={() => router.push('/scan')} 
                                color={appTheme.colors.primary}
                            />
                            <QuickAction 
                                icon="share-social" 
                                label="Share" 
                                onPress={() => router.push('/share')} 
                                color={appTheme.colors.accent}
                            />
                            <QuickAction 
                                icon="add-circle" 
                                label="Request" 
                                onPress={() => router.push('/credentials')} 
                                color={appTheme.colors.success}
                            />
                            <QuickAction 
                                icon="shield-checkmark" 
                                label="Verify" 
                                onPress={() => router.push('/credentials')} 
                                color={appTheme.colors.info}
                            />
                        </View>
                    </FadeInSection>

                    {/* Stats Grid */}
                    <FadeInSection delay={120}>
                        {isLargeScreen ? (
                            <View style={styles.startRow}>
                                <StatCard label="Total" value={credentials.length} iconName="id-card" iconColor={appTheme.colors.primary} bgColor={appTheme.colors.primarySoft} />
                                <StatCard label="Active" value={activeCount} iconName="checkmark-circle" iconColor={appTheme.colors.success} bgColor={appTheme.colors.successSoft} />
                                <StatCard label="Pending" value={pendingRequests.length} iconName="time" iconColor={appTheme.colors.warning} bgColor={appTheme.colors.warningSoft} />
                            </View>
                        ) : (
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={statStyles.statsRow}
                            >
                                <StatCard label="Total" value={credentials.length} iconName="id-card" iconColor={appTheme.colors.primary} bgColor={appTheme.colors.primarySoft} />
                                <StatCard label="Active" value={activeCount} iconName="checkmark-circle" iconColor={appTheme.colors.success} bgColor={appTheme.colors.successSoft} />
                                <StatCard label="Pending" value={pendingRequests.length} iconName="time" iconColor={appTheme.colors.warning} bgColor={appTheme.colors.warningSoft} />
                            </ScrollView>
                        )}
                    </FadeInSection>

                    {/* Active Issuance Progress */}
                    {pendingRequests.length > 0 && (
                        <FadeInSection delay={180}>
                            <View style={styles.issuanceTracker}>
                                <View style={styles.trackerHeader}>
                                    <View style={styles.trackerIconWrap}>
                                        <Ionicons name="time-outline" size={20} color={appTheme.colors.primary} />
                                    </View>
                                    <View>
                                        <Text style={styles.trackerTitle}>Active Issuance</Text>
                                        <Text style={styles.trackerSub}>Your {pendingRequests[0].credential_type_name} is being processed</Text>
                                    </View>
                                </View>
                                <ProgressIndicator 
                                    steps={['Requested', 'Verifying', 'Issuing']} 
                                    currentStep={
                                        pendingRequests[0].status === 'pending' ? 1 : 
                                        pendingRequests[0].status === 'approved' ? 2 : 3
                                    } 
                                    style={{ paddingHorizontal: 12, marginTop: 12 }}
                                />
                            </View>
                        </FadeInSection>
                    )}

                    {/* Action Button - New Credential */}
                    <FadeInSection delay={160}>
                        <TouchableOpacity
                            style={styles.actionBtn}
                            activeOpacity={0.9}
                            onPress={() => router.push('/credentials')}
                        >
                            <View style={styles.actionBtnContent}>
                                <View style={styles.actionIconWrap}>
                                <Ionicons name="camera" size={24} color="#fff" />
                                </View>
                                <View style={styles.actionTextWrap}>
                                    <Text style={styles.actionTitle}>New Credential</Text>
                                    <Text style={styles.actionSub}>Request a verified document in seconds</Text>
                                </View>
                                <View style={styles.actionArrow}>
                                    <Ionicons name="chevron-forward" size={20} color="#fff" />
                                </View>
                            </View>
                        </TouchableOpacity>
                    </FadeInSection>

                    {/* Credentials Section */}
                    <FadeInSection delay={200}>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>My Credentials</Text>
                            <TouchableOpacity onPress={() => router.push('/credentials')} style={styles.seeAllBtn}>
                                <Text style={styles.seeAllText}>See all</Text>
                                <Ionicons name="arrow-forward" size={14} color={appTheme.colors.primary} />
                            </TouchableOpacity>
                        </View>

                        {isLoading ? (
                            <View style={styles.list}>
                                {[0, 1].map((i) => <SkeletonLoader key={i} width="100%" height={90} borderRadius={18} />)}
                            </View>
                        ) : credentials.length === 0 ? (
                            <EmptyState
                                icon="id-card-outline"
                                title="No credentials found"
                                subtitle="Start by requesting your first digital identity"
                                actionLabel="Request Now"
                                onAction={() => router.push('/credentials')}
                            />
                        ) : (
                            <View style={styles.list}>
                                {credentials.map((credential) => (
                                    <CredentialItem
                                        key={credential.id}
                                        credential={credential}
                                        onPress={() => router.push('/credentials')}
                                    />
                                ))}
                            </View>
                        )}
                    </FadeInSection>

                    {/* Recent Activity */}
                    <FadeInSection delay={180}>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Recent Activity</Text>
                            <TouchableOpacity onPress={() => router.push('/activity')} style={styles.seeAllBtn}>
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
                                    <ActivityItem
                                        key={activity.id}
                                        activity={activity}
                                        isLast={idx === recentActivities.length - 1}
                                    />
                                ))
                            )}
                        </View>
                    </FadeInSection>

                </View>
            </ScrollView>
        </ScreenBackground>
    );
}
