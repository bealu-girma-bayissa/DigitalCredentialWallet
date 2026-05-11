import { appTheme } from '@/src/constants/design';
import type { DecentralizedCredential } from '@/src/types/credential';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Modal, ScrollView, Text, TouchableOpacity, View, ActivityIndicator } from 'react-native';
import { Button } from '../../../components/common';
import type { Credential } from '../../../services/api/types';
import { useCredentialDownload } from '../hooks/useCredentialDownload';
import { styles } from '../styles';

interface DownloadModalProps {
    visible: boolean;
    credential: Credential | DecentralizedCredential | null;
    onClose: () => void;
}

type DownloadFormat = 'json' | 'backup';

/**
 * Modal for downloading and exporting credentials
 * Supports multiple formats: JSON, encrypted backup
 */
export function DownloadModal({ visible, credential, onClose }: DownloadModalProps) {
    const [selectedFormat, setSelectedFormat] = useState<DownloadFormat>('json');
    const [downloadStep, setDownloadStep] = useState<'select' | 'downloading' | 'success'>('select');
    const { isLoading, error, success, downloadAsJSON, downloadAsBackup, resetState } = useCredentialDownload();

    const handleDownload = async () => {
        if (!credential) return;

        setDownloadStep('downloading');
        try {
            if (selectedFormat === 'json') {
                await downloadAsJSON(credential);
            } else {
                await downloadAsBackup(credential);
            }
            setDownloadStep('success');
        } catch (err) {
            console.error('Download error:', err);
            setDownloadStep('select');
        }
    };

    const handleClose = () => {
        resetState();
        setDownloadStep('select');
        onClose();
    };

    const credentialName = credential && 'render_metadata' in credential 
        ? credential.render_metadata.title 
        : 'Credential';

    return (
        <Modal visible={visible} animationType="slide" transparent>
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Download Credential</Text>
                        <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
                            <Ionicons name="close" size={24} color={appTheme.colors.text} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.modalScroll}>
                        {downloadStep === 'select' ? (
                            <View style={styles.shareContent}>
                                <View style={styles.shareHeaderCard}>
                                    <Text style={styles.shareHeaderLabel}>Credential</Text>
                                    <Text style={styles.shareHeaderTitle} numberOfLines={1}>
                                        {credentialName}
                                    </Text>
                                    <Text style={styles.shareHeaderMeta}>
                                        Choose download format
                                    </Text>
                                </View>

                                <Text style={styles.shareSubtitle}>
                                    Select how you want to export your credential
                                </Text>

                                <View style={styles.claimsList}>
                                    {/* JSON Format */}
                                    <TouchableOpacity
                                        style={[
                                            styles.claimSelect,
                                            selectedFormat === 'json' && styles.claimSelectActive
                                        ]}
                                        onPress={() => setSelectedFormat('json')}
                                    >
                                        <View style={styles.claimInfo}>
                                            <Text style={styles.claimSelectKey}>JSON Format</Text>
                                            <Text style={styles.claimSelectValue}>
                                                Standard JSON file with all credential data
                                            </Text>
                                        </View>
                                        <View style={[styles.checkbox, selectedFormat === 'json' && styles.checkboxActive]}>
                                            {selectedFormat === 'json' && (
                                                <Ionicons name="checkmark" size={16} color="#fff" />
                                            )}
                                        </View>
                                    </TouchableOpacity>

                                    {/* Backup Format */}
                                    <TouchableOpacity
                                        style={[
                                            styles.claimSelect,
                                            selectedFormat === 'backup' && styles.claimSelectActive
                                        ]}
                                        onPress={() => setSelectedFormat('backup')}
                                    >
                                        <View style={styles.claimInfo}>
                                            <Text style={styles.claimSelectKey}>Encrypted Backup</Text>
                                            <Text style={styles.claimSelectValue}>
                                                Secure backup with metadata and timestamps
                                            </Text>
                                        </View>
                                        <View style={[styles.checkbox, selectedFormat === 'backup' && styles.checkboxActive]}>
                                            {selectedFormat === 'backup' && (
                                                <Ionicons name="checkmark" size={16} color="#fff" />
                                            )}
                                        </View>
                                    </TouchableOpacity>
                                </View>

                                {error && (
                                    <View style={[styles.errorContainer, { marginTop: 16 }]}>
                                        <Text style={styles.errorText}>{error}</Text>
                                    </View>
                                )}

                                <Button
                                    title="Download"
                                    onPress={handleDownload}
                                    variant="primary"
                                    fullWidth
                                    style={{ marginTop: 24 }}
                                    disabled={isLoading}
                                />
                            </View>
                        ) : downloadStep === 'downloading' ? (
                            <View style={[styles.qrContainer, { justifyContent: 'center', alignItems: 'center', minHeight: 300 }]}>
                                <ActivityIndicator size="large" color={appTheme.colors.primary} />
                                <Text style={[styles.qrTitle, { marginTop: 16 }]}>
                                    Preparing your credential...
                                </Text>
                                <Text style={styles.qrSubtitle}>
                                    This may take a moment
                                </Text>
                            </View>
                        ) : (
                            <View style={styles.qrContainer}>
                                <View style={[styles.successIcon, { marginBottom: 16 }]}>
                                    <Ionicons name="checkmark-circle" size={64} color={appTheme.colors.success} />
                                </View>
                                <Text style={styles.qrTitle}>Download Complete</Text>
                                <Text style={styles.qrSubtitle}>
                                    Your credential has been saved to your device
                                </Text>

                                <View style={[styles.shareCodeContainer, { marginTop: 24 }]}>
                                    <Text style={styles.shareCodeLabel}>Format</Text>
                                    <Text style={[styles.shareCodeValue, { fontSize: 16, textTransform: 'uppercase' }]}>
                                        {selectedFormat === 'json' ? 'JSON' : 'Backup'}
                                    </Text>
                                </View>

                                <View style={styles.qrActions}>
                                    <Button 
                                        title="Done" 
                                        onPress={handleClose}
                                        variant="primary"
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

const downloadStyles = {
    successIcon: {
        alignItems: 'center' as const,
        justifyContent: 'center' as const,
    },
};
