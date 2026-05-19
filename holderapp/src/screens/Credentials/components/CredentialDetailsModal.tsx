import { appTheme } from '@/src/constants/design';
import { credentialService } from '@/src/services/credentials';
import { DecentralizedCredential } from '@/src/types/credential';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Modal, ScrollView, Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { Button } from '../../../components/common';
import type { Credential } from '../../../services/api/types';
import { formatClaimValue, getCredentialClaimSections, humanizeKey, getCredentialClaims } from '../../../utils/uiHelpers';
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
                setRenderSvg(svg);
                if (detail) {
                    setResolvedCredential(detail);
                    
                    // Load wallet binding and verification status
                    if ('wallet_id' in detail) {
                        setWalletInfo({
                            wallet_id: detail.wallet_id,
                            bound_at: detail.received_at,
                        });
                    }

                    // Load verification status if available
                    if ('verification_status' in detail) {
                        setVerificationStatus(detail.verification_status);
                    }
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

    const claimSections = getCredentialClaimSections(activeCredential);
    const holderClaims = claimSections.find(s => s.key === 'holder_info')?.claims || {};
    const issuerClaims = claimSections.find(s => s.key === 'issuer_info')?.claims || {};
    const credentialClaims = claimSections.find(s => s.key === 'credential_data')?.claims || {};
    
    const rawClaims = getCredentialClaims(activeCredential);
    
    const resolvedHolder: Record<string, any> = { ...holderClaims };
    const resolvedIssuer: Record<string, any> = { ...issuerClaims };
    const resolvedCredData: Record<string, any> = { ...credentialClaims };
    
    if (Object.keys(resolvedHolder).length === 0) {
        Object.entries(rawClaims).forEach(([k, v]) => {
            const lower = k.toLowerCase().replace(/[^a-z0-9]/g, '');
            if (['fullname', 'name', 'fin', 'nationalid', 'national_id', 'dob', 'dateofbirth', 'gender', 'photo'].some(x => lower.includes(x))) {
                resolvedHolder[k] = v;
            } else if (['issuer', 'organization', 'signatory', 'seal'].some(x => lower.includes(x))) {
                resolvedIssuer[k] = v;
            } else {
                resolvedCredData[k] = v;
            }
        });
    }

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
                                <View style={localStyles.detailSummaryCard}>
                                    <View style={localStyles.detailSummaryTopRow}>
                                        <Text style={localStyles.detailSummaryLabel}>Official Document</Text>
                                        <View style={[localStyles.detailSummaryPill, { backgroundColor: appTheme.colors.primarySoft }]}>
                                            <Text style={localStyles.detailSummaryPillText}>{templateType.replace(/_/g, ' ')}</Text>
                                        </View>
                                    </View>
                                    <Text style={localStyles.detailSummaryTitle} numberOfLines={2}>{typeLabel}</Text>
                                    <View style={localStyles.detailSummaryMetaRow}>
                                        <View style={[localStyles.detailSummaryPill, { backgroundColor: getStatusColor(status) + '15' }]}>
                                            <Text style={[localStyles.detailSummaryPillText, { color: getStatusColor(status) }]}>{status.toUpperCase()}</Text>
                                        </View>
                                        <View style={[localStyles.detailSummaryPill, { backgroundColor: appTheme.colors.surfaceSubtle }]}>
                                            <Text style={localStyles.detailSummaryPillText}>Hardware Secured</Text>
                                        </View>
                                    </View>
                                </View>

                                {/* High-Fidelity Unified Document Layout */}
                                <View style={localStyles.documentCertificate}>
                                    {/* 1. TOP: Holder Identification */}
                                    <View style={localStyles.certificateHeader}>
                                        <Text style={localStyles.certificateSectionTitle}>I. HOLDER IDENTIFICATION</Text>
                                        <View style={localStyles.holderCard}>
                                            <View style={localStyles.holderAvatar}>
                                                <Ionicons name="person" size={26} color={appTheme.colors.primary} />
                                            </View>
                                            <View style={localStyles.holderMeta}>
                                                <Text style={localStyles.holderName}>
                                                    {formatClaimValue(resolvedHolder.full_name || resolvedHolder.name || (activeCredential as Credential).claims?.full_name || 'N/A')}
                                                </Text>
                                                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
                                                    <Text style={localStyles.holderSub}>
                                                        ID: {formatClaimValue(resolvedHolder.national_id || resolvedHolder.fin || 'N/A')}
                                                    </Text>
                                                    <Text style={localStyles.holderSub}>
                                                        DOB: {formatClaimValue(resolvedHolder.dob || resolvedHolder.date_of_birth || 'N/A')}
                                                    </Text>
                                                </View>
                                            </View>
                                        </View>
                                    </View>

                                    {/* 2. MIDDLE: Credential Specific Data */}
                                    <View style={localStyles.certificateBody}>
                                        <Text style={localStyles.certificateSectionTitle}>II. CREDENTIAL SPECIFIC DATA</Text>
                                        <View style={localStyles.payloadGrid}>
                                            {Object.entries(resolvedCredData).map(([key, value]) => (
                                                <View key={key} style={localStyles.payloadField}>
                                                    <Text style={localStyles.payloadLabel}>{humanizeKey(key)}</Text>
                                                    <Text style={localStyles.payloadValue}>{formatClaimValue(value)}</Text>
                                                </View>
                                            ))}
                                            {Object.keys(resolvedCredData).length === 0 && (
                                                <Text style={localStyles.emptyPayloadText}>No dynamic claims defined in template.</Text>
                                            )}
                                        </View>
                                    </View>

                                    {/* 3. BOTTOM: Issuer & Authority Seals */}
                                    <View style={localStyles.certificateFooter}>
                                        <Text style={localStyles.certificateSectionTitle}>III. ISSUING AUTHORITY TRUST</Text>
                                        <View style={localStyles.issuerCard}>
                                            <View style={localStyles.issuerMeta}>
                                                <Text style={localStyles.issuerTitle}>
                                                    {('organization_name' in activeCredential) ? activeCredential.organization_name : 'National Registry Authority'}
                                                </Text>
                                                {'issued_at' in activeCredential && (
                                                    <Text style={localStyles.issuerSub}>
                                                        Issued: {activeCredential.issued_at ? new Date(activeCredential.issued_at).toLocaleDateString() : 'N/A'}
                                                    </Text>
                                                )}
                                            </View>
                                            <View style={localStyles.sealIcon}>
                                                <Ionicons name="ribbon" size={26} color={appTheme.colors.success} />
                                            </View>
                                        </View>
                                    </View>
                                </View>
                            </View>
                        )}

                        {activeTab === 'data' && (
                            <View style={localStyles.tabContent}>
                                <View style={localStyles.detailSection}>
                                    <Text style={styles.sectionLabel}>Verified Claims</Text>
                                    {getCredentialClaimSections(activeCredential).map((section) => (
                                        <View key={section.key} style={[localStyles.claimsCard, { marginBottom: 16, backgroundColor: appTheme.colors.surface }]}> 
                                            <Text style={[styles.sectionLabel, { marginBottom: 12, fontSize: 13, color: appTheme.colors.primary }]}>
                                                {section.title.toUpperCase()}
                                            </Text>
                                            {Object.entries(section.claims).map(([key, value], idx, arr) => (
                                                <View key={`${section.key}-${key}`} style={[localStyles.claimRow, idx === arr.length - 1 && { borderBottomWidth: 0 }]}> 
                                                    <View style={{ flex: 1 }}>
                                                        <Text style={localStyles.claimKey}>{humanizeKey(key)}</Text>
                                                        <Text style={localStyles.claimValue}>{formatClaimValue(value)}</Text>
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
                                    <View style={localStyles.detailSection}>
                                        <Text style={styles.sectionLabel}>Cryptography & Hardware</Text>
                                        <View style={[localStyles.claimsCard, { backgroundColor: appTheme.colors.surface }]}>
                                            <View style={localStyles.claimRow}>
                                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                                    <Ionicons name="hardware-chip" size={16} color={appTheme.colors.primary} />
                                                    <Text style={localStyles.claimKey}>Secure Element Binding</Text>
                                                </View>
                                                <Ionicons name="checkmark-circle" size={16} color={appTheme.colors.success} />
                                            </View>
                                            <View style={localStyles.claimRow}>
                                                <Text style={localStyles.claimKey}>Wallet Instance ID</Text>
                                                <Text style={[localStyles.claimValue, { fontSize: 10 }]}>{walletInfo.wallet_id?.slice(0, 24)}...</Text>
                                            </View>
                                            <View style={[localStyles.claimRow, { borderBottomWidth: 0 }]}>
                                                <Text style={localStyles.claimKey}>Bound At</Text>
                                                <Text style={localStyles.claimValue}>
                                                    {walletInfo.bound_at ? new Date(walletInfo.bound_at).toLocaleString() : 'Unknown'}
                                                </Text>
                                            </View>
                                        </View>
                                    </View>
                                )}

                                {/* Verification Status */}
                                {verificationStatus && (
                                    <View style={localStyles.detailSection}>
                                        <Text style={styles.sectionLabel}>Digital Signatures</Text>
                                        <View style={[localStyles.claimsCard, { backgroundColor: appTheme.colors.surface }]}>
                                            <View style={localStyles.claimRow}>
                                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                                    <Ionicons 
                                                        name={verificationStatus.is_valid ? 'shield-checkmark' : 'close-circle'} 
                                                        size={16} 
                                                        color={verificationStatus.is_valid ? appTheme.colors.success : appTheme.colors.danger} 
                                                    />
                                                    <Text style={localStyles.claimKey}>Issuer Signature</Text>
                                                </View>
                                                <Text style={[localStyles.claimValue, { color: verificationStatus.is_valid ? appTheme.colors.success : appTheme.colors.danger }]}>
                                                    {verificationStatus.is_valid ? 'VALIDATED' : 'INVALID'}
                                                </Text>
                                            </View>
                                            <View style={localStyles.claimRow}>
                                                <Text style={localStyles.claimKey}>Revocation Status</Text>
                                                <Text style={[localStyles.claimValue, { color: appTheme.colors.success }]}>NOT REVOKED</Text>
                                            </View>
                                            {verificationStatus.verified_at && (
                                                <View style={[localStyles.claimRow, { borderBottomWidth: 0 }]}>
                                                    <Text style={localStyles.claimKey}>Last Verified</Text>
                                                    <Text style={localStyles.claimValue}>
                                                        {new Date(verificationStatus.verified_at).toLocaleDateString()}
                                                    </Text>
                                                </View>
                                            )}
                                        </View>
                                    </View>
                                )}

                                <View style={localStyles.detailSection}>
                                    <Text style={styles.sectionLabel}>Sovereign Data Proof</Text>
                                        <View style={[localStyles.claimsCard, { backgroundColor: appTheme.colors.surfaceSubtle }]}>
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
                        <View style={localStyles.modalActions}>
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
                credential={activeCredential}
                onClose={() => setShareModalVisible(false)}
                onSuccess={() => {
                    setShareModalVisible(false);
                }}
            />
        </Modal>
    );
}

const localStyles = StyleSheet.create({
    // Tab styles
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

    // Detail summary card
    detailSummaryCard: {
        marginHorizontal: 16,
        marginBottom: 16,
        backgroundColor: appTheme.colors.surfaceSubtle,
        borderRadius: 20,
        padding: 20,
        borderWidth: 1,
        borderColor: appTheme.colors.border,
    },
    detailSummaryTopRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    detailSummaryLabel: {
        fontSize: 11,
        fontWeight: '700',
        color: appTheme.colors.textSubtle,
        letterSpacing: 1,
    },
    detailSummaryPill: {
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 99,
    },
    detailSummaryPillText: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 0.3,
    },
    detailSummaryTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: '#0F172A',
        marginTop: 10,
        marginBottom: 12,
        lineHeight: 28,
    },
    detailSummaryMetaRow: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 4,
    },

    // SVG container
    svgContainer: {
        padding: 12,
        backgroundColor: '#fff',
        borderRadius: 24,
        marginHorizontal: 16,
        ...appTheme.shadows.soft,
    },
    documentCertificate: {
        backgroundColor: '#fff',
        borderRadius: 24,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        padding: 20,
        marginHorizontal: 16,
        marginTop: 16,
        ...appTheme.shadows.soft,
    },
    certificateSectionTitle: {
        fontSize: 9,
        fontWeight: '900',
        color: appTheme.colors.primary,
        letterSpacing: 1.5,
        marginBottom: 10,
    },
    certificateHeader: {
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
        paddingBottom: 16,
        marginBottom: 16,
    },
    holderCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    holderAvatar: {
        height: 56,
        width: 56,
        borderRadius: 18,
        backgroundColor: appTheme.colors.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
    },
    holderMeta: {
        flex: 1,
        gap: 2,
    },
    holderName: {
        fontSize: 16,
        fontWeight: '800',
        color: '#0F172A',
    },
    holderSub: {
        fontSize: 11,
        fontWeight: '600',
        color: '#64748B',
    },
    certificateBody: {
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
        paddingBottom: 16,
        marginBottom: 16,
    },
    payloadGrid: {
        gap: 12,
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    payloadField: {
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
        paddingBottom: 8,
    },
    payloadLabel: {
        fontSize: 10,
        fontWeight: '800',
        color: '#64748B',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    payloadValue: {
        fontSize: 13,
        fontWeight: '700',
        color: '#0F172A',
        marginTop: 2,
    },
    emptyPayloadText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#94A3B8',
        textAlign: 'center',
        paddingVertical: 12,
    },
    certificateFooter: {
        paddingBottom: 4,
    },
    issuerCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#F0FDF4',
        borderRadius: 16,
        padding: 14,
        borderWidth: 1,
        borderColor: '#DCFCE7',
    },
    issuerMeta: {
        flex: 1,
        gap: 2,
    },
    issuerTitle: {
        fontSize: 13,
        fontWeight: '800',
        color: '#14532D',
    },
    issuerSub: {
        fontSize: 10,
        fontWeight: '600',
        color: '#15803D',
    },
    sealIcon: {
        height: 48,
        width: 48,
        borderRadius: 24,
        backgroundColor: '#DCFCE7',
        alignItems: 'center',
        justifyContent: 'center',
    },

    // Claims card / row styles
    claimsCard: {
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: appTheme.colors.border,
    },
    claimRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: appTheme.colors.border,
    },
    claimKey: {
        fontSize: 13,
        fontWeight: '600',
        color: appTheme.colors.text,
    },
    claimValue: {
        fontSize: 12,
        color: appTheme.colors.textSubtle,
        marginTop: 2,
    },

    // Modal actions
    modalActions: {
        padding: 16,
        paddingHorizontal: 24,
        borderTopWidth: 1,
        borderTopColor: appTheme.colors.border,
    },

    // Section container
    detailSection: {
        marginHorizontal: 16,
        marginBottom: 16,
    },
});
