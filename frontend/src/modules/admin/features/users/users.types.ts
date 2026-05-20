export interface User {
  id: string;
  username: string;
  email: string;
  national_id: string;
  phone_number: string;
  role: string;
  is_active: boolean;
  national_id_verified: boolean;
  user_status?: string;
  created_at: string;
  updated_at?: string;
  last_sync_at?: string | null;
  identity?: {
    full_name: string;
    dob?: string;
    gender?: string;
    address?: string;
    fayda_sub?: string;
  };
  wallet?: {
    id: string;
    name: string;
    device_id: string;
    created_at: string;
  };
  did?: string;
}

export interface UserRole {
  id: string;
  name: string;
  description?: string;
}
