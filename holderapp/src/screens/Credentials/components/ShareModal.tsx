
import { appTheme } from '@/src/constants/design';
import type { DecentralizedCredential } from '@/src/types/credential';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Modal, ScrollView, Text, TouchableOpacity, View, Share, Clipboard, ActivityIndicator } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { Button } from '../../../components/common';
import { useError } from '../../../contexts/ErrorContext';
import type { Credential } from '../../../services/api/types';
import { ErrorService } from '../../../services/errorHandling/errorService';
import { presentationService } from '../../../services/presentation';
import { verificationService } from '../../../services/verification';
import { formatClaimValue, getCredentialDisclosureClaims, humanizeKey } from '../../../utils/uiHelpers';
import { styles } from '../styles';

interface ShareModalProps {
    visible: boolean;
    credential: Credential | DecentralizedCredential | null;
    onClose: () => void;
}

type ShareStep = 'select' | 'qr' | 'success';

export function ShareModal({ visible, credential, onClose }: ShareModalProps) {
    const HOLDER_QR_EXPIRES_MINUTES = 60;
    const [selectedClaims, setSelectedClaims] = useState<string[]>([]);
    const [shareData, setShareData] = useState<{ value: string; shareCode?: string; shareLink?: string } | null>(null);
    const [shareValidationError, setShareValidationError] = useState<string | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [copiedCode, setCopiedCode] = useState(false);
    const [currentStep, setCurrentStep] = useState<ShareStep>('select');
    const { showError } = useError();

    React.useEffect(() => {
        if (credential) {
            setSelectedClaims(Object.keys(getCredentialDisclosureClaims(credential)));
            setShareData(null);
            setShareValidationError(null);
            setCurrentStep('select');
            setCopiedCode(false);
        }
    }, [credential, visible]);

    const credentialTitle = credential && 'render_metadata' in credential
        ? credential.render_metadata?.title || (credential as any).render_metadata?.credential_title || 'Digital Credential'
        : 'Digital Credential';

    const toggleClaim = (claim: string) => {
        setShareValidationError(null);
        setSelectedClaims(prev => prev.includes(claim) ? prev.filter(c => c !== claim) : [...prev, claim]);
    };

    const handleCopyCode = async () => {
        if (shareData?.shareCode) {
            await Clipboard.setString(shareData.shareCode);
            setCopiedCode(true);
            setTimeout(() => setCopiedCode(false), 2000);
        }
    };

    const handleNativeShare = async () => {
        if (!shareData?.shareLink) return;
        try {
            await Share.share({
                message: `🔐 Verify my credential: ${credentialTitle}\n\nShare Code: ${shareData.shareCode}\nLink: ${shareData.shareLink}`,
                url: shareData.shareLink,
            });
        } catch (error) {
            console.error('Share error:', error);
        }
    };

    const handleGenerateQR = async () => {
        if (!credential) return;
        if (selectedClaims.length === 0) {
            setShareValidationError('Please select at least one field to disclose.');
            return;
        }
        
        setIsGenerating(true);
        try {
            const claims = getCredentialDisclosureClaims(credential);
            const selectedClaimNames = selectedClaims.filter((claim) => Object.prototype.hasOwnProperty.call(claims, claim));
            const generated = await verificationService.generateHolderPresentation({
                credential_ids: [credential.id],
                disclosed_claims: selectedClaimNames,
                expires_in_minutes: HOLDER_QR_EXPIRES_MINUTES,
            });

            const shareLink = presentationService.generateShareLink(generated.id);

            setShareData({
                value: shareLink,
                shareLink,
                shareCode: presentationService.generateShareCode(generated.id)
            });
            setCurrentStep('qr');
        } catch (error) {
            const friendly = ErrorService.toUserFriendlyError(error, 'generateQR');
            setShareValidationError(friendly.message);
            showError(error, 'generateQR');
        } finally {
            setIsGenerating(false);
        }
    };

    const handleReset = () => {
        setCurrentStep('select');
        setShareData(null);
        setShareValidationError(null);
    };

    if (!credential) return null;

    const claims = getCredentialDisclosureClaims(credential);

    return (
        <Modal visible={visible} animationType="slide" transparent>
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    {/* Header */}
                    <View style={styles.modalHeader}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                            <View style={[styles.requestSectionIcon, { backgroundColor: appTheme.colors.primarySoft }]}>
                                <Ionicons 
                                    name={currentStep === 'qr' ? 'qr-code' : 'share-social'} 
                                    size={20} 
                                    color={appTheme.colors.primary} 
                                />
                            </View>
                            <View>
                                <Text style={styles.modalTitle}>
                                    {currentStep === 'select' ? 'Share Credential' : 'Present Credential'}
                                </Text>
                                <Text style={styles.stepIndicator}>
                                    {currentStep === 'select' ? 'Select fields to disclose' : 'Show QR to verifier'}
                                </Text>
                            </View>
                        </View>
                        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                            <Ionicons name="close" size={22} color={appTheme.colors.text} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                        {currentStep === 'select' ? (
                            <View style={styles.shareContent}>
                                {/* Credential Preview Card */}
                                <View style={styles.shareHeaderCard}>
                                    <View style={{
                                        width: 56, height: 56, borderRadius: 16,
                                        backgroundColor: appTheme.colors.primary,
                                        justifyContent: 'center', alignItems: 'center',
                                        marginBottom: 12,
                                    }}>
                                        <Ionicons name="shield-checkmark" size={28} color="#FFF" />
                                    </View>
                                    <Text style={styles.shareHeaderLabel}>Credential</Text>
                                    <Text style={styles.shareHeaderTitle} numberOfLines={1}>
                                        {credentialTitle}
                                    </Text>
                                    <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                                        <View style={{
                                            flexDirection: 'row', alignItems: 'center', gap: 4,
                                            backgroundColor: appTheme.colors.primarySoft,
                                            paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20,
                                        }}>
                                            <Ionicons name="checkmark-circle" size={12} color={appTheme.colors.primary} />
                                            <Text style={{ fontSize: 11, fontWeight: '700', color: appTheme.colors.primary }}>
                                                {selectedClaims.length} field{selectedClaims.length === 1 ? '' : 's'}
                                            </Text>
                                        </View>
                                        <View style={{
                                            flexDirection: 'row', alignItems: 'center', gap: 4,
                                            backgroundColor: appTheme.colors.successSoft,
                                            paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20,
                                        }}>
                                            <Ionicons name="time-outline" size={12} color={appTheme.colors.success} />
                                            <Text style={{ fontSize: 11, fontWeight: '700', color: appTheme.colors.success }}>
                                                {HOLDER_QR_EXPIRES_MINUTES}min
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                                
                                <Text style={styles.shareSubtitle}>
                                    Select the fields you want to disclose to the verifier
                                </Text>
                                
                                {/* Claims Selection */}
                                <View style={styles.claimsList}>
                                    {Object.entries(claims).map(([key, value]) => {
                                        const isSelected = selectedClaims.includes(key);
                                        return (
                                            <TouchableOpacity
                                                key={key}
                                                style={[styles.claimSelect, isSelected && styles.claimSelectActive]}
                                                onPress={() => toggleClaim(key)}
                                                activeOpacity={0.7}
                                            >
                                                <View style={styles.claimInfo}>
                                                    <Text style={styles.claimSelectKey}>{humanizeKey(key)}</Text>
                                                    <Text style={styles.claimSelectValue} numberOfLines={1}>
                                                        {formatClaimValue(value)}
                                                    </Text>
                                                </View>
                                                <View style={[styles.checkbox, isSelected && styles.checkboxActive]}>
                                                    {isSelected && (
                                                        <Ionicons name="checkmark" size={16} color="#fff" />
                                                    )}
                                                </View>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </View>
                                
                                {shareValidationError && (
                                    <View style={[styles.errorContainer, { marginTop: 16 }]}>
                                        <Ionicons name="alert-circle" size={16} color={appTheme.colors.danger} />
                                        <Text style={styles.errorText}>{shareValidationError}</Text>
                                    </View>
                                )}
                                
                                <View style={{ height: 16 }} />
                                <Button
                                    title={isGenerating ? "Generating Secure Link..." : "Generate Secure QR"}
                                    onPress={handleGenerateQR}
                                    variant="primary"
                                    fullWidth
                                    disabled={isGenerating}
                                />
                            </View>
                        ) : (
                            <View style={styles.qrContainer}>
                                {/* Brand Header */}
                                <View style={{ alignItems: 'center', gap: 8, marginBottom: 8 }}>
                                    <View style={{
                                        width: 48, height: 48, borderRadius: 14,
                                        backgroundColor: appTheme.colors.primary,
                                        justifyContent: 'center', alignItems: 'center',
                                    }}>
                                        <Ionicons name="shield" size={24} color="#FFF" />
                                    </View>
                                    <Text style={styles.qrTitle}>Credential Verification</Text>
                                    <Text style={styles.qrSubtitle}>
                                        Show this QR to the verifier. It expires in {HOLDER_QR_EXPIRES_MINUTES} minutes.
                                    </Text>
                                </View>

                                {/* QR Code */}
                                <View style={styles.qrWrapper}>
                                    {shareData?.value && (
                                        <QRCode
                                            value={shareData.value}
                                            size={220}
                                            color="#000000"
                                            backgroundColor="#FFFFFF"
                                            logo={require('../../../../assets/images/icon.png')}
                                            logoSize={50}
                                            logoBackgroundColor="#FFFFFF"
                                            logoMargin={4}
                                            logoBorderRadius={8}
                                            ecl="H"
                                            quietZone={10}
                                        />
                                    )}
                                </View>

                                {/* Share Code */}
                                {shareData?.shareCode && (
                                    <View style={styles.shareCodeContainer}>
                                        <Text style={styles.shareCodeLabel}>Share Code</Text>
                                        <View style={[styles.shareCodeBox, { backgroundColor: appTheme.colors.primarySoft }]}>
                                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                                <Ionicons name="key-outline" size={16} color={appTheme.colors.primary} />
                                                <Text style={styles.shareCodeValue}>{shareData.shareCode}</Text>
                                            </View>
                                            <TouchableOpacity onPress={handleCopyCode} style={styles.copyCodeBtn}>
                                                <Ionicons 
                                                    name={copiedCode ? "checkmark-circle" : "copy-outline"} 
                                                    size={20} 
                                                    color={copiedCode ? appTheme.colors.success : appTheme.colors.primary}
                                                />
                                            </TouchableOpacity>
                                        </View>
                                        {copiedCode && (
                                            <Text style={[styles.shareCodeLabel, { color: appTheme.colors.success, textAlign: 'center' }]}>
                                                ✓ Copied to clipboard
                                            </Text>
                                        )}
                                    </View>
                                )}

                                {/* Social Share + Back */}
                                <View style={styles.qrActions}>
                                    <Button 
                                        title="Share via Link" 
                                        onPress={handleNativeShare}
                                        variant="primary"
                                        fullWidth
                                        icon="share-outline"
                                    />
                                    <Button 
                                        title="Back to Selection" 
                                        onPress={handleReset}
                                        variant="outline"
                                        fullWidth
                                    />
                                </View>
                            </View>
                        )}
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}