import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';

import { Badge, EmptyState, ScreenBackground, SkeletonLoader } from '../../components/common';
import { appTheme } from '@/src/constants/design';
import { activityService } from '../../services/activity';
import type { Credential } from '../../services/api/types';
import { credentialService } from '../../services/credentials';
import { walletService } from '../../services/wallet';

import { CredentialCard } from './components/CredentialCard';
import { CredentialDetailsModal } from './components/CredentialDetailsModal';
import { RequestModal } from './components/RequestModal';
import { ShareModal } from './components/ShareModal';
import { useCredentials } from './hooks/useCredentials';
import { styles } from './styles';

import { DecentralizedCredential } from '@/src/types/credential';

export default function CredentialsScreen() {
    const {
        credentials,
        isLoading,
        pendingRequests,
        organizationTypes,
        organizations,
        credentialTypes,
        loadCredentials,
        loadPendingRequests,
        loadOrganizations,
        loadCredentialTypes
    } = useCredentials();

    const [selectedCredential, setSelectedCredential] = useState<DecentralizedCredential | null>(null);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [showRequestModal, setShowRequestModal] = useState(false);
    const [showShareModal, setShowShareModal] = useState(false);
    const [activeFilter, setActiveFilter] = useState<'all' | 'ACTIVE' | 'REVOKED' | 'requests'>('all');

    const handleViewDetails = (credential: DecentralizedCredential) => {
        setSelectedCredential(credential);
        setShowDetailModal(true);
        activityService.recordActivity(
            'credential_viewed',
            `Viewed ${credential.render_metadata.title}`,
            `Opened details`,
            credential.id,
            'VC'
        );
    };

    const handleShare = (credential: DecentralizedCredential) => {
        setSelectedCredential(credential);
        setShowShareModal(true);
    };

    const handleOpenRequestModal = async () => {
        try {
            const wallets = await walletService.listWallets();
            if (!wallets || wallets.length === 0) {
                alert('You need to create a wallet first before requesting credentials.');
                return;
            }
        } catch {
            alert('Unable to verify wallet.');
            return;
        }
        setShowRequestModal(true);
    };

    return (
        <ScreenBackground>
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <Text style={styles.title}>My Vault</Text>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                        <TouchableOpacity 
                            style={[styles.addBtn, { backgroundColor: appTheme.colors.success }]} 
                            onPress={async () => {
                                await credentialService.createSampleCredential('ID');
                                loadCredentials();
                                alert('Sample Digital ID issued to local vault!');
                            }}
                        >
                            <Ionicons name="flask" size={16} color="#fff" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.addBtn} onPress={handleOpenRequestModal}>
                            <Ionicons name="add" size={20} color="#fff" />
                            <Text style={styles.addBtnText}>Request</Text>
                        </TouchableOpacity>
                    </View>
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterBar}>
                    {(['all', 'ACTIVE', 'REVOKED', 'requests'] as const).map((filter) => (
                        <TouchableOpacity
                            key={filter}
                            style={[styles.filterChip, activeFilter === filter && styles.filterChipActive]}
                            onPress={() => setActiveFilter(filter)}
                        >
                            <Text style={[styles.filterText, activeFilter === filter && styles.filterTextActive]}>
                                {filter === 'all' ? 'All' : filter === 'requests' ? 'Requests' : filter}
                            </Text>
                            {filter === 'requests' && pendingRequests.length > 0 && (
                                <View style={styles.badgeCount}>
                                    <Text style={styles.badgeCountText}>{pendingRequests.length}</Text>
                                </View>
                            )}
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {isLoading ? (
                    <View style={styles.loadingContainer}>
                        {[0, 1, 2, 3].map((i) => <SkeletonLoader key={i} width="100%" height={100} borderRadius={18} />)}
                    </View>
                ) : activeFilter === 'requests' ? (
                    pendingRequests.length === 0 ? (
                        <EmptyState
                            icon="time-outline"
                            title="No pending requests"
                            subtitle="Your requests have been processed"
                            actionLabel="New Request"
                            onAction={handleOpenRequestModal}
                        />
                    ) : (
                        <View style={styles.requestList}>
                            {pendingRequests.map((request) => (
                                <View key={request.id} style={styles.requestCard}>
                                    <View style={styles.requestIcon}>
                                        <Ionicons name="hourglass" size={20} color={appTheme.colors.warning} />
                                    </View>
                                    <View style={styles.requestInfo}>
                                        <Text style={styles.requestType}>{request.credential_type_name ?? request.credential_type}</Text>
                                        <Text style={styles.requestOrg}>{request.organization_name ?? 'Organization'}</Text>
                                        <Text style={styles.requestDate}>{new Date(request.created_at).toLocaleDateString()}</Text>
                                    </View>
                                    <Badge label="PENDING" tone="warning" />
                                </View>
                            ))}
                        </View>
                    )
                ) : credentials.length === 0 ? (
                    <EmptyState
                        icon="id-card-outline"
                        title="Empty Vault"
                        subtitle="You don't have any credentials yet"
                        actionLabel="Request your first"
                        onAction={handleOpenRequestModal}
                    />
                ) : (
                    <View style={styles.credList}>
                        {credentials
                            .filter(c => activeFilter === 'all' || (c.status?.toUpperCase() === activeFilter) || (c.status?.toLowerCase() === activeFilter))
                            .map(c => (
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
                organizationTypes={organizationTypes}
                loadOrganizations={loadOrganizations}
                organizations={organizations}
                loadCredentialTypes={loadCredentialTypes}
                credentialTypes={credentialTypes}
                onSuccess={loadPendingRequests}
            />
        </ScreenBackground>
    );
}
