import { useState } from 'react';
import { appTheme } from '@/src/constants/design';
import { Activity, activityService } from '../../../services/activity';

export function useActivity() {
    const [activities, setActivities] = useState<Activity[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedFilter, setSelectedFilter] = useState<Activity['type'] | 'all'>('all');

    const loadActivities = async () => {
        setIsLoading(true);
        try {
            setActivities(await activityService.getActivities());
        } catch {
            setActivities([]);
        } finally {
            setIsLoading(false);
        }
    };

    const getTypeLabel = (type: Activity['type']): string => ({
        share: 'Shared', verify: 'Verified', request: 'Requested',
        login: 'Login', logout: 'Logout',
        credential_added: 'Added', credential_viewed: 'Viewed',
    }[type] ?? 'Activity');

    const getTypeColor = (type: Activity['type']): string => {
        switch (type) {
            case 'login': return appTheme.colors.success;
            case 'logout': return appTheme.colors.warning;
            case 'share':
            case 'request':
            case 'credential_viewed': return appTheme.colors.primary;
            default: return appTheme.colors.textSubtle;
        }
    };

    const filtered = selectedFilter === 'all' ? activities : activities.filter((a) => a.type === selectedFilter);
    const activityTypes: Array<Activity['type'] | 'all'> = ['all', 'login', 'logout', 'credential_viewed', 'share', 'request', 'credential_added', 'verify'];

    return {
        activities, isLoading, selectedFilter, setSelectedFilter,
        loadActivities, getTypeLabel, getTypeColor, filtered, activityTypes
    };
}
