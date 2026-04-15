import { appTheme } from '@/src/constants/design';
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
            <Text style={styles.historyMeta} numberOfLines={1}>
                <Ionicons name="business" size={14} color={appTheme.colors.textSubtle} /> {organizationName}
            </Text>
            {credentialOptionName ? (
                <Text style={styles.historyMeta} numberOfLines={1}>
                    <Ionicons name="options" size={14} color={appTheme.colors.textSubtle} /> {credentialOptionName}
                </Text>
            ) : null}
            <Text style={styles.historyNote}>{meta.note}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    historyCard: {
        backgroundColor: appTheme.colors.surface,
        borderRadius: appTheme.radius.xl,
        padding: 18,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: appTheme.colors.border,
        ...appTheme.shadows.soft,
    },
    historyTopRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 14,
    },
    statusPill: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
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
        fontSize: 12,
        color: appTheme.colors.textSubtle,
        fontWeight: '600',
        letterSpacing: 0.2,
    },
    historyTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: appTheme.colors.text,
        marginBottom: 10,
        letterSpacing: -0.3,
        lineHeight: 24,
    },
    historyMeta: {
        fontSize: 14,
        fontWeight: '600',
        color: appTheme.colors.textSubtle,
        marginBottom: 6,
        letterSpacing: -0.1,
    },
    historyNote: {
        fontSize: 13,
        color: appTheme.colors.textSubtle,
        marginTop: 10,
        lineHeight: 18,
        fontWeight: '500',
        backgroundColor: appTheme.colors.surfaceSubtle,
        padding: 10,
        borderRadius: appTheme.radius.sm,
    },
});
