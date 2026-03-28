import { ApiError } from '../api/client';
import { storageService } from '../storageService';
import { authApi } from './authApi';
import { AUTH_KEYS } from './constants';
import type { AuthState, ProfilePhotoInput, User } from './types';
import { convertApiUser, normalizeEmail } from './utils';

class AuthService {
    async getAuthState(): Promise<AuthState> {
        try {
            const token = await storageService.retrieveData<string>(AUTH_KEYS.TOKEN);
            const user = await storageService.retrieveData<User>(AUTH_KEYS.STATE);

            return {
                isAuthenticated: !!token && !!user,
                user: user || null,
                token: token || null,
            };
        } catch (error) {
            console.error('getAuthState error:', error);
            return { isAuthenticated: false, user: null, token: null };
        }
    }

    async register(
        fullName: string,
        email: string,
        password: string,
        phone?: string,
        profilePhoto?: ProfilePhotoInput
    ): Promise<User> {
        try {
            const normEmail = normalizeEmail(email);
            if (!fullName?.trim() || !normEmail || !password) {
                throw new Error('Full name, email, and password are required.');
            }
            if (!normEmail.includes('@')) throw new Error('Valid email required.');
            if (password.length < 8) throw new Error('Password min 8 characters.');

            const response = await authApi.register(fullName, normEmail, password, phone, profilePhoto);

            // Ensure HOLDER role
            const userRoles = response.roles || response.user?.roles || [];
            if (!userRoles.some(r => r.toUpperCase() === 'HOLDER')) {
                if (!response.roles) response.roles = [];
                response.roles.push('HOLDER');
                if (!response.primary_role) response.primary_role = 'HOLDER';
            }

            const user = convertApiUser(response.user, response.primary_role);
            await this.saveSession(user, response.tokens.access, response.tokens.refresh, response.roles, response.primary_role);
            return user;
        } catch (error) {
            this.handleApiError(error, 'Registration');
            throw error;
        }
    }

    async login(email: string, password: string): Promise<User> {
        try {
            const normEmail = normalizeEmail(email);
            if (!normEmail || !password) throw new Error('Email and password required.');

            const response = await authApi.login(normEmail, password);

            // Ensure HOLDER role
            const userRoles = response.roles || response.user?.roles || [];
            if (!userRoles.some(r => r.toUpperCase() === 'HOLDER')) {
                if (!response.roles) response.roles = [];
                response.roles.push('HOLDER');
                if (!response.primary_role) response.primary_role = 'HOLDER';
            }

            const user = convertApiUser(response.user, response.primary_role);
            await this.saveSession(user, response.tokens.access, response.tokens.refresh, response.roles, response.primary_role);
            return user;
        } catch (error) {
            this.handleApiError(error, 'Login');
            throw error;
        }
    }

    private async saveSession(user: User, access: string, refresh: string, roles: string[], primaryRole?: string) {
        await storageService.storeData(AUTH_KEYS.STATE, user);
        await storageService.storeData(AUTH_KEYS.TOKEN, access);
        await storageService.storeData(AUTH_KEYS.REFRESH_TOKEN, refresh);
        await storageService.storeData(AUTH_KEYS.ROLES, roles);
        await storageService.storeData(AUTH_KEYS.PRIMARY_ROLE, primaryRole);
    }

    async logout(): Promise<void> {
        try {
            const token = await this.getToken();
            if (token) await authApi.logout(token).catch(e => console.warn('Logout call failed', e));

            await storageService.deleteData(AUTH_KEYS.STATE);
            await storageService.deleteData(AUTH_KEYS.TOKEN);
            await storageService.deleteData(AUTH_KEYS.REFRESH_TOKEN);
            await storageService.deleteData(AUTH_KEYS.ROLES);
            await storageService.deleteData(AUTH_KEYS.PRIMARY_ROLE);
        } catch (error) {
            console.error('Logout error:', error);
        }
    }

    async getToken(): Promise<string | null> {
        return storageService.retrieveData<string>(AUTH_KEYS.TOKEN);
    }

    async refreshToken(): Promise<string> {
        try {
            const refresh = await storageService.retrieveData<string>(AUTH_KEYS.REFRESH_TOKEN);
            if (!refresh) throw new Error('No refresh token.');

            const response = await authApi.refreshToken(refresh);
            await storageService.storeData(AUTH_KEYS.TOKEN, response.access);
            if (response.refresh) await storageService.storeData(AUTH_KEYS.REFRESH_TOKEN, response.refresh);
            return response.access;
        } catch (error) {
            if (error instanceof ApiError && error.status === 401) await this.logout();
            throw error;
        }
    }

    async updateProfile(userId: string, data: { full_name?: string; phone?: string }): Promise<User> {
        const token = await this.getToken();
        if (!token) throw new Error('Not authenticated.');
        const response = await authApi.updateProfile(userId, data, token);
        const user = convertApiUser(response.user);
        await storageService.storeData(AUTH_KEYS.STATE, user);
        return user;
    }

    async updateProfilePhoto(userId: string, photoFile: string): Promise<User> {
        const token = await this.getToken();
        if (!token) throw new Error('Not authenticated.');
        const response = await authApi.updateProfilePhoto(userId, photoFile, token);
        const user = convertApiUser(response.user);
        await storageService.storeData(AUTH_KEYS.STATE, user);
        return user;
    }

    async changePassword(old: string, newP: string): Promise<void> {
        const token = await this.getToken();
        if (!token) throw new Error('Not authenticated.');
        await authApi.changePassword(old, newP, token);
    }

    async forgotPassword(email: string): Promise<void> {
        await authApi.forgotPassword(normalizeEmail(email));
    }

    async resetPassword(email: string, code: string, pass: string): Promise<void> {
        await authApi.resetPassword(normalizeEmail(email), code, pass);
    }

    private handleApiError(error: any, context: string) {
        if (error instanceof ApiError && error.body) {
            const data = error.body as any;
            const target = data.errors || data;
            if (typeof target === 'object' && !Array.isArray(target)) {
                const msg = Object.entries(target)
                    .map(([f, e]) => `${f}: ${Array.isArray(e) ? e.join(', ') : e}`)
                    .join('; ');
                throw new Error(`${context} failed: ${msg}`);
            }
            if (data.detail) throw new Error(data.detail);
        }
    }

    // Deprecated
    async signup(fn: string, em: string, pw: string, ph?: string, pp?: ProfilePhotoInput): Promise<User> {
        return this.register(fn, em, pw, ph, pp);
    }
}

export const authService = new AuthService();
export * from './constants';
export * from './types';

