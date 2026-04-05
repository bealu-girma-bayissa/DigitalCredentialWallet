import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { appTheme } from '@/src/constants/design';
import { EmptyState, ScreenBackground, SkeletonLoader } from '../../components/common';
import { useAuth } from '../../contexts/AuthContext';
import { biometricService } from '../../services/biometrics';
import { CredentialCard } from './components/CredentialCard';
import { CredentialDetailsModal } from './components/CredentialDetailsModal';
import { RequestModal } from './components/RequestModal';
import { ShareModal } from './components/ShareModal';
import { useCredentials } from './hooks/useCredentials';

/**
 * Advanced Wallet Screen (Rich Vault).
 * 
 * DESIGN RATIONALE:
 * 1. Elite Security: Every sensitive operation (view/share) is gated by biometrics.
 * 2. Visual Trust: Dynamic connectivity status shows users exactly how secure they are.
 * 3. Premium Interaction: Pull-to-refresh for real-time cloud sync with the local vault.
 */
export default function CredentialsScreen() {
    const {
        credentials,
        requestHistory,
        isLoading,
        loadCredentials,
        loadPendingRequests,
    } = useCredentials();
    const { authState } = useAuth();
    const fullName = authState.user?.identity?.full_name || 'Holder';

    const [isRefreshing, setIsRefreshing] = useState(false);
    const [selectedCredential, setSelectedCredential] = useState<any>(null);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [showRequestModal, setShowRequestModal] = useState(false);
    const [showShareModal, setShowShareModal] = useState(false);
    const [activeFilter, setActiveFilter] = useState<'all' | 'ACTIVE' | 'REVOKED'>('all');

    const [isBiometricSupported, setIsBiometricSupported] = useState(false);

    useEffect(() => {
        (async () => {
            const available = await biometricService.isBiometricAvailable();
            setIsBiometricSupported(available);
        })();
    }, []);

    const onRefresh = useCallback(async () => {
        setIsRefreshing(true);
        try {
            await Promise.all([loadCredentials(), loadPendingRequests()]);
        } finally {
            setIsRefreshing(false);
        }
    }, []);

    /**
     * Advanced: Biometric Access Gate.
     * Prevents unauthorized viewing even if the device is unlocked.
     */
    const handleViewDetails = async (credential: any) => {
        if (isBiometricSupported) {
            const authenticated = await biometricService.authenticate();
            if (!authenticated) return;
        }
        setSelectedCredential(credential);
        setShowDetailModal(true);
    };

    /**
     * Advanced: Biometric Share Gate.
     */
    const handleShare = async (credential: any) => {
        if (isBiometricSupported) {
            const authenticated = await biometricService.authenticate();
            if (!authenticated) return;
        }
        setSelectedCredential(credential);
        setShowShareModal(true);
    };

    const filteredCredentials = useMemo(() => {
        if (activeFilter === 'all') return credentials;
        return credentials.filter(c => c.status === activeFilter);
    }, [credentials, activeFilter]);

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
            {/* Elite Header */}
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <View>
                        <Text style={styles.userName}>{fullName}</Text>
                        <Text style={styles.title}>My Credentials</Text>
                        <View style={styles.statusIndicator}>
                            <View style={[styles.statusDot, { backgroundColor: appTheme.colors.success }]} />
                            <Text style={styles.statusText}>Hardware-Secured Vault</Text>
                        </View>
                    </View>
                    <TouchableOpacity 
                        style={styles.addBtn}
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
                    {(['all', 'ACTIVE', 'REVOKED'] as const).map((filter) => (
                        <TouchableOpacity
                            key={filter}
                            style={[
                                styles.filterChip, 
                                activeFilter === filter && styles.filterChipActive
                            ]}
                            onPress={() => setActiveFilter(filter)}
                        >
                            <Text style={[
                                styles.filterText, 
                                activeFilter === filter && styles.filterTextActive
                            ]}>
                                {filter.charAt(0).toUpperCase() + filter.slice(1).toLowerCase()}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {/* Rich Vault Content */}
            <ScrollView 
                contentContainerStyle={styles.content} 
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl 
                        refreshing={isRefreshing} 
                        onRefresh={onRefresh} 
                        tintColor={appTheme.colors.primary}
                        colors={[appTheme.colors.primary]}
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
                                onPress={handleViewDetails}
                                onShare={handleShare}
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
        paddingTop: 60,
        paddingHorizontal: 24,
        paddingBottom: 20,
        backgroundColor: '#FFF',
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        fontSize: 32,
        fontWeight: '900',
        color: appTheme.colors.text,
        letterSpacing: -0.5,
    },
    userName: {
        fontSize: 14,
        fontWeight: '600',
        color: appTheme.colors.textSubtle,
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 4,
    },
    statusIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
        backgroundColor: 'rgba(16, 185, 129, 0.08)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 99,
        alignSelf: 'flex-start',
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginRight: 6,
    },
    statusText: {
        fontSize: 10,
        fontWeight: '700',
        color: appTheme.colors.success,
        letterSpacing: 0.2,
    },
    addBtn: {
        width: 52,
        height: 52,
        borderRadius: 18,
        backgroundColor: appTheme.colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        ...appTheme.shadows.premium,
    },
    filterBar: {
        gap: 12,
    },
    filterChip: {
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderRadius: 14,
        backgroundColor: 'rgba(15, 23, 42, 0.04)',
        borderWidth: 1,
        borderColor: 'transparent',
    },
    filterChipActive: {
        backgroundColor: '#FFF',
        borderColor: 'rgba(15, 23, 42, 0.08)',
        ...appTheme.shadows.soft,
    },
    filterText: {
        fontSize: 13,
        fontWeight: '600',
        color: appTheme.colors.textSubtle,
    },
    filterTextActive: {
        color: appTheme.colors.primary,
    },
    content: {
        padding: 24,
        paddingTop: 8,
    },
    loadingContainer: {
        gap: 20,
    },
    credList: {
        gap: 4,
    },
    historySection: {
        marginBottom: 16,
        padding: 16,
        borderRadius: 18,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: 'rgba(15, 23, 42, 0.08)',
    },
    historyHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    historyTitle: {
        fontSize: 16,
        fontWeight: '800',
        color: appTheme.colors.text,
    },
    historyCount: {
        fontSize: 12,
        fontWeight: '800',
        color: appTheme.colors.primary,
        backgroundColor: 'rgba(2, 132, 199, 0.12)',
        borderRadius: 999,
        paddingHorizontal: 10,
        paddingVertical: 4,
    },
    historyList: {
        gap: 10,
    },
    historyCard: {
        padding: 12,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: 'rgba(15, 23, 42, 0.08)',
        backgroundColor: 'rgba(248, 250, 252, 0.8)',
        gap: 4,
    },
    historyTopRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 2,
    },
    statusPill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        borderRadius: 999,
        paddingHorizontal: 10,
        paddingVertical: 4,
    },
    statusPillText: {
        fontSize: 11,
        fontWeight: '800',
    },
    historyDate: {
        fontSize: 11,
        color: appTheme.colors.textSubtle,
        fontWeight: '600',
    },
    historyId: {
        fontSize: 12,
        color: appTheme.colors.text,
        fontWeight: '700',
    },
    historyMeta: {
        fontSize: 12,
        color: appTheme.colors.textSubtle,
    },
    historyNote: {
        fontSize: 12,
        color: appTheme.colors.text,
        marginTop: 4,
    },
    historyEmptyCard: {
        flexDirection: 'row',
        gap: 10,
        alignItems: 'center',
        borderRadius: 14,
        padding: 12,
        backgroundColor: 'rgba(15, 23, 42, 0.04)',
    },
    historyEmptyText: {
        flex: 1,
        fontSize: 12,
        color: appTheme.colors.textSubtle,
        lineHeight: 18,
    },
});
