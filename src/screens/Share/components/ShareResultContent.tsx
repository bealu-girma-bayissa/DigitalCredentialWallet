import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Button, FadeInSection } from '../../../components/common';
import { appTheme } from '@/src/constants/design';
import { styles } from '../styles';
import type { ShareResult } from '../types';

interface Props {
    result: ShareResult;
    copiedLink: boolean;
    copiedCode: boolean;
    onCopyLink: () => void;
    onCopyCode: () => void;
    onNativeShare: () => void;
    onOpenLink: () => void;
    onReset: () => void;
}

export function ShareResultContent({
    result, copiedLink, copiedCode, onCopyLink, onCopyCode, onNativeShare, onOpenLink, onReset
}: Props) {
    return (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <FadeInSection>
                <View style={styles.resultHeader}>
                    <View style={styles.resultCheckWrap}>
                        <Ionicons name="checkmark-circle" size={36} color={appTheme.colors.success} />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.resultTitle}>Presentation Ready</Text>
                        <Text style={styles.resultSub}>
                            {result.disclosedCount} field{result.disclosedCount !== 1 ? 's' : ''} disclosed from {result.credentialType}
                        </Text>
                    </View>
                </View>
            </FadeInSection>

            <FadeInSection delay={40}>
                <View style={styles.qrCard}>
                    <View style={styles.qrSectionHeader}>
                        <Ionicons name="qr-code-outline" size={18} color={appTheme.colors.primary} />
                        <Text style={styles.qrSectionTitle}>Scan QR Code</Text>
                    </View>
                    <Text style={styles.qrHint}>Let the verifier scan this to receive your credential</Text>
                    <View style={styles.qrImageWrap}>
                        <Image source={{ uri: result.qrCodeUrl }} style={styles.qrImage} resizeMode="contain" />
                    </View>
                </View>
            </FadeInSection>

            <FadeInSection delay={80}>
                <View style={styles.linkCard}>
                    <View style={styles.qrSectionHeader}>
                        <Ionicons name="link-outline" size={18} color={appTheme.colors.primary} />
                        <Text style={styles.qrSectionTitle}>Share Link</Text>
                    </View>
                    <Text style={styles.qrHint}>Copy and send this link to the verifier</Text>
                    <View style={styles.linkRow}>
                        <Text style={styles.linkText} numberOfLines={2}>{result.shareLink}</Text>
                        <TouchableOpacity style={styles.copyBtn} onPress={onCopyLink} activeOpacity={0.8}>
                            <Ionicons
                                name={copiedLink ? 'checkmark-circle' : 'copy-outline'}
                                size={20}
                                color={copiedLink ? appTheme.colors.success : appTheme.colors.primary}
                            />
                        </TouchableOpacity>
                    </View>
                    {copiedLink && <Text style={styles.copiedText}>Link copied!</Text>}
                </View>
            </FadeInSection>

            <FadeInSection delay={100}>
                <View style={styles.linkCard}>
                    <View style={styles.qrSectionHeader}>
                        <Ionicons name="keypad-outline" size={18} color={appTheme.colors.primary} />
                        <Text style={styles.qrSectionTitle}>Share Code</Text>
                    </View>
                    <Text style={styles.qrHint}>Give this short code to the verifier</Text>
                    <View style={styles.codeRow}>
                        <Text style={styles.codeText}>{result.shareCode}</Text>
                        <TouchableOpacity style={styles.copyBtn} onPress={onCopyCode} activeOpacity={0.8}>
                            <Ionicons
                                name={copiedCode ? 'checkmark-circle' : 'copy-outline'}
                                size={20}
                                color={copiedCode ? appTheme.colors.success : appTheme.colors.primary}
                            />
                        </TouchableOpacity>
                    </View>
                    {copiedCode && <Text style={styles.copiedText}>Code copied!</Text>}
                </View>
            </FadeInSection>

            <FadeInSection delay={120}>
                <View style={styles.actionRow}>
                    <Button title="Share via…" onPress={onNativeShare} style={{ flex: 1 }} size="lg" />
                    <Button title="Open Link" variant="outline" onPress={onOpenLink} style={{ flex: 1 }} size="lg" />
                </View>
                <Button title="Share Another" variant="ghost" onPress={onReset} fullWidth style={{ marginTop: 8 }} />
            </FadeInSection>
        </ScrollView>
    );
}
