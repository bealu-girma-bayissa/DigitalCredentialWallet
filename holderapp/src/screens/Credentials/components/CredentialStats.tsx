import { appTheme } from '@/src/constants/design';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View, ActivityIndicator } from 'react-native';

interface CredentialStatsData {
    totalCredentials: number;
    activeCredentials: number;
    expiringSoon: number;
    revokedCredentials: number;
    totalVerifications: number;
    lastVerified?: string;
}

interface CredentialStatsProps {
    stats?: CredentialStatsData;
    isLoading?: boolean;
}

/**
 * Component to display credential statistics and overview
 * Shows counts and key metrics about the holder's credentials
 */
export function CredentialStats({ stats, isLoading = false }: CredentialStatsProps) {
    if (isLoading) {
        return (
            <View style={styles.container}>
                <ActivityIndicator size="small" color={appTheme.colors.primary} />
            </View>
        );
    }

    if (!stats) {
        return null;
    }

    const StatCard = ({
        icon,
        label,
        value,
        color,
        subtitle,
    }: {
        icon: string;
        label: string;
        value: number | string;
        color: string;
        subtitle?: string;
    }) => (
        <View style={[styles.statCard, { borderLeftColor: color }]}>
            <View style={[styles.statIcon, { backgroundColor: color + '15' }]}>
                <Ionicons name={icon as any} size={20} color={color} />
            </View>
            <View style={styles.statContent}>
                <Text style={styles.statLabel}>{label}</Text>
                <Text style={styles.statValue}>{value}</Text>
                {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Credential Overview</Text>

            {/* Main Stats Grid */}
            <View style={styles.statsGrid}>
                <StatCard
                    icon="shield-checkmark"
                    label="Total Credentials"
                    value={stats.totalCredentials}
                    color={appTheme.colors.primary}
                />
                <StatCard
                    icon="checkmark-circle"
                    label="Active"
                    value={stats.activeCredentials}
                    color={appTheme.colors.success}
                />
                <StatCard
                    icon="alert-circle"
                    label="Expiring Soon"
                    value={stats.expiringSoon}
                    color={appTheme.colors.warning}
                />
                <StatCard
                    icon="close-circle"
                    label="Revoked"
                    value={stats.revokedCredentials}
                    color={appTheme.colors.error}
                />
            </View>

            {/* Verification Stats */}
            <View style={styles.verificationCard}>
                <View style={styles.verificationHeader}>
                    <View style={[styles.verificationIcon, { backgroundColor: appTheme.colors.info + '15' }]}>
                        <Ionicons name="checkmark-done" size={20} color={appTheme.colors.info} />
                    </View>
                    <View style={styles.verificationContent}>
                        <Text style={styles.verificationLabel}>Total Verifications</Text>
                        <Text style={styles.verificationValue}>{stats.totalVerifications}</Text>
                    </View>
                </View>
                {stats.lastVerified && (
                    <Text style={styles.verificationSubtitle}>
                        Last verified: {new Date(stats.lastVerified).toLocaleDateString()}
                    </Text>
                )}
            </View>

            {/* Health Indicator */}
            <View style={styles.healthCard}>
                <View style={styles.healthHeader}>
                    <Ionicons name="heart" size={20} color={appTheme.colors.success} />
                    <Text style={styles.healthTitle}>Vault Health</Text>
                </View>
                <View style={styles.healthBar}>
                    <View
                        style={[
                            styles.healthFill,
                            {
                                width: `${Math.min(100, (stats.activeCredentials / Math.max(stats.totalCredentials, 1)) * 100)}%`,
                                backgroundColor: appTheme.colors.success,
                            },
                        ]}
                    />
                </View>
                <Text style={styles.healthText}>
                    {stats.activeCredentials} of {stats.totalCredentials} credentials are active
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginVertical: 16,
    },
    title: {
        fontSize: 16,
        fontWeight: '600',
        color: appTheme.colors.text,
        marginBottom: 16,
    },
    statsGrid: {
        gap: 12,
        marginBottom: 16,
    },
    statCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: appTheme.colors.surface,
        borderRadius: appTheme.radius.lg,
        padding: 12,
        borderLeftWidth: 4,
        ...appTheme.shadows.soft,
    },
    statIcon: {
        width: 40,
        height: 40,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    statContent: {
        flex: 1,
    },
    statLabel: {
        fontSize: 12,
        color: appTheme.colors.textSubtle,
        fontWeight: '500',
        marginBottom: 2,
    },
    statValue: {
        fontSize: 18,
        fontWeight: '700',
        color: appTheme.colors.text,
    },
    statSubtitle: {
        fontSize: 11,
        color: appTheme.colors.textSubtle,
        marginTop: 2,
    },
    verificationCard: {
        backgroundColor: appTheme.colors.info + '10',
        borderRadius: appTheme.radius.lg,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: appTheme.colors.info + '20',
    },
    verificationHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    verificationIcon: {
        width: 44,
        height: 44,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    verificationContent: {
        flex: 1,
    },
    verificationLabel: {
        fontSize: 12,
        color: appTheme.colors.textSubtle,
        fontWeight: '500',
        marginBottom: 2,
    },
    verificationValue: {
        fontSize: 20,
        fontWeight: '700',
        color: appTheme.colors.info,
    },
    verificationSubtitle: {
        fontSize: 12,
        color: appTheme.colors.textSubtle,
    },
    healthCard: {
        backgroundColor: appTheme.colors.surface,
        borderRadius: appTheme.radius.lg,
        padding: 16,
        borderWidth: 1,
        borderColor: appTheme.colors.border,
    },
    healthHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        gap: 8,
    },
    healthTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: appTheme.colors.text,
    },
    healthBar: {
        height: 8,
        backgroundColor: appTheme.colors.background,
        borderRadius: 4,
        overflow: 'hidden',
        marginBottom: 8,
    },
    healthFill: {
        height: '100%',
        borderRadius: 4,
    },
    healthText: {
        fontSize: 12,
        color: appTheme.colors.textSubtle,
    },
});
