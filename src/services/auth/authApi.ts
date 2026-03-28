import { ApiClient } from '../api/client';
import { getApiConfig } from '../api/config';
import type { User as ApiUser, LoginResponse } from '../api/types';
import type { ProfilePhotoInput } from './types';

class AuthApi {
    private apiClient: ApiClient;

    constructor() {
        const config = getApiConfig();
        this.apiClient = new ApiClient(config);
    }

    async register(
        fullName: string,
        email: string,
        password: string,
        phone?: string,
        profilePhoto?: ProfilePhotoInput
    ): Promise<LoginResponse> {
        if (profilePhoto) {
            const formData = new FormData();
            formData.append('email', email);
            formData.append('password', password);
            formData.append('full_name', fullName);
            formData.append('primary_role', 'HOLDER');
            if (phone) {
                formData.append('phone', phone);
            } else {
                formData.append('phone', "");
            }

            const photoValue =
                typeof profilePhoto === 'string'
                    ? profilePhoto
                    : (profilePhoto.file ??
                        ({
                            uri: profilePhoto.uri,
                            name: profilePhoto.name,
                            type: profilePhoto.type,
                        } as unknown as Blob));

            formData.append('profile_photo', photoValue);
            return await this.apiClient.postFormData('/auth/register/', formData);
        } else {
            const body: any = {
                email,
                password,
                full_name: fullName,
                primary_role: 'HOLDER',
            };
            body.phone = phone || "";
            return await this.apiClient.post('/auth/register/', body);
        }
    }

    async login(email: string, password: string): Promise<LoginResponse> {
        return await this.apiClient.post('/auth/login/', {
            email,
            password,
        });
    }

    async logout(token: string): Promise<void> {
        await this.apiClient.post('/auth/logout/', undefined, token);
    }

    async refreshToken(refreshToken: string): Promise<{ access: string; refresh: string }> {
        return await this.apiClient.post<{ access: string; refresh: string }>(
            '/token/refresh/',
            { refresh: refreshToken }
        );
    }

    async updateProfile(userId: string, data: { full_name?: string; phone?: string }, token: string): Promise<{ user: ApiUser }> {
        return await this.apiClient.put<{ user: ApiUser }>(
            `/identity/users/${userId}/`,
            data,
            token
        );
    }

    async updateProfilePhoto(userId: string, photoFile: string, token: string): Promise<{ user: ApiUser }> {
        const formData = new FormData();
        formData.append('profile_photo', photoFile);

        return await this.apiClient.postFormData<{ user: ApiUser }>(
            `/identity/users/${userId}/profile-photo/`,
            formData,
            token
        );
    }

    async changePassword(oldPassword: string, newPassword: string, token: string): Promise<void> {
        await this.apiClient.post(
            '/auth/change-password/',
            {
                old_password: oldPassword,
                new_password: newPassword,
            },
            token
        );
    }

    async forgotPassword(email: string): Promise<void> {
        await this.apiClient.post('/auth/forgot-password/', {
            email,
        });
    }

    async resetPassword(email: string, resetCode: string, newPassword: string): Promise<void> {
        await this.apiClient.post('/auth/reset-password/', {
            email,
            reset_code: resetCode,
            new_password: newPassword,
        });
    }
}

export const authApi = new AuthApi();
