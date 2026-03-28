import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Button } from '../../../components/common';
import { appTheme } from '@/src/constants/design';
import type { Credential } from '../../../services/api/types';
import { formatClaimValue, getCredentialClaims, humanizeKey } from '../../../utils/uiHelpers';
import { styles } from '../styles';

interface CredentialDetailsModalProps {
    visible: boolean;
    credential: Credential | null;
    onClose: () => void;
    onShare: (credential: Credential) => void;
}

export function CredentialDetailsModal({ visible, credential, onClose, onShare }: CredentialDetailsModalProps) {
    if (!credential) return null;

    const typeLabel = credential.credential_type_name ?? credential.credential_type;

    const getCredentialIcon = (type: string): keyof typeof Ionicons.glyphMap => {
        const lowerType = type.toLowerCase();
        if (lowerType.includes('government') || lowerType.includes('national id')) return 'shield-checkmark';
        if (lowerType.includes('driver') || lowerType.includes('license')) return 'car';
        return 'document-text';
    };

    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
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
                        <View style={styles.detailHero}>
                            <View style={[styles.detailIconWrap, { backgroundColor: appTheme.colors.background }]}>
                                <Ionicons name={getCredentialIcon(typeLabel)} size={40} color={appTheme.colors.primary} />
                            </View>
                            <Text style={styles.detailType}>{typeLabel}</Text>
                            <Text style={styles.detailIssuer}>{credential.organization_name ?? 'National Authority'}</Text>
                            <View style={[styles.detailBadge, { backgroundColor: getStatusColor(credential.status) + '15' }]}>
                                <Text style={[styles.detailBadgeText, { color: getStatusColor(credential.status) }]}>
                                    {credential.status.toUpperCase()}
                                </Text>
                            </View>
                        </View>
                        <View style={styles.detailSection}>
                            <Text style={styles.sectionLabel}>Verified Data</Text>
                            <View style={styles.claimsCard}>
                                {Object.entries(getCredentialClaims(credential)).map(([key, value], idx, arr) => (
                                    <View key={key} style={[styles.claimRow, idx === arr.length - 1 && { borderBottomWidth: 0 }]}>
                                        <Text style={styles.claimKey}>{humanizeKey(key)}</Text>
                                        <Text style={styles.claimValue}>{formatClaimValue(value)}</Text>
                                    </View>
                                ))}
                            </View>
                        </View>
                        <View style={styles.modalActions}>
                            <Button
                                title="Share Credential"
                                onPress={() => { onClose(); onShare(credential); }}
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
