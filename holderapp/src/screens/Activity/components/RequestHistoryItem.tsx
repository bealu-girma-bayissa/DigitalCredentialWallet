import { appTheme } from '@/holderapp/src/constants/design';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface RequestHistoryItemProps {
    request: any;
    statusMeta: (status: string) => any;
    friendlyDate: (date?: string) => string;
}

export const RequestHistoryItem: React.FC<RequestHistoryItemProps> = ({
    request,
    statusMeta,
    friendlyDate
}) => {
    const meta = statusMeta(request.status);

    // Display friendly names instead of IDs
    const organizationName = request.organization_name || request.organization || 'Unknown Organization';
    const credentialTypeName = request.credential_type_name || request.credential_type || 'Unknown Type';
    const credentialOptionName = request.credential_option_name || request.credential_option;

    return (
        <View style={styles.historyCard}>
            <View style={styles.historyTopRow}>
                <View style={[styles.statusPill, { backgroundColor: meta.bg, borderColor: meta.color }]}>
                    <Ionicons name={meta.icon} size={14} color={meta.color} />
                    <Text style={[styles.statusPillText, { color: meta.color }]}>{meta.label}</Text>
                </View>
                <Text style={styles.historyDate}>{friendlyDate(request.created_at)}</Text>
            </View>

            <Text style={styles.historyTitle} numberOfLines={2}>{credentialTypeName}</Text>
            <View style={styles.metaRow}>
                <Ionicons name="business" size={14} color={appTheme.colors.textSubtle} />
                <Text style={styles.historyMeta} numberOfLines={1}>{organizationName}</Text>
            </View>
            {credentialOptionName ? (
                <View style={styles.metaRow}>
                    <Ionicons name="options" size={14} color={appTheme.colors.textSubtle} />
                    <Text style={styles.historyMeta} numberOfLines={1}>{credentialOptionName}</Text>
                </View>
            ) : null}
            <Text style={styles.historyNote}>{meta.note}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    historyCard: {
        backgroundColor: appTheme.colors.surface,
        borderRadius: appTheme.radius.xl,
        padding: 20,
        paddingHorizontal: 24,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: appTheme.colors.border,
        ...appTheme.shadows.soft,
    },
    historyTopRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    statusPill: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: appTheme.radius.pill,
        gap: 6,
        borderWidth: 1,
    },
    statusPillText: {
        fontSize: 11,
        fontWeight: '800',
        textTransform: 'uppercase',
        letterSpacing: 0.8,
    },
    historyDate: {
        fontSize: 13,
        color: appTheme.colors.textSubtle,
        fontWeight: '600',
    },
    historyTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: appTheme.colors.text,
        marginBottom: 12,
        letterSpacing: -0.3,
        lineHeight: 26,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 8,
    },
    historyMeta: {
        fontSize: 15,
        fontWeight: '500',
        color: appTheme.colors.textSubtle,
        flex: 1,
    },
    historyNote: {
        fontSize: 14,
        color: appTheme.colors.textSubtle,
        marginTop: 12,
        lineHeight: 20,
        fontWeight: '500',
        backgroundColor: appTheme.colors.surfaceSubtle,
        padding: 12,
        paddingHorizontal: 14,
        borderRadius: appTheme.radius.sm,
    },
});
