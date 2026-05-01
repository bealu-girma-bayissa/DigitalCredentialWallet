import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Platform, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ScreenBackground } from '../../components/common';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { appTheme } from '../../constants/design';

export default function CredentialDetailScreen() {
    const router = useRouter();

    return (
        <ScreenBackground>
            <SafeAreaView style={styles.safeArea}>
                {/* Modern Header */}
                <View style={styles.header}>
                    <TouchableOpacity 
                        style={styles.backBtn} 
                        onPress={() => router.back()}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="arrow-back" size={24} color={appTheme.colors.text} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Credential Details</Text>
                    <TouchableOpacity style={styles.moreBtn} activeOpacity={0.7}>
                        <Ionicons name="ellipsis-horizontal" size={24} color={appTheme.colors.text} />
                    </TouchableOpacity>
                </View>

                <ScrollView 
                    contentContainerStyle={styles.content}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Credential Hero Card */}
                    <View style={styles.heroCard}>
                        <View style={styles.iconContainer}>
                            <Ionicons name="shield-checkmark" size={48} color={appTheme.colors.primary} />
                        </View>
                        <Text style={styles.credentialName}>Government ID</Text>
                        <Badge label="Verified" tone="success" />
                        <View style={styles.issuerBadge}>
                            <Ionicons name="business" size={14} color={appTheme.colors.textSubtle} />
                            <Text style={styles.issuerText}>National Authority</Text>
                        </View>
                    </View>

                    {/* Details Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Credential Information</Text>
                        <View style={styles.detailsCard}>
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Credential ID</Text>
                                <Text style={styles.detailValue}>VC-0099123</Text>
                            </View>
                            <View style={styles.divider} />
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Issued Date</Text>
                                <Text style={styles.detailValue}>Jan 10, 2026</Text>
                            </View>
                            <View style={styles.divider} />
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Expiry Date</Text>
                                <Text style={styles.detailValue}>Jan 10, 2031</Text>
                            </View>
                            <View style={styles.divider} />
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Status</Text>
                                <View style={styles.statusPill}>
                                    <View style={[styles.statusDot, { backgroundColor: appTheme.colors.success }]} />
                                    <Text style={[styles.statusText, { color: appTheme.colors.success }]}>Active</Text>
                                </View>
                            </View>
                        </View>
                    </View>

                    {/* Actions */}
                    <View style={styles.actionsSection}>
                        <Button title="Share Credential" icon="share-social" />
                        <Button title="Download" icon="download-outline" variant="secondary" />
                        <Button title="Revoke Credential" icon="close-circle" variant="danger" />
                    </View>
                </ScrollView>
            </SafeAreaView>
        </ScreenBackground>
    );
}

const styles = StyleSheet.create({
    safeArea: { 
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 24,
        paddingTop: Platform.OS === 'ios' ? 10 : 20,
        paddingBottom: 16,
        backgroundColor: appTheme.colors.surface,
        borderBottomWidth: 1,
        borderBottomColor: appTheme.colors.border,
    },
    backBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: appTheme.colors.background,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: appTheme.colors.text,
        letterSpacing: -0.3,
    },
    moreBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: appTheme.colors.background,
        alignItems: 'center',
        justifyContent: 'center',
    },
    content: { 
        padding: 24,
        paddingBottom: 40,
    },
    heroCard: {
        backgroundColor: appTheme.colors.surface,
        borderRadius: appTheme.radius.xl,
        padding: 32,
        alignItems: 'center',
        marginBottom: 28,
        ...appTheme.shadows.premium,
        borderWidth: 1,
        borderColor: appTheme.colors.border,
    },
    iconContainer: {
        width: 96,
        height: 96,
        borderRadius: 48,
        backgroundColor: appTheme.colors.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
        ...appTheme.shadows.soft,
    },
    credentialName: {
        fontSize: 28,
        fontWeight: '900',
        color: appTheme.colors.text,
        marginBottom: 12,
        letterSpacing: -0.5,
    },
    issuerBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 12,
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: appTheme.colors.background,
        borderRadius: appTheme.radius.pill,
    },
    issuerText: {
        fontSize: 14,
        fontWeight: '600',
        color: appTheme.colors.textSubtle,
    },
    section: {
        marginBottom: 28,
    },
    sectionTitle: {
        fontSize: 13,
        fontWeight: '800',
        color: appTheme.colors.textSubtle,
        textTransform: 'uppercase',
        letterSpacing: 1.2,
        marginBottom: 12,
        marginLeft: 4,
    },
    detailsCard: {
        backgroundColor: appTheme.colors.surface,
        borderRadius: appTheme.radius.xl,
        padding: 20,
        ...appTheme.shadows.soft,
        borderWidth: 1,
        borderColor: appTheme.colors.border,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
    },
    detailLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: appTheme.colors.textSubtle,
    },
    detailValue: {
        fontSize: 15,
        fontWeight: '700',
        color: appTheme.colors.text,
        letterSpacing: -0.2,
    },
    divider: {
        height: 1,
        backgroundColor: appTheme.colors.border,
        opacity: 0.6,
    },
    statusPill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: appTheme.colors.successSoft,
        borderRadius: appTheme.radius.pill,
        borderWidth: 1,
        borderColor: 'rgba(16, 185, 129, 0.2)',
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '800',
        letterSpacing: 0.3,
    },
    actionsSection: {
        gap: 12,
    },
});
