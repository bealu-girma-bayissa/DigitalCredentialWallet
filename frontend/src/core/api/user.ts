import { baseClient } from './baseClient';

export interface ChangePasswordRequest {
  old_password: string;
  new_password: string;
}

export interface ChangePasswordResponse {
  message: string;
}

export interface UpdateProfileRequest {
  full_name?: string;
  email?: string;
  phone?: string;
}

export interface UpdateProfileResponse {
  id: string;
  name: string;
  email: string;
  role: string;
}

/**
 * Change user password
 */
export const changePassword = async (data: ChangePasswordRequest): Promise<ChangePasswordResponse> => {
  const response = await baseClient.post<ChangePasswordResponse>('/identity/auth/change-password/', data);
  return response.data;
};

/**
 * Update user profile
 */
export const updateProfile = async (data: UpdateProfileRequest): Promise<UpdateProfileResponse> => {
  const response = await baseClient.patch<UpdateProfileResponse>('/identity/users/profile/', data);
  return response.data;
};

/**
 * Upload profile avatar
 */
export const uploadAvatar = async (file: File): Promise<UpdateProfileResponse> => {
  const formData = new FormData();
  formData.append('profile_photo', file);
  
  const response = await baseClient.put<UpdateProfileResponse>(
    '/identity/users/profile/',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );
  return response.data;
};
