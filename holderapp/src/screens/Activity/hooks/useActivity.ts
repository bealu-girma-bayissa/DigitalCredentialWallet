import { appTheme } from '@/src/constants/design';
import { useState } from 'react';
import { Activity, activityService } from '../../../services/activity';
import type { HolderRequestHistoryItem } from '../../../services/api/types';
import { credentialRequestService } from '../../../services/credentialRequest';
import { presentationService } from '../../../services/presentation';

export interface PresentationHistoryItem {
    id: string;
    credential_type?: string;
    status: 'pending' | 'verified' | 'failed' | 'expired' | string;
    created_at: string;
    disclosed_claims_count?: number;
    verifier_org_name?: string;
    verification_result?: {
        is_valid: boolean;
        verified_at?: string;
        error?: string;
    };
}

export function useActivity() {
    const [activities, setActivities] = useState<Activity[]>([]);
    const [requestHistory, setRequestHistory] = useState<HolderRequestHistoryItem[]>([]);
    const [presentationHistory, setPresentationHistory] = useState<PresentationHistoryItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'activities' | 'requests' | 'presentations'>('activities');
    const [selectedFilter, setSelectedFilter] = useState<Activity['type'] | 'all'>('all');

    const loadActivities = async () => {
        setIsLoading(true);
        try {
            const [acts, history, presentations] = await Promise.all([
                activityService.getActivities(),
                credentialRequestService.listRequestHistory(),
                loadPresentationHistory()
            ]);
            setActivities(acts);
            setRequestHistory(history);
            setPresentationHistory(presentations);
        } catch {
            setActivities([]);
            setRequestHistory([]);
            setPresentationHistory([]);
        } finally {
            setIsLoading(false);
        }
    };

    const loadPresentationHistory = async (): Promise<PresentationHistoryItem[]> => {
        try {
            const { presentations } = await presentationService.listPresentationHistory(1, 50);
            return presentations.map((p: any) => ({
                id: p.id,
                credential_type: p.credential_type || p.type,
                status: p.status || 'pending',
                created_at: p.created_at,
                disclosed_claims_count: p.disclosed_claims_count || 0,
                verifier_org_name: p.verifier_org_name,
                verification_result: p.verification_result,
            }));
        } catch (error) {
            console.warn('[useActivity] Failed to load presentation history:', error);
            return [];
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

    const getPresentationStatusColor = (status: string): string => {
        switch (status) {
            case 'verified': return appTheme.colors.success;
            case 'pending': return appTheme.colors.warning;
            case 'failed':
            case 'expired': return appTheme.colors.danger;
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
        presentationHistory,
        isLoading, 
        activeTab,
        setActiveTab,
        selectedFilter, 
        setSelectedFilter,
        loadActivities, 
        getTypeLabel, 
        getTypeColor,
        getPresentationStatusColor,
        filtered, 
        activityTypes
    };
}
