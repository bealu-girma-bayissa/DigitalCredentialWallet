import { appTheme } from '@/holderapp/src/constants/design';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { FadeInSection } from '../../../components/common';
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
    const normalizedStatus = result.status?.toLowerCase();
    const isVerified = normalizedStatus === 'success';

    return (
        <ScrollView contentContainerStyle={localStyles.content} showsVerticalScrollIndicator={false}>
            {/* Success Header */}
            <FadeInSection>
                <View style={localStyles.successHeader}>
                    <View style={localStyles.successIconBox}>
                        <Ionicons name="checkmark-circle" size={48} color={appTheme.colors.success} />
                    </View>
                    <Text style={localStyles.successTitle}>Ready to Share!</Text>
                    <Text style={localStyles.successSubtitle}>
                        {result.disclosedCount} field{result.disclosedCount !== 1 ? 's' : ''} from {result.credentialType}
                    </Text>
                    {!!result.verifierOrgName && (
                        <View style={localStyles.verifierBadge}>
                            <Ionicons name="business-outline" size={14} color={appTheme.colors.primary} />
                            <Text style={localStyles.verifierText}>{result.verifierOrgName}</Text>
                        </View>
                    )}
                </View>
            </FadeInSection>

            {/* Sharing Steps */}
            <FadeInSection delay={20}>
                <View style={localStyles.stepsContainer}>
                    <Text style={localStyles.stepsTitle}>Choose Your Sharing Method</Text>
                    
                    {/* Step 1: QR Code */}
                    <View style={localStyles.stepCard}>
                        <View style={localStyles.stepHeader}>
                            <View style={localStyles.stepNumber}>
                                <Text style={localStyles.stepNumberText}>1</Text>
                            </View>
                            <View style={localStyles.stepTitleBox}>
                                <View style={localStyles.stepTitleRow}>
                                    <Ionicons name="qr-code" size={20} color={appTheme.colors.primary} />
                                    <Text style={localStyles.stepTitle}>Scan QR Code</Text>
                                </View>
                                <Text style={localStyles.stepDescription}>Let the verifier scan this code</Text>
                            </View>
                        </View>
                        <View style={localStyles.qrContainer}>
                            <View style={localStyles.qrWrapper}>
                                <QRCode
                                    value={result.shareLink}
                                    size={200}
                                    color="#000000"
                                    backgroundColor="#FFFFFF"
                                    logo={require('../../../../assets/images/icon.png')}
                                    logoSize={50}
                                    logoBackgroundColor="#FFFFFF"
                                    logoMargin={4}
                                    logoBorderRadius={8}
                                    ecl="H"
                                    quietZone={8}
                                />
                            </View>
                        </View>
                    </View>

                    {/* Step 2: Share Link */}
                    <View style={localStyles.stepCard}>
                        <View style={localStyles.stepHeader}>
                            <View style={localStyles.stepNumber}>
                                <Text style={localStyles.stepNumberText}>2</Text>
                            </View>
                            <View style={localStyles.stepTitleBox}>
                                <View style={localStyles.stepTitleRow}>
                                    <Ionicons name="link" size={20} color={appTheme.colors.accent} />
                                    <Text style={localStyles.stepTitle}>Share Link</Text>
                                </View>
                                <Text style={localStyles.stepDescription}>Copy and send via any app</Text>
                            </View>
                        </View>
                        <View style={localStyles.linkContainer}>
                            <View style={localStyles.linkBox}>
                                <Text style={localStyles.linkText} numberOfLines={2}>{result.shareLink}</Text>
                            </View>
                            <TouchableOpacity 
                                style={[localStyles.actionButton, copiedLink && localStyles.actionButtonSuccess]} 
                                onPress={onCopyLink}
                                activeOpacity={0.7}
                            >
                                <Ionicons
                                    name={copiedLink ? 'checkmark-circle' : 'copy'}
                                    size={20}
                                    color={copiedLink ? appTheme.colors.success : appTheme.colors.primary}
                                />
                                <Text style={[localStyles.actionButtonText, copiedLink && localStyles.actionButtonTextSuccess]}>
                                    {copiedLink ? 'Copied!' : 'Copy Link'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Step 3: Share Code */}
                    <View style={localStyles.stepCard}>
                        <View style={localStyles.stepHeader}>
                            <View style={localStyles.stepNumber}>
                                <Text style={localStyles.stepNumberText}>3</Text>
                            </View>
                            <View style={localStyles.stepTitleBox}>
                                <View style={localStyles.stepTitleRow}>
                                    <Ionicons name="keypad" size={20} color={appTheme.colors.info} />
                                    <Text style={localStyles.stepTitle}>Share Code</Text>
                                </View>
                                <Text style={localStyles.stepDescription}>Give this short code verbally</Text>
                            </View>
                        </View>
                        <View style={localStyles.codeContainer}>
                            <View style={localStyles.codeBox}>
                                <Text style={localStyles.codeText}>{result.shareCode}</Text>
                            </View>
                            <TouchableOpacity 
                                style={[localStyles.actionButton, copiedCode && localStyles.actionButtonSuccess]} 
                                onPress={onCopyCode}
                                activeOpacity={0.7}
                            >
                                <Ionicons
                                    name={copiedCode ? 'checkmark-circle' : 'copy'}
                                    size={20}
                                    color={copiedCode ? appTheme.colors.success : appTheme.colors.primary}
                                />
                                <Text style={[localStyles.actionButtonText, copiedCode && localStyles.actionButtonTextSuccess]}>
                                    {copiedCode ? 'Copied!' : 'Copy Code'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </FadeInSection>

            {/* Action Buttons */}
            <FadeInSection delay={40}>
                <View style={localStyles.actionsContainer}>
                    <TouchableOpacity style={localStyles.primaryAction} onPress={onNativeShare} activeOpacity={0.8}>
                        <Ionicons name="share-social" size={24} color="#fff" />
                        <Text style={localStyles.primaryActionText}>Share via Apps</Text>
                    </TouchableOpacity>
                    
                    <View style={localStyles.secondaryActions}>
                        <TouchableOpacity style={localStyles.secondaryAction} onPress={onOpenLink} activeOpacity={0.8}>
                            <Ionicons name="open-outline" size={20} color={appTheme.colors.primary} />
                            <Text style={localStyles.secondaryActionText}>Open Link</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={localStyles.secondaryAction} onPress={onReset} activeOpacity={0.8}>
                            <Ionicons name="refresh-outline" size={20} color={appTheme.colors.primary} />
                            <Text style={localStyles.secondaryActionText}>Share Another</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </FadeInSection>
        </ScrollView>
    );
}

