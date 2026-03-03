import { VerifiableCredential, StoredCredential, ActivityItem } from '../types/credential';
import { storageService } from './storageService';

class CredentialService {
  private readonly CREDENTIALS_KEY = 'stored_credentials';
  private readonly ACTIVITY_KEY = 'activity_items';

  async addCredential(credential: VerifiableCredential): Promise<StoredCredential> {
    const storedCredential: StoredCredential = {
      id: credential.id || `urn:uuid:${Date.now()}`,
      rawCredential: credential,
      addedAt: Date.now(),
      lastAccessed: Date.now(),
      isFavorite: false,
      tags: this.extractTags(credential),
      status: this.checkStatus(credential),
    };

    const credentials = await this.getAllCredentials();
    credentials.push(storedCredential);
    await storageService.storeData(this.CREDENTIALS_KEY, credentials);

    // Add to activity
    await this.addActivity({
      id: `activity-${Date.now()}`,
      title: `${credential.type} Added`,
      subtitle: this.getCredentialTitle(credential),
      timestamp: 'Just now',
      icon: 'add-circle',
      iconColor: '#007AFF',
      credentialId: storedCredential.id,
    });

    return storedCredential;
  }

  async getAllCredentials(): Promise<StoredCredential[]> {
    const credentials = await storageService.retrieveData<StoredCredential[]>(this.CREDENTIALS_KEY);
    return credentials || [];
  }

  async getCredentialById(id: string): Promise<StoredCredential | null> {
    const credentials = await this.getAllCredentials();
    const credential = credentials.find(c => c.id === id);
    if (credential) {
      credential.lastAccessed = Date.now();
      await this.updateCredential(credential);
    }
    return credential || null;
  }

  async deleteCredential(id: string): Promise<void> {
    const credentials = await this.getAllCredentials();
    const filtered = credentials.filter(c => c.id !== id);
    await storageService.storeData(this.CREDENTIALS_KEY, filtered);
  }

  async toggleFavorite(id: string): Promise<StoredCredential | null> {
    const credentials = await this.getAllCredentials();
    const index = credentials.findIndex(c => c.id === id);
    
    if (index !== -1) {
      credentials[index].isFavorite = !credentials[index].isFavorite;
      await storageService.storeData(this.CREDENTIALS_KEY, credentials);
      return credentials[index];
    }
    return null;
  }

  async updateCredential(credential: StoredCredential): Promise<void> {
    const credentials = await this.getAllCredentials();
    const index = credentials.findIndex(c => c.id === credential.id);
    if (index !== -1) {
      credentials[index] = credential;
      await storageService.storeData(this.CREDENTIALS_KEY, credentials);
    }
  }

  async getAllActivities(): Promise<ActivityItem[]> {
    const activities = await storageService.retrieveData<ActivityItem[]>(this.ACTIVITY_KEY);
    return activities || this.getDefaultActivities();
  }

  async addActivity(activity: ActivityItem): Promise<void> {
    const activities = await this.getAllActivities();
    activities.unshift(activity);
    await storageService.storeData(this.ACTIVITY_KEY, activities.slice(0, 20));
  }

  private async saveCredentials(credentials: StoredCredential[]): Promise<void> {
    await storageService.storeData(this.CREDENTIALS_KEY, credentials);
  }

  private extractTags(credential: VerifiableCredential): string[] {
    const tags: string[] = [];
    if (Array.isArray(credential.type)) {
      tags.push(...credential.type.map(t => t.toString()));
    } else {
      tags.push(credential.type.toString());
    }
    return [...new Set(tags)];
  }

  private checkStatus(credential: VerifiableCredential): 'verified' | 'pending' | 'expired' {
    if (!credential.expirationDate) return 'verified';
    if (new Date(credential.expirationDate) < new Date()) return 'expired';
    return 'verified';
  }

  private getCredentialTitle(credential: VerifiableCredential): string {
    const subject = credential.credentialSubject;
    if (subject['name']) return subject['name'] as string;
    if (subject['firstName']) return `${subject['firstName']} ${subject['lastName'] || ''}`;
    return Array.isArray(credential.type) ? credential.type[0] : credential.type;
  }

  private getDefaultActivities(): ActivityItem[] {
    return [
      {
        id: '1',
        title: 'Passport Verified',
        subtitle: 'International Passport',
        timestamp: '2 days ago',
        icon: 'checkmark-circle',
        iconColor: '#34C759',
      },
      {
        id: '2',
        title: 'License Added',
        subtitle: 'Driver License',
        timestamp: '5 days ago',
        icon: 'add-circle',
        iconColor: '#007AFF',
      },
    ];
  }
}

export const credentialService = new CredentialService();