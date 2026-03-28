import { useFocusEffect } from 'expo-router';
import React, { useState } from 'react';
import { Activity, activityService } from '../../../services/activity';
import type { Credential, CredentialRequest } from '../../../services/api/types';
import { credentialRequestService } from '../../../services/credentialRequest';
import { credentialService } from '../../../services/credentials';

export function useHome() {
    const [credentials, setCredentials] = useState<Credential[]>([]);
    const [pendingRequests, setPendingRequests] = useState<CredentialRequest[]>([]);
    const [recentActivities, setRecentActivities] = useState<Activity[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const loadAll = async () => {
        setIsLoading(true);
        try {
            const [creds, requests, activities] = await Promise.allSettled([
                credentialService.listCredentials(),
                credentialRequestService.listRequests(),
                activityService.getRecentActivities(5),
            ]);
            setCredentials(creds.status === 'fulfilled' && Array.isArray(creds.value) ? creds.value.slice(0, 3) : []);
            setPendingRequests(requests.status === 'fulfilled' && Array.isArray(requests.value) ? requests.value : []);
            setRecentActivities(activities.status === 'fulfilled' ? activities.value : []);
        } finally {
            setIsLoading(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => { loadAll(); }, [])
    );

    const activeCount = credentials.filter((c) => c.status === 'active').length;

    return {
        credentials,
        pendingRequests,
        recentActivities,
        isLoading,
        activeCount,
        loadAll
    };
}
