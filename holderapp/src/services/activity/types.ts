export interface Activity {
    id: string;
    type: 'share' | 'verify' | 'request' | 'login' | 'logout' | 'credential_added' | 'credential_viewed' | 'otp_request' | 'registration' | 'local_auth_setup' | 'local_auth' | 'pin_reset_otp_request' | 'pin_reset' | 'account_deletion';
    title: string;
    description: string;
    timestamp: number;
    credentialId?: string;
    credentialType?: string;
}
