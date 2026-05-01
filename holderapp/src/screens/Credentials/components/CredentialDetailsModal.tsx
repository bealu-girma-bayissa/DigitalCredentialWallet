import { appTheme } from '@/holderapp/src/constants/design';
import { credentialService } from '@/holderapp/src/services/credentials';
import { DecentralizedCredential } from '@/holderapp/src/types/credential';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { Button } from '../../../components/common';
import type { Credential } from '../../../services/api/types';
import { formatClaimValue, getCredentialClaimSections, humanizeKey } from '../../../utils/uiHelpers';
import { styles } from '../styles';
import { ProfessionalCredentialCard } from './ProfessionalCredentialCard';

interface CredentialDetailsModalProps {
    visible: boolean;
    credential: Credential | DecentralizedCredential | null;
    onClose: () => void;
    onShare: (credential: Credential | DecentralizedCredential) => void;
}

export function CredentialDetailsModal({ visible, credential, onClose, onShare }: CredentialDetailsModalProps) {
    const [resolvedCredential, setResolvedCredential] = useState<Credential | DecentralizedCredential | null>(null);
    const [renderSvg, setRenderSvg] = useState<string | null>(null);

    useEffect(() => {
        let mounted = true;

        async function loadCredentialData() {
            if (!visible || !credential) {
                setResolvedCredential(null);
                setRenderSvg(null);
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
                        <View style={styles.detailSummaryCard}>
                            <View style={styles.detailSummaryTopRow}>
                                <Text style={styles.detailSummaryLabel}>Template</Text>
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
                                    <Text style={styles.detailSummaryPillText}>Tap share for QR presentation</Text>
                                </View>
                            </View>
                        </View>

                        {isDecentralized ? (
                            <ProfessionalCredentialCard credential={activeCredential as DecentralizedCredential} />
                        ) : (
                            <>
                                <View style={styles.detailHero}>
                                    <View style={[styles.detailIconWrap, { backgroundColor: appTheme.colors.background }]}>
                                        <Ionicons name={getCredentialIcon(typeLabel)} size={40} color={appTheme.colors.primary} />
                                    </View>
                                    <Text style={styles.detailType}>{typeLabel}</Text>
                                    <Text style={styles.detailIssuer}>
                                        {(activeCredential as Credential).organization_name ?? 'National Authority'}
                                    </Text>
                                    <View style={[styles.detailBadge, { backgroundColor: getStatusColor(status) + '15' }]}>
                                        <Text style={[styles.detailBadgeText, { color: getStatusColor(status) }]}>
                                            {status.toUpperCase()}
                                        </Text>
                                    </View>
                                </View>

                                {renderSvg && (
                                    <View style={styles.detailSection}>
                                        <Text style={styles.sectionLabel}>Rendered Card</Text>
                                        <View style={styles.claimsCard}>
                                            <SvgXml xml={renderSvg} width="100%" height={220} />
                                        </View>
                                    </View>
                                )}

                                <View style={styles.detailSection}>
                                    <Text style={styles.sectionLabel}>Verified Data</Text>
                                    {getCredentialClaimSections(activeCredential).map((section) => (
                                        <View key={section.key} style={[styles.claimsCard, { marginBottom: 12 }]}> 
                                            <Text style={[styles.sectionLabel, { marginBottom: 10 }]}>{section.title}</Text>
                                            {Object.entries(section.claims).map(([key, value], idx, arr) => (
                                                <View key={`${section.key}-${key}`} style={[styles.claimRow, idx === arr.length - 1 && { borderBottomWidth: 0 }]}> 
                                                    <Text style={styles.claimKey}>{humanizeKey(key)}</Text>
                                                    <Text style={styles.claimValue}>{formatClaimValue(value)}</Text>
                                                </View>
                                            ))}
                                        </View>
                                    ))}
                                </View>
                            </>
                        )}
                        <View style={styles.modalActions}>
                            <Button
                                title="Share Credential"
                                onPress={() => { onClose(); onShare(activeCredential); }}
                                variant="primary"
                                fullWidth
                                size="lg"
                            />
                        </View>
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}
