import { appTheme } from '@/src/constants/design';
import { useState } from 'react';
import { Activity, activityService } from '../../../services/activity';
import type { HolderRequestHistoryItem } from '../../../services/api/types';
import { credentialRequestService } from '../../../services/credentialRequest';

export function useActivity() {
    const [activities, setActivities] = useState<Activity[]>([]);
    const [requestHistory, setRequestHistory] = useState<HolderRequestHistoryItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedFilter, setSelectedFilter] = useState<Activity['type'] | 'all' | 'request_history'>('all');

    const loadActivities = async () => {
        setIsLoading(true);
        try {
            const [acts, history] = await Promise.all([
                activityService.getActivities(),
                credentialRequestService.listRequestHistory()
            ]);
            setActivities(acts);
            setRequestHistory(history);
        } catch {
            setActivities([]);
            setRequestHistory([]);
        } finally {
            setIsLoading(false);
        }
    };

    const getTypeLabel = (type: string): string => {
        if (type === 'request_history') return 'Request History';
        return ({
            share: 'Shared', verify: 'Verified', request: 'Requested',
            login: 'Login', logout: 'Logout',
            credential_added: 'Added', credential_viewed: 'Viewed',
        }[type] ?? 'Activity');
    };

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

    const filtered = selectedFilter === 'all' 
        ? activities 
        : selectedFilter === 'request_history' 
            ? [] 
            : activities.filter((a) => a.type === selectedFilter);

    const activityTypes: Array<Activity['type'] | 'all' | 'request_history'> = [
        'all', 
        'request_history',
        'login', 
        'logout', 
        'credential_viewed', 
        'share', 
        'request', 
        'credential_added', 
        'verify'
    ];

    return {
        activities, requestHistory, isLoading, selectedFilter, setSelectedFilter,
        loadActivities, getTypeLabel, getTypeColor, filtered, activityTypes
    };
}
