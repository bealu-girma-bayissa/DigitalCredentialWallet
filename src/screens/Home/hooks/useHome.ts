import { useFocusEffect } from 'expo-router';
import React, { useState } from 'react';
import { Activity, activityService } from '../../../services/activity';
import type { CredentialRequest } from '../../../services/api/types';
import { authService } from '../../../services/auth';
import { credentialRequestService } from '../../../services/credentialRequest';
import { credentialService } from '../../../services/credentials';
import { DecentralizedCredential } from '@/src/types/credential';

export function useHome() {
    const [credentials, setCredentials] = useState<DecentralizedCredential[]>([]);
    const [pendingRequests, setPendingRequests] = useState<CredentialRequest[]>([]);
    const [recentActivities, setRecentActivities] = useState<Activity[]>([]);
    const [finNumber, setFinNumber] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const loadAll = async () => {
        setIsLoading(true);
        try {
            const [creds, requests, activities, fin] = await Promise.allSettled([
                credentialService.getStoredCredentials(),
                credentialRequestService.listRequests(),
                activityService.getRecentActivities(5),
                authService.getFin()
            ]);
            setCredentials(creds.status === 'fulfilled' && Array.isArray(creds.value) ? creds.value.slice(0, 3) : []);
            setPendingRequests(requests.status === 'fulfilled' && Array.isArray(requests.value) ? requests.value : []);
            setRecentActivities(activities.status === 'fulfilled' ? activities.value : []);
            if (fin.status === 'fulfilled') setFinNumber(fin.value);
        } finally {
            setIsLoading(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => { loadAll(); }, [])
    );

    const activeCount = credentials.filter((c) => c.status === 'ACTIVE').length;

    return {
        credentials,
        pendingRequests,
        recentActivities,
        isLoading,
        activeCount,
        finNumber,
        loadAll
    };
}
