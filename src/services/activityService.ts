import { storageService } from './storageService';

export interface Activity {
  id: string;
  type: 'share' | 'verify' | 'request' | 'login' | 'logout' | 'credential_added' | 'credential_viewed';
  title: string;
  description: string;
  timestamp: number;
  credentialId?: string;
  credentialType?: string;
}

class ActivityService {
  private readonly ACTIVITIES_KEY = 'wallet_activities';
  private readonly MAX_ACTIVITIES = 50; // Keep last 50 activities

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

      // Get existing activities
      const activities = await this.getActivities();

      // Add new activity to the beginning
      const updatedActivities = [activity, ...activities].slice(0, this.MAX_ACTIVITIES);

      // Save updated activities
      await storageService.storeData(this.ACTIVITIES_KEY, updatedActivities);

      console.log('Activity recorded:', activity);
      return activity;
    } catch (error) {
      console.error('Failed to record activity:', error);
      throw error;
    }
  }

  /**
   * Get all activities
   */
  async getActivities(): Promise<Activity[]> {
    try {
      const activities = await storageService.retrieveData<Activity[]>(this.ACTIVITIES_KEY);
      return activities || [];
    } catch (error) {
      console.error('Failed to get activities:', error);
      return [];
    }
  }

  /**
   * Get recent activities (last N)
   */
  async getRecentActivities(limit: number = 10): Promise<Activity[]> {
    try {
      const activities = await this.getActivities();
      return activities.slice(0, limit);
    } catch (error) {
      console.error('Failed to get recent activities:', error);
      return [];
    }
  }

  /**
   * Get activities by type
   */
  async getActivitiesByType(type: Activity['type']): Promise<Activity[]> {
    try {
      const activities = await this.getActivities();
      return activities.filter(a => a.type === type);
    } catch (error) {
      console.error('Failed to get activities by type:', error);
      return [];
    }
  }

  /**
   * Clear all activities
   */
  async clearActivities(): Promise<void> {
    try {
      await storageService.deleteData(this.ACTIVITIES_KEY);
      console.log('All activities cleared');
    } catch (error) {
      console.error('Failed to clear activities:', error);
    }
  }

  /**
   * Format time difference for display
   */
  formatTimeAgo(timestamp: number): string {
    const now = Date.now();
    const diff = now - timestamp;

    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 60) {
      return 'just now';
    } else if (minutes < 60) {
      return `${minutes}m ago`;
    } else if (hours < 24) {
      return `${hours}h ago`;
    } else if (days < 7) {
      return `${days}d ago`;
    } else {
      const date = new Date(timestamp);
      return date.toLocaleDateString();
    }
  }

  /**
   * Get activity icon based on type
   */
  getActivityIcon(type: Activity['type']): any {
    switch (type) {
      case 'share':
        return 'share-social';
      case 'verify':
        return 'checkmark-circle';
      case 'request':
        return 'document-text';
      case 'login':
        return 'log-in';
      case 'logout':
        return 'log-out';
      case 'credential_added':
        return 'add-circle';
      case 'credential_viewed':
        return 'eye';
      default:
        return 'information-circle';
    }
  }
}

export const activityService = new ActivityService();
