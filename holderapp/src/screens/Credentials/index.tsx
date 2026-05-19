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

    const [isRefreshing, setIsRefreshing] = useState(false);
    const [selectedCredential, setSelectedCredential] = useState<any>(null);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [showRequestModal, setShowRequestModal] = useState(false);
    const [showShareModal, setShowShareModal] = useState(false);
    const [showDownloadModal, setShowDownloadModal] = useState(false);
    const [activeFilter, setActiveFilter] = useState<'all' | 'ACTIVE' | 'REVOKED'>('all');

    const activeCount = credentials.filter((item) => item.status?.toLowerCase() === 'active').length;
    const revokedCount = credentials.filter((item) => item.status?.toLowerCase() === 'revoked').length;

    const filteredCredentials = useMemo(() => {
        if (activeFilter === 'all') return credentials;
        return credentials.filter(c => c.status?.toLowerCase() === activeFilter.toLowerCase());
    }, [credentials, activeFilter]);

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

    useFocusEffect(
        useCallback(() => {
            void loadCredentials();
            void loadPendingRequests();
        }, [loadCredentials, loadPendingRequests])
    );

    return (
        <ScreenBackground>
            {/* ── Compact Header ── */}
            <View style={[styles.header, { 
                backgroundColor: theme.colors.background, 
                borderBottomColor: theme.colors.border,
                paddingBottom: 8,
                paddingTop: 8,
            }]}>
                <AppTopHeader
                    avatarUri={authState.user?.photo}
                    onPressAvatar={() => router.push('/settings')}
                    showNotificationDot
                />

                <View style={[styles.headerTop, { marginBottom: 6 }]}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                        <Text style={[styles.title, { color: theme.colors.text, fontSize: 28 }]}>Vault</Text>
                        <View style={[styles.statusIndicator, { paddingVertical: 4, paddingHorizontal: 8 }]}>
                            <View style={[styles.statusDot, { width: 6, height: 6, marginRight: 4 }]} />
                            <Text style={[styles.statusText, { fontSize: 10, letterSpacing: 0.3 }]}>SECURE</Text>
                        </View>
                    </View>
                    <TouchableOpacity
                        style={[styles.addBtn, { width: 44, height: 44, borderRadius: 14 }]}
                        onPress={() => setShowRequestModal(true)}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="add" size={22} color="#FFF" />
                    </TouchableOpacity>
                </View>

                {/* ── Compact Stats Bar + Filters ── */}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 }}>
                    {/* Filter Chips */}
                    <ScrollView 
                        horizontal 
                        showsHorizontalScrollIndicator={false} 
                        contentContainerStyle={[styles.filterBar, { gap: 8, paddingVertical: 0 }]}
                    >
                        {(['all', 'ACTIVE', 'REVOKED'] as const).map((filter) => {
                            const isActive = activeFilter === filter;
                            const count = filter === 'all' ? credentials.length : filter === 'ACTIVE' ? activeCount : revokedCount;
                            return (
                                <TouchableOpacity
                                    key={filter}
                                    style={[
                                        styles.filterChip, 
                                        { 
                                            paddingHorizontal: 14, paddingVertical: 8,
                                            backgroundColor: isActive ? theme.colors.primary : theme.colors.surfaceSubtle,
                                        },
                                        isActive && theme.shadows.soft
                                    ]}
                                    onPress={() => setActiveFilter(filter)}
                                >
                                    <Text style={[
                                        styles.filterText, 
                                        { 
                                            fontSize: 12, fontWeight: '700',
                                            color: isActive ? '#FFF' : theme.colors.textSubtle,
                                        },
                                    ]}>
                                        {filter === 'all' ? 'All' : filter.charAt(0).toUpperCase() + filter.slice(1).toLowerCase()} {count}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>

                    {/* Pending Requests Badge */}
                    {requestHistory.length > 0 && (
                        <TouchableOpacity style={{
                            flexDirection: 'row', alignItems: 'center', gap: 4,
                            backgroundColor: appTheme.colors.primarySoft,
                            paddingHorizontal: 10, paddingVertical: 8, borderRadius: 12,
                        }}>
                            <Ionicons name="time-outline" size={14} color={appTheme.colors.primary} />
                            <Text style={{ fontSize: 12, fontWeight: '700', color: appTheme.colors.primary }}>
                                {requestHistory.length}
                            </Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* ── Full-Width Credential List ── */}
            <ScrollView 
                contentContainerStyle={{ padding: 0 }} 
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
                    <View style={{ padding: 20, gap: 20 }}>
                        {[0, 1, 2, 3].map((i) => (
                            <SkeletonLoader key={i} width="100%" height={140} borderRadius={16} />
                        ))}
                    </View>
                ) : filteredCredentials.length === 0 ? (
                    <View style={{ padding: 40, paddingTop: 80 }}>
                        <EmptyState
                            icon="shield-checkmark-outline"
                            title="Empty Vault"
                            subtitle="Tap + to request credentials."
                            actionLabel="Request"
                            onAction={() => setShowRequestModal(true)}
                        />
                    </View>
                 ) : (
                  <View style={{ padding: 16, gap: 8 }}>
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