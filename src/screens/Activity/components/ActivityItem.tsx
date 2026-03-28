import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, View } from 'react-native';
import { Activity, activityService } from '../../../services/activity';
import { appTheme } from '@/src/constants/design';
import { styles } from '../styles';

interface ActivityItemProps {
    activity: Activity;
    index: number;
    total: number;
    getTypeLabel: (type: Activity['type']) => string;
    getTypeColor: (type: Activity['type']) => string;
}

export function ActivityItem({ activity, index, total, getTypeLabel, getTypeColor }: ActivityItemProps) {
    const color = getTypeColor(activity.type);
    const isLast = index === total - 1;

    return (
        <View style={styles.timelineRow}>
            <View style={styles.timelineLeft}>
                <View style={[styles.iconCircle, { backgroundColor: color + '15' }]}>
                    <Ionicons name={activityService.getActivityIcon(activity.type)} size={20} color={color} />
                </View>
                {!isLast && <View style={styles.connector} />}
            </View>
            <View style={styles.activityCard}>
                <View style={styles.cardTop}>
                    <Text style={styles.activityTitle} numberOfLines={1}>{activity.title}</Text>
                    <View style={[styles.typeBadge, { backgroundColor: color + '10' }]}>
                        <Text style={[styles.typeBadgeText, { color: color }]}>{getTypeLabel(activity.type).toUpperCase()}</Text>
                    </View>
                </View>
                <Text style={styles.activityDesc} numberOfLines={2}>{activity.description}</Text>
                <View style={styles.cardFooter}>
                    <Ionicons name="time-outline" size={12} color={appTheme.colors.textSubtle} />
                    <Text style={styles.activityTime}>{activityService.formatTimeAgo(activity.timestamp)}</Text>
                </View>
            </View>
        </View>
    );
}
