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
    
    return (
        <View style={styles.historyCard}>
            <View style={styles.historyTopRow}>
                <View style={[styles.statusPill, { backgroundColor: meta.bg }]}> 
                    <Ionicons name={meta.icon} size={12} color={meta.color} />
                    <Text style={[styles.statusPillText, { color: meta.color }]}>{meta.label}</Text>
                </View>
                <Text style={styles.historyDate}>{friendlyDate(request.created_at)}</Text>
            </View>

            <Text style={styles.historyId} numberOfLines={1}>Request ID: {request.id}</Text>
            <Text style={styles.historyMeta} numberOfLines={1}>Organization: {request.organization}</Text>
            <Text style={styles.historyMeta} numberOfLines={1}>Credential Type: {request.credential_type}</Text>
            {request.credential_option ? (
                <Text style={styles.historyMeta} numberOfLines={1}>Option: {request.credential_option}</Text>
            ) : null}
            <Text style={styles.historyNote}>{meta.note}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    historyCard: {
        backgroundColor: '#F8FAFC',
        borderRadius: 20,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    historyTopRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    statusPill: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 10,
        gap: 4,
    },
    statusPillText: {
        fontSize: 11,
        fontWeight: '700',
        textTransform: 'uppercase',
    },
    historyDate: {
        fontSize: 12,
        color: appTheme.colors.textSubtle,
        fontWeight: '500',
    },
    historyId: {
        fontSize: 11,
        color: appTheme.colors.textSubtle,
        fontFamily: 'monospace',
        marginBottom: 8,
        opacity: 0.7,
    },
    historyMeta: {
        fontSize: 14,
        fontWeight: '600',
        color: appTheme.colors.text,
        marginBottom: 4,
    },
    historyNote: {
        fontSize: 12,
        color: appTheme.colors.textSubtle,
        marginTop: 8,
        lineHeight: 16,
    },
});
