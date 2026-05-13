import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { appTheme } from '@/src/constants/design';
import { useAppTheme } from '@/src/hooks/useAppTheme';
import { AppTopHeader, EmptyState, ScreenBackground, SkeletonLoader } from '../../components/common';
import { useAuth } from '../../contexts/AuthContext';
import { useShareAuthentication } from '../../hooks/useShareAuthentication';
import { CredentialCard } from './components/CredentialCard';
import { CredentialDetailsModal } from './components/CredentialDetailsModal';
import { DownloadModal } from './components/DownloadModal';
import { RequestModal } from './components/RequestModal';
import { ShareModal } from './components/ShareModal';
import { useCredentials } from './hooks/useCredentials';

export default function CredentialsScreen() {
    const router = useRouter();
    const theme = useAppTheme();
    const {
        credentials,
        requestHistory,
        isLoading,
        loadCredentials,
        loadPendingRequests,
    } = useCredentials();
    const { authState } = useAuth();
    const { authenticateBeforeShare } = useShareAuthentication();
    const fullName = authState.user?.full_name || authState.user?.name || 'Holder';

    const [isRefreshing, setIsRefreshing] = useState(false);
    const [selectedCredential, setSelectedCredential] = useState<any>(null);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [showRequestModal, setShowRequestModal] = useState(false);
    const [showShareModal, setShowShareModal] = useState(false);
    const [showDownloadModal, setShowDownloadModal] = useState(false);
    const [activeFilter, setActiveFilter] = useState<'all' | 'ACTIVE' | 'REVOKED'>('all');

    const activeCount = credentials.filter((item) => item.status === 'ACTIVE').length;
    const revokedCount = credentials.filter((item) => item.status === 'REVOKED').length;
    const getFilterCount = (filter: 'all' | 'ACTIVE' | 'REVOKED') => {
        if (filter === 'all') return credentials.length;
        if (filter === 'ACTIVE') return activeCount;
        return revokedCount;
    };

    const onRefresh = useCallback(async () => {
        setIsRefreshing(true);
        try {
            await Promise.all([loadCredentials(), loadPendingRequests()]);
        } finally {
            setIsRefreshing(false);
        }
    }, [loadCredentials, loadPendingRequests]);

     const handleViewDetails = async (credential: any) => {
         const authenticated = await authenticateBeforeShare();
         if (!authenticated) return;
         setSelectedCredential(credential);
         setShowDetailModal(true);
     };

     const handleShare = async (credential: any) => {
         const authenticated = await authenticateBeforeShare();
         if (!authenticated) return;
         setSelectedCredential(credential);
         setShowShareModal(true);
     };

     const handleDownload = async (credential: any) => {
         const authenticated = await authenticateBeforeShare();
         if (!authenticated) return;
         setSelectedCredential(credential);
         setShowDownloadModal(true);
     };

     const filteredCredentials = useMemo(() => {
        if (activeFilter === 'all') return credentials;
        return credentials.filter(c => c.status === activeFilter);
    }, [credentials, activeFilter]);

    useFocusEffect(
        useCallback(() => {
            void loadCredentials();
            void loadPendingRequests();
        }, [loadCredentials, loadPendingRequests])
    );

    return (
        <ScreenBackground>
            {/* Standard "Sovereign Vault" Header */}
            <View style={[styles.header, { backgroundColor: theme.colors.background, borderBottomColor: theme.colors.border }]}>
                <AppTopHeader
                    avatarUri={authState.user?.photo}
                    onPressAvatar={() => router.push('/settings')}
                    showNotificationDot
                />

                {/* Page Title & "Add" Button */}
                <View style={styles.headerTop}>
                    <View>
                        <Text style={[styles.userName, { color: theme.colors.textSubtle }]}>{fullName}</Text>
                        <Text style={[styles.title, { color: theme.colors.text }]}>My Credentials</Text>
                        <View style={[styles.statusIndicator, { backgroundColor: appTheme.colors.successSoft, borderColor: appTheme.colors.success + '40' }]}>
                            <View style={[styles.statusDot, { backgroundColor: appTheme.colors.success }]} />
                            <Text style={styles.statusText}>Hardware-Secured Vault</Text>
                            <Ionicons name="checkmark-circle" size={12} color={appTheme.colors.success} style={{ marginLeft: 6 }} />
                        </View>
                    </View>
                    <TouchableOpacity
                        style={[styles.addBtn, theme.shadows.premium, { backgroundColor: theme.colors.primary }]}
                        onPress={() => setShowRequestModal(true)}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="add" size={24} color="#FFF" />
                    </TouchableOpacity>
                </View>

                {/* Advanced Filtering */}
                <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false} 
                    contentContainerStyle={styles.filterBar}
                >
                    {(['all', 'ACTIVE', 'REVOKED'] as const).map((filter) => {
                        const isActive = activeFilter === filter;
                        return (
                            <TouchableOpacity
                                key={filter}
                                style={[
                                    styles.filterChip, 
                                    { backgroundColor: isActive ? theme.colors.text : theme.colors.surfaceSubtle },
                                    isActive && theme.shadows.soft
                                ]}
                                onPress={() => setActiveFilter(filter)}
                            >
                                <Text style={[
                                    styles.filterText, 
                                    { color: isActive ? theme.colors.background : theme.colors.textSubtle },
                                    isActive && styles.filterTextActive
                                ]}>
                                    {`${filter.charAt(0).toUpperCase() + filter.slice(1).toLowerCase()} (${getFilterCount(filter)})`}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>

                {/* Wallet Health Summary */}
                <View style={localStyles.healthSummary}>
                    <View style={localStyles.healthItem}>
                        <Text style={[localStyles.healthValue, { color: theme.colors.text }]}>{activeCount}</Text>
                        <Text style={[localStyles.healthLabel, { color: theme.colors.textSubtle }]}>ACTIVE</Text>
                    </View>
                    <View style={[localStyles.healthDivider, { backgroundColor: theme.colors.border }]} />
                    <View style={localStyles.healthItem}>
                        <Text style={[localStyles.healthValue, { color: theme.colors.text }]}>{revokedCount}</Text>
                        <Text style={[localStyles.healthLabel, { color: theme.colors.textSubtle }]}>REVOKED</Text>
                    </View>
                    <View style={[localStyles.healthDivider, { backgroundColor: theme.colors.border }]} />
                    <View style={localStyles.healthItem}>
                        <Text style={[localStyles.healthValue, { color: theme.colors.primary }]}>{requestHistory.length}</Text>
                        <Text style={[localStyles.healthLabel, { color: theme.colors.textSubtle }]}>REQUESTS</Text>
                    </View>
                </View>
            </View>

            {/* Rich Vault Content */}
            <ScrollView 
                contentContainerStyle={styles.content} 
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl 
                        refreshing={isRefreshing} 
                        onRefresh={onRefresh} 
                        tintColor={theme.colors.primary}
                        colors={[theme.colors.primary]}
                    />
                }
            >
                {isLoading && !isRefreshing ? (
                    <View style={styles.loadingContainer}>
                        {[0, 1, 2].map((i) => (
                            <SkeletonLoader key={i} width="100%" height={180} borderRadius={24} />
                        ))}
                    </View>
                ) : filteredCredentials.length === 0 ? (
                    <EmptyState
                        icon="shield-checkmark-outline"
                        title="Empty Secure Vault"
                        subtitle="Your verified documents will appear here."
                        actionLabel="Get Started"
                        onAction={() => setShowRequestModal(true)}
                    />
                 ) : (
                  <View style={styles.credList}>
                      {filteredCredentials.map(c => (
                          <CredentialCard
                              key={c.id}
                              credential={c}
                              onPress={() => handleViewDetails(c)}
                              onShare={() => handleShare(c)}
                          />
                      ))}
                  </View>
                )}
            </ScrollView>

            {/* Modals */}
            <CredentialDetailsModal
                visible={showDetailModal}
                credential={selectedCredential}
                onClose={() => setShowDetailModal(false)}
                onShare={handleShare}
            />

            <ShareModal
                visible={showShareModal}
                credential={selectedCredential}
                onClose={() => setShowShareModal(false)}
            />

            <DownloadModal
                visible={showDownloadModal}
                credential={selectedCredential}
                onClose={() => setShowDownloadModal(false)}
            />

            <RequestModal
                visible={showRequestModal}
                onClose={() => setShowRequestModal(false)}
                onSuccess={loadPendingRequests}
            />
        </ScreenBackground>
    );
}

const styles = StyleSheet.create({
    header: {
        paddingTop: 12,
        paddingHorizontal: 24,
        paddingBottom: 12,
        borderBottomWidth: 1,
    },
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        marginBottom: 24,
    },
    headerAvatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
    },
    avatarPlaceholder: {
        width: 44,
        height: 44,
        borderRadius: 22,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '800',
        letterSpacing: -0.5,
    },
    notificationBtn: {
        width: 44,
        height: 44,
        alignItems: 'flex-end',
        justifyContent: 'center',
        position: 'relative',
    },
    notificationDot: {
        position: 'absolute',
        top: 8,
        right: 0,
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#EF4444',
        borderWidth: 2,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    title: {
        fontSize: 36,
        fontWeight: '900',
        letterSpacing: -1,
    },
    userName: {
        fontSize: 12,
        fontWeight: '800',
        textTransform: 'uppercase',
        letterSpacing: 1.5,
        marginBottom: 6,
    },
    statusIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 6,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 99,
        alignSelf: 'flex-start',
        borderWidth: 1,
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 8,
    },
    statusText: {
        fontSize: 11,
        fontWeight: '800',
        color: appTheme.colors.success,
        letterSpacing: 0.4,
    },
    addBtn: {
        width: 60,
        height: 60,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    filterBar: {
        gap: 14,
        marginBottom: 0,
    },
    filterChip: {
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    filterText: {
        fontSize: 14,
        fontWeight: '700',
        letterSpacing: 0.2,
    },
    filterTextActive: {
        fontWeight: '800',
    },
    content: {
        padding: 24,
        paddingTop: 16,
        paddingBottom: 100, // accommodate bottom tab
    },
    loadingContainer: {
        gap: 24,
    },
    credList: {
        gap: 6,
    },
});

const localStyles = StyleSheet.create({
    healthSummary: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 20,
        backgroundColor: appTheme.colors.surface,
        padding: 16,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: appTheme.colors.border,
    },
    healthItem: {
        flex: 1,
        alignItems: 'center',
    },
    healthValue: {
        fontSize: 18,
        fontWeight: '900',
        letterSpacing: -0.5,
    },
    healthLabel: {
        fontSize: 9,
        fontWeight: '800',
        marginTop: 2,
        letterSpacing: 1,
    },
    healthDivider: {
        width: 1,
        height: 24,
    }
});
