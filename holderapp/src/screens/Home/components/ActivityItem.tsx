import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, View } from 'react-native';
import { appTheme } from '@/holderapp/src/constants/design';
import type { Activity } from '../../../services/activity';
import { activityService } from '../../../services/activity';
import { styles } from '../styles';

interface ActivityItemProps {
    activity: Activity;
    isLast: boolean;
}

export function ActivityItem({ activity, isLast }: ActivityItemProps) {
    return (
        <View style={[styles.activityItem, isLast && { borderBottomWidth: 0 }]}>
            <View style={[styles.actionIconWrap, { backgroundColor: appTheme.colors.background }]}> 
                <Ionicons name={activityService.getActivityIcon(activity.type)} size={16} color={appTheme.colors.primary} />
            </View>
            <View style={styles.activityInfo}>
                <Text style={styles.activityText} numberOfLines={1}>{activity.description}</Text>
                <Text style={styles.activityTime}>{new Date(activity.timestamp).toLocaleDateString()}</Text>
            </View>
        </View>
    );
}
