export interface Activity {
    id: string;
    type: 'share' | 'verify' | 'request' | 'login' | 'logout' | 'credential_added' | 'credential_viewed';
    title: string;
    description: string;
    timestamp: number;
    credentialId?: string;
    credentialType?: string;
}
