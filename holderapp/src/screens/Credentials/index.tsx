import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';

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
import { styles } from './styles';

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

    const activeCount = credentials.filter((item) => item.status?.toLowerCase() === 'active').length;
    const revokedCount = credentials.filter((item) => item.status?.toLowerCase() === 'revoked').length;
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
        return credentials.filter(c => c.status?.toLowerCase() === activeFilter.toLowerCase());
    }, [credentials, activeFilter]);

    useFocusEffect(
        useCallback(() => {
            void loadCredentials();
            void loadPendingRequests();
        }, [loadCredentials, loadPendingRequests])
    );

    return (
        <ScreenBackground>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: theme.colors.background, borderBottomColor: theme.colors.border }]}>
                <AppTopHeader
                    avatarUri={authState.user?.photo}
                    onPressAvatar={() => router.push('/settings')}
                    showNotificationDot
                />

                {/* Page Title & Add Button */}
                <View style={styles.headerTop}>
                    <View>
                        <Text style={[styles.userName, { color: theme.colors.textSubtle }]}>{fullName}</Text>
                        <Text style={[styles.title, { color: theme.colors.text }]}>My Vault</Text>
                        <View style={[styles.statusIndicator]}>
                            <View style={[styles.statusDot]} />
                            <Text style={styles.statusText}>Secure Enclave Active</Text>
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

                {/* Filter Chips */}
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

                {/* Health Summary */}
                <View style={[styles.healthSummary, theme.shadows.soft]}>
                    <View style={styles.healthItem}>
                        <Text style={[styles.healthValue, { color: appTheme.colors.text }]}>{activeCount}</Text>
                        <Text style={[styles.healthLabel, { color: appTheme.colors.textSubtle }]}>ACTIVE</Text>
                    </View>
                    <View style={styles.healthDivider} />
                    <View style={styles.healthItem}>
                        <Text style={[styles.healthValue, { color: appTheme.colors.text }]}>{revokedCount}</Text>
                        <Text style={[styles.healthLabel, { color: appTheme.colors.textSubtle }]}>REVOKED</Text>
                    </View>
                    <View style={styles.healthDivider} />
                    <View style={styles.healthItem}>
                        <Text style={[styles.healthValue, { color: appTheme.colors.primary }]}>{requestHistory.length}</Text>
                        <Text style={[styles.healthLabel, { color: appTheme.colors.textSubtle }]}>REQUESTS</Text>
                    </View>
                </View>
            </View>

            {/* Credentials List */}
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
                        actionLabel="Request Credential"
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