import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';

import { EmptyState, FadeInSection, ScreenBackground, SkeletonLoader } from '../../components/common';
import { appTheme } from '@/src/constants/design';
import { useAuth } from '../../contexts/AuthContext';
import { ActivityItem } from './components/ActivityItem';
import { CredentialItem } from './components/CredentialItem';
import { IDCard } from './components/IDCard';
import { StatCard } from './components/StatCard';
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
    const userName = authState.user?.identity?.full_name || 'User';
    // Use the actual full name for the primary welcome message
    const welcomeName = userName;
    // For the initial in profile placeholder, keep firstName
    const firstName = userName.split(' ')[0];
    // Use the dynamic FIN number from useHome, formatted
    const formattedFin = finNumber 
        ? finNumber.replace(/(.{4})/g, '$1 ').trim() 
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
                                <TouchableOpacity style={styles.profileBtn} onPress={() => router.push('/(tabs)/settings')}>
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

                    {/* Stats Grid */}
                    <FadeInSection delay={60}>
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

                    {/* Action Button */}
                    <FadeInSection delay={100}>
                        <TouchableOpacity
                            style={styles.actionBtn}
                            activeOpacity={0.9}
                            onPress={() => router.push('/(tabs)/credentials')}
                        >
                            <View style={styles.actionBtnContent}>
                                <View style={styles.actionIconWrap}>
                                    <Ionicons name="add" size={28} color="#fff" />
                                </View>
                                <View style={styles.actionTextWrap}>
                                    <Text style={styles.actionTitle}>New Credential</Text>
                                    <Text style={styles.actionSub}>Request verified document</Text>
                                </View>
                                <View style={styles.actionArrow}>
                                    <Ionicons name="chevron-forward" size={20} color="#fff" />
                                </View>
                            </View>
                        </TouchableOpacity>
                    </FadeInSection>

                    {/* Credentials Section */}
                    <FadeInSection delay={140}>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>My Credentials</Text>
                            <TouchableOpacity onPress={() => router.push('/(tabs)/credentials')} style={styles.seeAllBtn}>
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
                                onAction={() => router.push('/(tabs)/credentials')}
                            />
                        ) : (
                            <View style={styles.list}>
                                {credentials.map((credential) => (
                                    <CredentialItem
                                        key={credential.id}
                                        credential={credential}
                                        onPress={() => router.push('/(tabs)/credentials')}
                                    />
                                ))}
                            </View>
                        )}
                    </FadeInSection>

                    {/* Recent Activity */}
                    <FadeInSection delay={180}>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Recent Activity</Text>
                            <TouchableOpacity onPress={() => router.push('/(tabs)/activity')} style={styles.seeAllBtn}>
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
