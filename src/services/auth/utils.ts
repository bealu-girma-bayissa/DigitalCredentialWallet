import type { HolderIdentity, User } from './types';

/**
 * Normalise an email string: trim whitespace and lowercase.
 */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Map the raw backend register-holder / profile response onto our local User.
 *
 * Why this mapper exists: we keep the backend shape isolated from the rest of
 * the app, so a backend field rename only requires a change here.
 */
export function mapApiResponseToUser(raw: {
  user: {
    id: string;
    email: string;
    national_id_verified?: boolean;
    identity?: {
      full_name?: string;
      dob?: string;
      gender?: string;
      address?: string;
    };
    profile_photo?: string | null;
  };
}): User {
  const apiUser = raw.user;
  const identity: HolderIdentity = {
    full_name: apiUser.identity?.full_name ?? '',
    dob: apiUser.identity?.dob ?? '',
    gender: apiUser.identity?.gender ?? '',
    address: apiUser.identity?.address ?? '',
  };

  return {
    id: apiUser.id,
    email: apiUser.email,
    national_id_verified: apiUser.national_id_verified ?? false,
    identity,
    profilePicture: apiUser.profile_photo ?? undefined,
  };
}
