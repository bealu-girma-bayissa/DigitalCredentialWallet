export interface User {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  roles?: string[];
  primaryRole?: string;
  walletDid?: string;
  dob?: string;
  profilePicture?: string; // Local URI or data URL for display
}

export type ProfilePhotoUpload = {
  uri: string;
  name: string;
  type: string;
  file?: File;
};

export type ProfilePhotoInput = ProfilePhotoUpload | string;

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
}