const localStyles = StyleSheet.create({
    content: {
        padding: 20,
        paddingBottom: 40,
    },
    successHeader: {
        alignItems: 'center',
        marginBottom: 32,
        paddingTop: 20,
    },
    successIconBox: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: appTheme.colors.successSoft,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    successTitle: {
        fontSize: 28,
        fontWeight: '800',
        color: appTheme.colors.text,
        marginBottom: 8,
    },
    successSubtitle: {
        fontSize: 15,
        color: appTheme.colors.textMuted,
        textAlign: 'center',
        marginBottom: 12,
    },
    verifierBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: appTheme.colors.primarySoft,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: appTheme.radius.pill,
    },
    verifierText: {
        fontSize: 13,
        fontWeight: '600',
        color: appTheme.colors.primary,
    },
    stepsContainer: {
        gap: 16,
    },
    stepsTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: appTheme.colors.text,
        marginBottom: 8,
    },
    stepCard: {
        backgroundColor: appTheme.colors.surface,
        borderRadius: appTheme.radius.xl,
        padding: 20,
        borderWidth: 1,
        borderColor: appTheme.colors.border,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    stepHeader: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 16,
        gap: 12,
    },
    stepNumber: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: appTheme.colors.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
    },
    stepNumberText: {
        fontSize: 16,
        fontWeight: '800',
        color: appTheme.colors.primary,
    },
    stepTitleBox: {
        flex: 1,
    },
    stepTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 4,
    },
    stepTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: appTheme.colors.text,
    },
    stepDescription: {
        fontSize: 13,
        color: appTheme.colors.textSubtle,
    },
    qrContainer: {
        alignItems: 'center',
        paddingVertical: 16,
    },
    qrWrapper: {
        padding: 16,
        backgroundColor: '#fff',
        borderRadius: appTheme.radius.lg,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 4,
    },
    linkContainer: {
        gap: 12,
    },
    linkBox: {
        backgroundColor: appTheme.colors.surfaceSubtle,
        borderRadius: appTheme.radius.md,
        padding: 16,
        borderWidth: 1,
        borderColor: appTheme.colors.border,
    },
    linkText: {
        fontSize: 13,
        color: appTheme.colors.textMuted,
        fontFamily: 'monospace',
        lineHeight: 20,
    },
    codeContainer: {
        gap: 12,
    },
    codeBox: {
        backgroundColor: appTheme.colors.surfaceSubtle,
        borderRadius: appTheme.radius.md,
        padding: 20,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: appTheme.colors.border,
    },
    codeText: {
        fontSize: 32,
        fontWeight: '800',
        color: appTheme.colors.primary,
        letterSpacing: 4,
        fontFamily: 'monospace',
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: appTheme.colors.primarySoft,
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: appTheme.radius.lg,
        borderWidth: 1,
        borderColor: appTheme.colors.primary,
    },
    actionButtonSuccess: {
        backgroundColor: appTheme.colors.successSoft,
        borderColor: appTheme.colors.success,
    },
    actionButtonText: {
        fontSize: 15,
        fontWeight: '700',
        color: appTheme.colors.primary,
    },
    actionButtonTextSuccess: {
        color: appTheme.colors.success,
    },
    actionsContainer: {
        marginTop: 24,
        gap: 12,
    },
    primaryAction: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        backgroundColor: appTheme.colors.primary,
        paddingVertical: 18,
        borderRadius: appTheme.radius.lg,
        shadowColor: appTheme.colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    primaryActionText: {
        fontSize: 17,
        fontWeight: '700',
        color: '#fff',
    },
    secondaryActions: {
        flexDirection: 'row',
        gap: 12,
    },
    secondaryAction: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: appTheme.colors.surface,
        paddingVertical: 14,
        borderRadius: appTheme.radius.lg,
        borderWidth: 1,
        borderColor: appTheme.colors.border,
    },
    secondaryActionText: {
        fontSize: 14,
        fontWeight: '600',
        color: appTheme.colors.primary,
    },
});
