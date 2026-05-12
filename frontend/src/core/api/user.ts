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

export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  message: string;
}

export interface ResetPasswordRequest {
  email: string;
  code: string;
  new_password: string;
}

export interface ResetPasswordResponse {
  message: string;
}

/**
 * Request password reset code
 */
export const forgotPassword = async (data: ForgotPasswordRequest): Promise<ForgotPasswordResponse> => {
  const response = await baseClient.post<ForgotPasswordResponse>('/auth/forgot-password/', data);
  return response.data;
};

/**
 * Reset password with code
 */
export const resetPassword = async (data: ResetPasswordRequest): Promise<ResetPasswordResponse> => {
  const response = await baseClient.post<ResetPasswordResponse>('/auth/reset-password/', data);
  return response.data;
};

/**
 * Change user password
 */
export const changePassword = async (data: ChangePasswordRequest): Promise<ChangePasswordResponse> => {
  const response = await baseClient.post<ChangePasswordResponse>('/auth/change-password/', data);
  return response.data;
};

/**
 * Update user profile
 */
export const updateProfile = async (data: UpdateProfileRequest): Promise<UpdateProfileResponse> => {
  const response = await baseClient.patch<UpdateProfileResponse>('/users/profile/', data);
  return response.data;
};

/**
 * Upload profile avatar
 */
export const uploadAvatar = async (file: File): Promise<UpdateProfileResponse> => {
  const formData = new FormData();
  formData.append('profile_photo', file);
  
  const response = await baseClient.put<UpdateProfileResponse>(
    '/users/profile/',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );
  return response.data;
};
