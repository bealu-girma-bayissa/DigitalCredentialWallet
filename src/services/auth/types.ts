// ============================================================================
// Auth Service Types — matches backend /api/auth/register-holder/ response
// ============================================================================

/**
 * National-ID-verified identity fields returned from the backend after
 * register-holder. Stored offline so the wallet works without internet.
 */
export interface HolderIdentity {
  full_name: string;
  dob: string;       // ISO date e.g. "1990-01-01"
  gender: string;    // e.g. "M" | "F"
  address: string;
}

/**
 * Local representation of the authenticated holder user.
 * Derived from the backend User + identity objects and cached offline.
 */
export interface User {
  id: string;
  email: string;
  national_id_verified: boolean;
  identity: HolderIdentity;
  // Profile photo URL (optional, not critical for offline mode)
  profilePicture?: string;
}

/** Profile photo input accepted by the upload helpers */
export type ProfilePhotoUpload = {
  uri: string;
  name: string;
  type: string;
  file?: File;
};

export type ProfilePhotoInput = ProfilePhotoUpload | string;

/**
 * Offline-first authentication state.
 * isAuthenticated = we have tokens + user data stored locally.
 */
export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  accessToken: string | null;
}
