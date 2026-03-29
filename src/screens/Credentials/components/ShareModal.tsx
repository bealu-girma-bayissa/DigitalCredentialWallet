import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, Image, Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Button } from '../../../components/common';
import { appTheme } from '@/src/constants/design';
import type { Credential } from '../../../services/api/types';
import type { DecentralizedCredential } from '@/src/types/credential';
import { presentationService } from '../../../services/presentation';
import { formatClaimValue, getCredentialClaims, humanizeKey } from '../../../utils/uiHelpers';
import { styles } from '../styles';

interface ShareModalProps {
    visible: boolean;
    credential: Credential | DecentralizedCredential | null;
    onClose: () => void;
}

export function ShareModal({ visible, credential, onClose }: ShareModalProps) {
    const [selectedClaims, setSelectedClaims] = useState<string[]>([]);
    const [shareData, setShareData] = useState<{ qrCode: string; value: string; shareCode?: string } | null>(null);
    const [shareValidationError, setShareValidationError] = useState<string | null>(null);

    React.useEffect(() => {
        if (credential) {
            setSelectedClaims(Object.keys(getCredentialClaims(credential)));
            setShareData(null);
            setShareValidationError(null);
        }
    }, [credential]);

    const toggleClaim = (claim: string) => {
        setShareValidationError(null);
        setSelectedClaims(prev => prev.includes(claim) ? prev.filter(c => c !== claim) : [...prev, claim]);
    };

    const handleGenerateQR = async () => {
        if (!credential) return;
        if (selectedClaims.length === 0) {
            setShareValidationError('Please select at least one field to disclose.');
            return;
        }
        try {
            const claims = getCredentialClaims(credential);
            const selectedClaimValues = selectedClaims.reduce<Record<string, unknown>>((acc, claim) => {
                if (claims[claim]) acc[claim] = claims[claim];
                return acc;
            }, {});

            const presentation = await presentationService.createPresentation(
                [credential.id],
                null,
                null,
                selectedClaims,
                selectedClaimValues
            );

            const payload = presentation.presentation_jwt ?? JSON.stringify({ disclosed_claims: selectedClaimValues });
            const qrCode = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(payload)}`;

            setShareData({
                qrCode,
                value: payload,
                shareCode: presentationService.generateShareCode(presentation.id)
            });
        } catch (error) {
            Alert.alert('Error', 'Failed to generate QR code');
        }
    };

    if (!credential) return null;

    return (
        <Modal visible={visible} animationType="slide" transparent>
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Share</Text>
                        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                            <Ionicons name="close" size={24} color={appTheme.colors.text} />
                        </TouchableOpacity>
                    </View>
                    <ScrollView style={styles.modalScroll}>
                        {!shareData ? (
                            <View style={styles.shareContent}>
                                <Text style={styles.shareSubtitle}>Select fields to share securely</Text>
                                <View style={styles.claimsList}>
                                    {Object.entries(getCredentialClaims(credential)).map(([key, value]) => (
                                        <TouchableOpacity
                                            key={key}
                                            style={[styles.claimSelect, selectedClaims.includes(key) && styles.claimSelectActive]}
                                            onPress={() => toggleClaim(key)}
                                        >
                                            <View style={styles.claimInfo}>
                                                <Text style={styles.claimSelectKey}>{humanizeKey(key)}</Text>
                                                <Text style={styles.claimSelectValue} numberOfLines={1}>{formatClaimValue(value)}</Text>
                                            </View>
                                            <View style={[styles.checkbox, selectedClaims.includes(key) && styles.checkboxActive]}>
                                                {selectedClaims.includes(key) && <Ionicons name="checkmark" size={16} color="#fff" />}
                                            </View>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                                {shareValidationError && <Text style={{ color: appTheme.colors.danger, marginTop: 8 }}>{shareValidationError}</Text>}
                                <Button
                                    title="Generate QR Code"
                                    onPress={handleGenerateQR}
                                    variant="primary"
                                    fullWidth
                                    style={{ marginTop: 24 }}
                                />
                            </View>
                        ) : (
                            <View style={styles.qrContainer}>
                                <Text style={styles.qrTitle}>Verification QR</Text>
                                <View style={styles.qrWrapper}>
                                    <Image source={{ uri: shareData.qrCode }} style={styles.qrImage} resizeMode="contain" />
                                </View>
                                <View style={styles.shareCodeContainer}>
                                    <Text style={styles.shareCodeLabel}>Share Code</Text>
                                    <Text style={styles.shareCodeValue}>{shareData.shareCode}</Text>
                                </View>
                                <Button title="Done" onPress={onClose} variant="primary" fullWidth />
                            </View>
                        )}
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}
