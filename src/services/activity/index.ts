import { storageService } from '../storage';
import { ACTIVITY_CONFIG, ACTIVITY_KEYS } from './constants';
import { Activity } from './types';
import { formatTimeAgo, getActivityIcon } from './utils';

class ActivityService {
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

            await storageService.storeData(ACTIVITY_KEYS.ACTIVITIES, updatedActivities);
            return activity;
        } catch (error) {
            console.error('Failed to record activity:', error);
            throw error;
        }
    }

    async getActivities(): Promise<Activity[]> {
        try {
            const activities = await storageService.retrieveData<Activity[]>(ACTIVITY_KEYS.ACTIVITIES);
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
            await storageService.deleteData(ACTIVITY_KEYS.ACTIVITIES);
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

