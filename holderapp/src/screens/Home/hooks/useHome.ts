import { DecentralizedCredential } from '@/src/types/credential';
import { useFocusEffect } from 'expo-router';
import React, { useState } from 'react';
import { Activity, activityService } from '../../../services/activity';
import type { CredentialRequest } from '../../../services/api/types';
import * as HolderAuth from '../../../services/auth/holderAuth';
import { credentialRequestService } from '../../../services/credentialRequest';
import { credentialService } from '../../../services/credentials';

export function useHome() {
    const [credentials, setCredentials] = useState<DecentralizedCredential[]>([]);
    const [pendingRequests, setPendingRequests] = useState<CredentialRequest[]>([]);
    const [recentActivities, setRecentActivities] = useState<Activity[]>([]);
    const [finNumber, setFinNumber] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const loadAll = async () => {
        setIsLoading(true);
        try {
            const [creds, requests, activities, nationalId] = await Promise.allSettled([
                credentialService.getStoredCredentials(),
                credentialRequestService.listRequests(),
                activityService.getRecentActivities(5),
                HolderAuth.getStoredNationalId()
            ]);
            setCredentials(creds.status === 'fulfilled' && Array.isArray(creds.value) ? creds.value.slice(0, 3) : []);
            setPendingRequests(requests.status === 'fulfilled' && Array.isArray(requests.value) ? requests.value : []);
            setRecentActivities(activities.status === 'fulfilled' ? activities.value : []);
            if (nationalId.status === 'fulfilled') setFinNumber(nationalId.value);
        } finally {
            setIsLoading(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => { loadAll(); }, [])
    );

    const activeCount = credentials.filter((c) => c.status === 'ACTIVE').length;
    
    // Identity Score Logic (0-100)
    const calculateIdentityScore = () => {
        let score = 60; // Base verified score for National ID
        const uniqueTypes = new Set(credentials.map(c => c.type)).size;
        score += (uniqueTypes * 10);
        score += (activeCount * 5);
        return Math.min(100, score);
    };

    const identityScore = calculateIdentityScore();

    return {
        credentials,
        pendingRequests,
        recentActivities,
        isLoading,
        activeCount,
        identityScore,
        finNumber,
        loadAll
    };
}
