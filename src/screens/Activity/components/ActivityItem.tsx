import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../../../hooks/useAppTheme';
import { Activity, activityService } from '../../../services/activity';

interface ActivityItemProps {
    activity: Activity;
    index: number;
    total: number;
}

export function ActivityItem({ activity, index, total }: ActivityItemProps) {
    const theme = useAppTheme();
    const isLast = index === total - 1;
    
    // Status color mapping based on activity type
    const getStatusColor = () => {
        if (activity.type === 'login' || activity.type === 'registration') return theme.colors.success; 
        if (activity.type === 'credential_viewed' || activity.type === 'share') return theme.colors.info;
        return theme.colors.primary; 
    };

    const statusColor = getStatusColor();

    return (
        <View style={localStyles.row}>
            <View style={localStyles.timelineLeft}>
                <View style={[localStyles.dot, { backgroundColor: statusColor, borderColor: theme.colors.background }]} />
                {!isLast && <View style={[localStyles.line, { backgroundColor: theme.colors.borderStrong, opacity: 0.3 }]} />}
            </View>
            
            <View style={[localStyles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, theme.shadows.premium]}>
                <View style={localStyles.header}>
                    <Text style={[localStyles.title, { color: theme.colors.text }]}>{activity.title}</Text>
                    <Text style={[localStyles.time, { color: theme.colors.textSubtle }]}>{activityService.formatTimeAgo(activity.timestamp).toUpperCase()}</Text>
                </View>
                
                <Text style={[localStyles.desc, { color: theme.colors.textMuted }]}>{activity.description}</Text>
                
                {activity.title === 'Account Created' && (
                    <View style={[localStyles.didBox, { backgroundColor: theme.colors.surfaceSubtle }]}>
                        <Text style={[localStyles.boxLabel, { color: theme.colors.textSubtle }]}>DECENTRALIZED IDENTIFIER (DID)</Text>
                        <Text style={[localStyles.didText, { color: theme.colors.info }]}>did:sov:v1_29a73bd...f901c</Text>
                    </View>
                )}

                <View style={localStyles.badgeRow}>
                    <Ionicons 
                        name={activity.type === 'login' || activity.type === 'registration' ? "shield-checkmark" : "shield-outline"} 
                        size={14} 
                        color={statusColor} 
                    />
                    <Text style={[localStyles.badgeText, { color: statusColor }]}>
                        {activity.type === 'login' || activity.type === 'registration' ? 'SECURE SESSION' : 'DEVICE LEVEL'}
                    </Text>
                </View>
            </View>
        </View>
    );
}

const localStyles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        gap: 0,
        minHeight: 140,
    },
    timelineLeft: {
        width: 60,
        alignItems: 'center',
    },
    dot: {
        width: 14,
        height: 14,
        borderRadius: 7,
        marginTop: 24,
        zIndex: 2,
        borderWidth: 3,
    },
    line: {
        width: 1,
        flex: 1,
    },
    card: {
        flex: 1,
        borderRadius: 20,
        padding: 24,
        marginBottom: 20,
        marginRight: 24,
        borderWidth: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    title: {
        fontSize: 18,
        fontWeight: '800',
        letterSpacing: -0.3,
    },
    time: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 1,
    },
    desc: {
        fontSize: 15,
        lineHeight: 22,
        marginBottom: 16,
    },
    didBox: {
        padding: 16,
        borderRadius: 12,
        marginBottom: 16,
    },
    boxLabel: {
        fontSize: 9,
        fontWeight: '800',
        letterSpacing: 0.5,
        marginBottom: 6,
    },
    didText: {
        fontSize: 13,
        fontWeight: '600',
        fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    },
    badgeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    badgeText: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 0.8,
    }
});
