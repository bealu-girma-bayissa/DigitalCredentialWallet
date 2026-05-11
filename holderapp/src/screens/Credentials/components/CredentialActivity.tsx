import { appTheme } from '@/src/constants/design';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View, ScrollView, ActivityIndicator } from 'react-native';

interface ActivityEvent {
    id: string;
    type: 'verified' | 'shared' | 'downloaded' | 'revoked' | 'issued';
    title: string;
    description: string;
    timestamp: string;
    icon: string;
    color: string;
}

interface CredentialActivityProps {
    credentialId: string;
    activities?: ActivityEvent[];
    isLoading?: boolean;
}

/**
 * Component to display credential activity history
 * Shows verification, sharing, and other credential events
 */
export function CredentialActivity({
    credentialId,
    activities = [],
    isLoading = false,
}: CredentialActivityProps) {
    const getActivityColor = (type: string) => {
        switch (type) {
            case 'verified':
                return appTheme.colors.success;
            case 'shared':
                return appTheme.colors.primary;
            case 'downloaded':
                return appTheme.colors.primary;
            case 'revoked':
                return appTheme.colors.danger;
            case 'issued':
                return appTheme.colors.warning;
            default:
                return appTheme.colors.textSubtle;
        }
    };

    const getActivityIcon = (type: string): any => {
        switch (type) {
            case 'verified':
                return 'checkmark-circle';
            case 'shared':
                return 'share-social';
            case 'downloaded':
                return 'download';
            case 'revoked':
                return 'close-circle';
            case 'issued':
                return 'document-text';
            default:
                return 'information-circle';
        }
    };

    const formatTime = (timestamp: string) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString();
    };

    if (isLoading) {
        return (
            <View style={styles.container}>
                <Text style={styles.title}>Activity</Text>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="small" color={appTheme.colors.primary} />
                    <Text style={styles.loadingText}>Loading activity...</Text>
                </View>
            </View>
        );
    }

    if (activities.length === 0) {
        return (
            <View style={styles.container}>
                <Text style={styles.title}>Activity</Text>
                <View style={styles.emptyContainer}>
                    <Ionicons name="time-outline" size={32} color={appTheme.colors.textSubtle} />
                    <Text style={styles.emptyText}>No activity yet</Text>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Activity</Text>
            <ScrollView style={styles.timeline} showsVerticalScrollIndicator={false}>
                {activities.map((activity, index) => (
                    <View key={activity.id} style={styles.timelineItem}>
                        {/* Timeline line */}
                        {index < activities.length - 1 && (
                            <View style={[styles.timelineLine, { backgroundColor: appTheme.colors.border }]} />
                        )}

                        {/* Activity dot */}
                        <View
                            style={[
                                styles.activityDot,
                                { backgroundColor: getActivityColor(activity.type) },
                            ]}
                        >
                            <Ionicons
                                name={getActivityIcon(activity.type) as any}
                                size={14}
                                color="#fff"
                            />
                        </View>

                        {/* Activity content */}
                        <View style={styles.activityContent}>
                            <View style={styles.activityHeader}>
                                <Text style={styles.activityTitle}>{activity.title}</Text>
                                <Text style={styles.activityTime}>{formatTime(activity.timestamp)}</Text>
                            </View>
                            <Text style={styles.activityDescription}>{activity.description}</Text>
                        </View>
                    </View>
                ))}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginTop: 24,
    },
    title: {
        fontSize: 16,
        fontWeight: '600',
        color: appTheme.colors.text,
        marginBottom: 16,
    },
    loadingContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 32,
        gap: 12,
    },
    loadingText: {
        fontSize: 12,
        color: appTheme.colors.textSubtle,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 32,
        gap: 12,
    },
    emptyText: {
        fontSize: 12,
        color: appTheme.colors.textSubtle,
    },
    timeline: {
        maxHeight: 300,
    },
    timelineItem: {
        flexDirection: 'row',
        marginBottom: 20,
        position: 'relative',
    },
    timelineLine: {
        position: 'absolute',
        left: 19,
        top: 40,
        width: 2,
        height: 40,
    },
    activityDot: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
        ...appTheme.shadows.soft,
    },
    activityContent: {
        flex: 1,
        paddingTop: 4,
    },
    activityHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    activityTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: appTheme.colors.text,
    },
    activityTime: {
        fontSize: 12,
        color: appTheme.colors.textSubtle,
    },
    activityDescription: {
        fontSize: 12,
        color: appTheme.colors.textSubtle,
        lineHeight: 16,
    },
});
