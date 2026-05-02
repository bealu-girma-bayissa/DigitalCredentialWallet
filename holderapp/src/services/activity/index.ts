import { storageService } from '../storage';
import { authService } from '../auth';
import { ACTIVITY_CONFIG, ACTIVITY_KEYS } from './constants';
import { Activity } from './types';
import { formatTimeAgo, getActivityIcon } from './utils';

class ActivityService {
    /**
     * Get the storage key for the current user.
     * Fallback to the global key if no user is found (e.g. login activity before FIN is known).
     */
    private async getStorageKey(): Promise<string> {
        const fin = await authService.getFin();
        if (!fin) return ACTIVITY_KEYS.ACTIVITIES;
        return `${ACTIVITY_KEYS.ACTIVITIES}_${fin}`;
    }

    /**
     * Record a new activity
     */
    async recordActivity(
        type: Activity['type'],
        title: string,
        description: string,
        credentialId?: string,
        credentialType?: string
    ): Promise<Activity> {
        try {
            const activity: Activity = {
                id: `activity-${Date.now()}`,
                type,
                title,
                description,
                timestamp: Date.now(),
                credentialId,
                credentialType,
            };

            const activities = await this.getActivities();
            const updatedActivities = [activity, ...activities].slice(0, ACTIVITY_CONFIG.MAX_ACTIVITIES);

            const storageKey = await this.getStorageKey();
            await storageService.storeData(storageKey, updatedActivities);
            return activity;
        } catch (error) {
            console.error('Failed to record activity:', error);
            throw error;
        }
    }

    async getActivities(): Promise<Activity[]> {
        try {
            const storageKey = await this.getStorageKey();
            const activities = await storageService.retrieveData<Activity[]>(storageKey);
            return activities || [];
        } catch (error) {
            console.error('Failed to get activities:', error);
            return [];
        }
    }

    async getRecentActivities(limit: number = 10): Promise<Activity[]> {
        const activities = await this.getActivities();
        return activities.slice(0, limit);
    }

    async getActivitiesByType(type: Activity['type']): Promise<Activity[]> {
        const activities = await this.getActivities();
        return activities.filter(a => a.type === type);
    }

    async clearActivities(): Promise<void> {
        try {
            const storageKey = await this.getStorageKey();
            await storageService.deleteData(storageKey);
        } catch (error) {
            console.error('Failed to clear activities:', error);
        }
    }

    formatTimeAgo(timestamp: number): string {
        return formatTimeAgo(timestamp);
    }

    getActivityIcon(type: Activity['type']): any {
        return getActivityIcon(type);
    }
}

export const activityService = new ActivityService();
export * from './constants';
export * from './types';
export * from './utils';

