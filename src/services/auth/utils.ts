import type { User as ApiUser } from '../api/types';
import type { User } from './types';

export const normalizeEmail = (email: string): string => {
    return email.trim().toLowerCase();
};

/**
 * Convert API user to local user format
 */
export const convertApiUser = (apiUser: ApiUser, primaryRole?: string): User => {
    return {
        id: apiUser.id,
        fullName: apiUser.full_name,
        email: apiUser.email,
        phone: apiUser.phone,
        roles: apiUser.roles,
        primaryRole,
        walletDid: (apiUser as any).wallet_did,
        profilePicture: apiUser.profile_photo || undefined,
    };
};
