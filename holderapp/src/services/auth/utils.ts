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
export function mapApiResponseToUser(raw: any): User {
  if (!raw) throw new Error('Cannot map empty API response');
  // Handle both nested { user: { ... } } and flat { id, ... } responses
  const apiUser = raw.user ? raw.user : raw;
  
  // Defensive extraction: check both nested identity object and root level for fields.
  // This handles varying backend response shapes across login/register/profile calls.
  const identityObj = apiUser.identity || {};
  
  const identity: HolderIdentity = {
    fayda_sub: identityObj.fayda_sub ?? apiUser.fayda_sub ?? '',
    full_name: identityObj.full_name ?? apiUser.full_name ?? apiUser.fullname ?? apiUser.fullName ?? '',
    dob: identityObj.dob ?? apiUser.dob ?? '',
    gender: identityObj.gender ?? apiUser.gender ?? '',
    address: identityObj.address ?? apiUser.address ?? '',
    photo: identityObj.photo ?? apiUser.photo ?? apiUser.profile_picture ?? apiUser.profilePicture,
    ekyc_timestamp: identityObj.ekyc_timestamp ?? apiUser.ekyc_timestamp ?? undefined,
  };

  return {
    id: apiUser.id,
    email: apiUser.email,
    username: apiUser.username || apiUser.name,
    role: apiUser.role,
    fin: apiUser.fin || identityObj.fayda_sub || apiUser.identity?.fin,
    did: apiUser.did,
    is_active: apiUser.is_active,
    national_id_verified: apiUser.national_id_verified ?? false,
    identity,
    profilePicture: identity.photo,
    created_at: apiUser.created_at,
  };
}
