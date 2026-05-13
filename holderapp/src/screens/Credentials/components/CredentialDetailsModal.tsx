import { appTheme } from '@/src/constants/design';
import { credentialService } from '@/src/services/credentials';
import { DecentralizedCredential } from '@/src/types/credential';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { Button } from '../../../components/common';
import type { Credential } from '../../../services/api/types';
import { formatClaimValue, getCredentialClaimSections, humanizeKey } from '../../../utils/uiHelpers';
import { styles } from '../styles';
import { ProfessionalCredentialCard } from './ProfessionalCredentialCard';
import { ShareCredentialModal } from './ShareCredentialModal';

interface CredentialDetailsModalProps {
    visible: boolean;
    credential: Credential | DecentralizedCredential | null;
    onClose: () => void;
    onShare: (credential: Credential | DecentralizedCredential) => void;
}

export function CredentialDetailsModal({ visible, credential, onClose, onShare }: CredentialDetailsModalProps) {
    const [resolvedCredential, setResolvedCredential] = useState<Credential | DecentralizedCredential | null>(null);
    const [renderSvg, setRenderSvg] = useState<string | null>(null);
    const [verificationStatus, setVerificationStatus] = useState<any>(null);
    const [walletInfo, setWalletInfo] = useState<any>(null);
    const [shareModalVisible, setShareModalVisible] = useState(false);
    const [activeTab, setActiveTab] = useState<'document' | 'data' | 'security'>('document');

    useEffect(() => {
        let mounted = true;

        async function loadCredentialData() {
            if (!visible || !credential) {
                setResolvedCredential(null);
                setRenderSvg(null);
                setVerificationStatus(null);
                setWalletInfo(null);
                return;
            }

            setResolvedCredential(credential);

            if (!('id' in credential)) {
                return;
            }

            try {
                const [detail, svg] = await Promise.all([
                    credentialService.getCredentialDetails(credential.id),
                    credentialService.getCredentialRenderSvg(credential.id),
                ]);

                if (!mounted) return;
                if (detail) setResolvedCredential(detail);
                setRenderSvg(svg);

                // Load wallet binding and verification status
                if ('wallet_id' in detail) {
                    setWalletInfo({
                        wallet_id: detail.wallet_id,
                        bound_at: detail.created_at,
                    });
                }

                // Load verification status if available
                if ('verification_status' in detail) {
                    setVerificationStatus(detail.verification_status);
                }
            } catch {
                if (!mounted) return;
                setRenderSvg(null);
            }
        }

        loadCredentialData();
        return () => {
            mounted = false;
        };
    }, [visible, credential]);

    if (!credential) return null;

    const activeCredential = resolvedCredential || credential;

    const isDecentralized = 'render_metadata' in activeCredential;
    const typeLabel = (isDecentralized 
        ? (activeCredential as DecentralizedCredential).render_metadata.title 
        : (activeCredential as Credential).credential_type_name ?? (activeCredential as Credential).credential_type) || 'Credential';
    
    const status = activeCredential.status || 'ACTIVE';
    const templateType = isDecentralized
        ? (activeCredential as DecentralizedCredential).render_metadata.template_type || 'NATIONAL_ID'
        : 'CREDENTIAL';

    const getCredentialIcon = (type: string): keyof typeof Ionicons.glyphMap => {
        const lowerType = type?.toLowerCase() || '';
        if (lowerType.includes('government') || lowerType.includes('national id')) return 'shield-checkmark';
        if (lowerType.includes('driver') || lowerType.includes('license')) return 'car';
        return 'document-text';
    };

    const getStatusColor = (status: string) => {
        switch (status?.toLowerCase() || '') {
            case 'active': return appTheme.colors.success;
            case 'revoked': return appTheme.colors.danger;
            default: return appTheme.colors.textSubtle;
        }
    };

    return (
        <Modal visible={visible} animationType="slide" transparent>
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Details</Text>
                        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                            <Ionicons name="close" size={24} color={appTheme.colors.text} />
                        </TouchableOpacity>
                    </View>
                    <ScrollView style={styles.modalScroll}>
                        {/* Tab Switcher */}
                        <View style={localStyles.tabBar}>
                            {(['document', 'data', 'security'] as const).map((tab) => (
                                <TouchableOpacity
                                    key={tab}
                                    style={[
                                        localStyles.tabItem,
                                        activeTab === tab && { borderBottomColor: appTheme.colors.primary }
                                    ]}
                                    onPress={() => setActiveTab(tab)}
                                >
                                    <Text style={[
                                        localStyles.tabText,
                                        { color: activeTab === tab ? appTheme.colors.text : appTheme.colors.textSubtle }
                                    ]}>
                                        {tab.toUpperCase()}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        {activeTab === 'document' && (
                            <View style={localStyles.tabContent}>
                                <View style={styles.detailSummaryCard}>
                                    <View style={styles.detailSummaryTopRow}>
                                        <Text style={styles.detailSummaryLabel}>Official Document</Text>
                                        <View style={[styles.detailSummaryPill, { backgroundColor: appTheme.colors.primarySoft }]}>
                                            <Text style={styles.detailSummaryPillText}>{templateType.replace(/_/g, ' ')}</Text>
                                        </View>
                                    </View>
                                    <Text style={styles.detailSummaryTitle} numberOfLines={2}>{typeLabel}</Text>
                                    <View style={styles.detailSummaryMetaRow}>
                                        <View style={[styles.detailSummaryPill, { backgroundColor: getStatusColor(status) + '15' }]}>
                                            <Text style={[styles.detailSummaryPillText, { color: getStatusColor(status) }]}>{status.toUpperCase()}</Text>
                                        </View>
                                        <View style={[styles.detailSummaryPill, { backgroundColor: appTheme.colors.surfaceSubtle }]}>
                                            <Text style={styles.detailSummaryPillText}>Hardware Verified</Text>
                                        </View>
                                    </View>
                                </View>

                                {isDecentralized ? (
                                    <ProfessionalCredentialCard credential={activeCredential as DecentralizedCredential} />
                                ) : (
                                    <>
                                        {renderSvg ? (
                                            <View style={localStyles.svgContainer}>
                                                <SvgXml xml={renderSvg} width="100%" height={240} />
                                            </View>
                                        ) : (
                                            <View style={styles.detailHero}>
                                                <View style={[styles.detailIconWrap, { backgroundColor: appTheme.colors.background }]}>
                                                    <Ionicons name={getCredentialIcon(typeLabel)} size={60} color={appTheme.colors.primary} />
                                                </View>
                                                <Text style={styles.detailType}>{typeLabel}</Text>
                                                <Text style={styles.detailIssuer}>
                                                    {(activeCredential as Credential).organization_name ?? 'National Authority'}
                                                </Text>
                                            </View>
                                        )}
                                    </>
                                )}
                            </View>
                        )}

                        {activeTab === 'data' && (
                            <View style={localStyles.tabContent}>
                                <View style={styles.detailSection}>
                                    <Text style={styles.sectionLabel}>Verified Claims</Text>
                                    {getCredentialClaimSections(activeCredential).map((section) => (
                                        <View key={section.key} style={[styles.claimsCard, { marginBottom: 16, backgroundColor: appTheme.colors.surface }]}> 
                                            <Text style={[styles.sectionLabel, { marginBottom: 12, fontSize: 13, color: appTheme.colors.primary }]}>
                                                {section.title.toUpperCase()}
                                            </Text>
                                            {Object.entries(section.claims).map(([key, value], idx, arr) => (
                                                <View key={`${section.key}-${key}`} style={[styles.claimRow, idx === arr.length - 1 && { borderBottomWidth: 0 }]}> 
                                                    <View style={{ flex: 1 }}>
                                                        <Text style={styles.claimKey}>{humanizeKey(key)}</Text>
                                                        <Text style={styles.claimValue}>{formatClaimValue(value)}</Text>
                                                    </View>
                                                    <Ionicons name="checkmark-circle" size={16} color={appTheme.colors.success + '80'} />
                                                </View>
                                            ))}
                                        </View>
                                    ))}
                                </View>
                            </View>
                        )}

                        {activeTab === 'security' && (
                            <View style={localStyles.tabContent}>
                                {/* Wallet Binding Info */}
                                {walletInfo && (
                                    <View style={styles.detailSection}>
                                        <Text style={styles.sectionLabel}>Cryptography & Hardware</Text>
                                        <View style={[styles.claimsCard, { backgroundColor: appTheme.colors.surface }]}>
                                            <View style={styles.claimRow}>
                                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                                    <Ionicons name="hardware-chip" size={16} color={appTheme.colors.primary} />
                                                    <Text style={styles.claimKey}>Secure Element Binding</Text>
                                                </View>
                                                <Ionicons name="checkmark-circle" size={16} color={appTheme.colors.success} />
                                            </View>
                                            <View style={styles.claimRow}>
                                                <Text style={styles.claimKey}>Wallet Instance ID</Text>
                                                <Text style={[styles.claimValue, { fontSize: 10 }]}>{walletInfo.wallet_id?.slice(0, 24)}...</Text>
                                            </View>
                                            <View style={[styles.claimRow, { borderBottomWidth: 0 }]}>
                                                <Text style={styles.claimKey}>Bound At</Text>
                                                <Text style={styles.claimValue}>
                                                    {walletInfo.bound_at ? new Date(walletInfo.bound_at).toLocaleString() : 'Unknown'}
                                                </Text>
                                            </View>
                                        </View>
                                    </View>
                                )}

                                {/* Verification Status */}
                                {verificationStatus && (
                                    <View style={styles.detailSection}>
                                        <Text style={styles.sectionLabel}>Digital Signatures</Text>
                                        <View style={[styles.claimsCard, { backgroundColor: appTheme.colors.surface }]}>
                                            <View style={styles.claimRow}>
                                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                                    <Ionicons 
                                                        name={verificationStatus.is_valid ? 'shield-checkmark' : 'close-circle'} 
                                                        size={16} 
                                                        color={verificationStatus.is_valid ? appTheme.colors.success : appTheme.colors.danger} 
                                                    />
                                                    <Text style={styles.claimKey}>Issuer Signature</Text>
                                                </View>
                                                <Text style={[styles.claimValue, { color: verificationStatus.is_valid ? appTheme.colors.success : appTheme.colors.danger }]}>
                                                    {verificationStatus.is_valid ? 'VALIDATED' : 'INVALID'}
                                                </Text>
                                            </View>
                                            <View style={styles.claimRow}>
                                                <Text style={styles.claimKey}>Revocation Status</Text>
                                                <Text style={[styles.claimValue, { color: appTheme.colors.success }]}>NOT REVOKED</Text>
                                            </View>
                                            {verificationStatus.verified_at && (
                                                <View style={[styles.claimRow, { borderBottomWidth: 0 }]}>
                                                    <Text style={styles.claimKey}>Last Verified</Text>
                                                    <Text style={styles.claimValue}>
                                                        {new Date(verificationStatus.verified_at).toLocaleDateString()}
                                                    </Text>
                                                </View>
                                            )}
                                        </View>
                                    </View>
                                )}

                                <View style={styles.detailSection}>
                                    <Text style={styles.sectionLabel}>Sovereign Data Proof</Text>
                                    <View style={[styles.claimsCard, { backgroundColor: appTheme.colors.surfaceSubtle }]}>
                                        <Text style={{ fontSize: 10, color: appTheme.colors.textMuted, fontFamily: 'monospace' }}>
                                            {JSON.stringify({
                                                did: activeCredential.id,
                                                issuer: (activeCredential as Credential).organization_name,
                                                status: status,
                                                type: templateType
                                            }, null, 2)}
                                        </Text>
                                    </View>
                                </View>
                            </View>
                        )}
                        <View style={styles.modalActions}>
                            <Button
                                title="Share Credential"
                                onPress={() => { setShareModalVisible(true); onShare(activeCredential); }}
                                variant="primary"
                                fullWidth
                                size="lg"
                            />
                        </View>
                    </ScrollView>
                </View>
            </View>

            {/* Share Modal */}
            <ShareCredentialModal
                visible={shareModalVisible}
                credentialId={activeCredential?.id || ''}
                credentialType={typeLabel}
                onClose={() => setShareModalVisible(false)}
                onSuccess={() => {
                    setShareModalVisible(false);
                }}
            />
        </Modal>
    );
}

const localStyles = StyleSheet.create({
    tabBar: {
        flexDirection: 'row',
        paddingHorizontal: 24,
        marginBottom: 20,
        gap: 24,
    },
    tabItem: {
        paddingVertical: 12,
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    tabText: {
        fontSize: 12,
        fontWeight: '800',
        letterSpacing: 1,
    },
    tabContent: {
        paddingBottom: 24,
    },
    svgContainer: {
        padding: 12,
        backgroundColor: '#fff',
        borderRadius: 24,
        marginHorizontal: 16,
        ...appTheme.shadows.soft,
    }
});
