import { appTheme } from '@/holderapp/src/constants/design';
import { useState } from 'react';
import { Activity, activityService } from '../../../services/activity';
import type { HolderRequestHistoryItem } from '../../../services/api/types';
import { credentialRequestService } from '../../../services/credentialRequest';

export function useActivity() {
    const [activities, setActivities] = useState<Activity[]>([]);
    const [requestHistory, setRequestHistory] = useState<HolderRequestHistoryItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'activities' | 'requests'>('activities');
    const [selectedFilter, setSelectedFilter] = useState<Activity['type'] | 'all'>('all');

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
        return ({
            share: 'Shared', verify: 'Verified', request: 'Requested',
            login: 'Login', logout: 'Logout',
            credential_added: 'Added', credential_viewed: 'Viewed',
            otp_request: 'OTP Request', registration: 'Registration',
            local_auth_setup: 'PIN Setup', local_auth: 'Login',
            pin_reset_otp_request: 'PIN Reset OTP', pin_reset: 'PIN Reset',
        }[type] ?? 'Activity');
    };

    const getTypeColor = (type: Activity['type']): string => {
        switch (type) {
            case 'login':
            case 'local_auth':
            case 'registration': return appTheme.colors.success;
            case 'logout': return appTheme.colors.warning;
            case 'share':
            case 'request':
            case 'credential_viewed': return appTheme.colors.primary;
            default: return appTheme.colors.textSubtle;
        }
    };

    const filtered = selectedFilter === 'all' 
        ? activities 
        : activities.filter((a) => a.type === selectedFilter);

    const activityTypes: Array<Activity['type'] | 'all'> = [
        'all', 
        'login', 
        'logout', 
        'credential_viewed', 
        'share', 
        'request', 
        'credential_added', 
        'verify',
        'registration',
        'local_auth',
        'otp_request',
    ];

    return {
        activities, 
        requestHistory, 
        isLoading, 
        activeTab,
        setActiveTab,
        selectedFilter, 
        setSelectedFilter,
        loadActivities, 
        getTypeLabel, 
        getTypeColor, 
        filtered, 
        activityTypes
    };
}
