// ============================================================================
// Auth Service Types — matches backend /api/auth/register-holder/ response
// ============================================================================

/**
 * National-ID-verified identity fields returned from the backend after
 * register-holder. Stored offline so the wallet works without internet.
 */
export interface HolderIdentity {
  fayda_sub: string;
  full_name: string;
  dob: string;            // ISO date e.g. "1990-01-01"
  gender?: string;        // e.g. "Male" | "Female"
  address: string;
  photo?: string;         // Base64 or URL
  ekyc_timestamp?: string;
}

/**
 * Local representation of the authenticated holder user.
 * Derived from the backend User + identity objects and cached offline.
 */
export interface User {
  id: string;
  email: string;
  username?: string;
  role?: string;
  fin?: string;
  did?: string;
  national_id_verified: boolean;
  is_active?: boolean;
  identity: HolderIdentity;
  profilePicture?: string;
  created_at?: string;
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
