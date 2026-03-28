import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';
import { storageService } from '../storageService';
import {
    getAvailableBiometrics,
    getBiometricTypeName,
    isBiometricAvailable
} from './biometricUtils';
import { BIOMETRIC_KEYS } from './constants';

class BiometricService {
    /**
     * Check if device supports biometric authentication
     */
    async isBiometricAvailable(): Promise<boolean> {
        return await isBiometricAvailable();
    }

    /**
     * Get available biometric types
     */
    async getAvailableBiometrics(): Promise<LocalAuthentication.AuthenticationType[]> {
        return await getAvailableBiometrics();
    }

    /**
     * Get biometric type name for display
     */
    async getBiometricTypeName(): Promise<string> {
        return await getBiometricTypeName();
    }

    /**
     * Authenticate using biometric
     */
    async authenticate(): Promise<boolean> {
        if (Platform.OS === 'web') return false;
        try {
            const available = await isBiometricAvailable();
            if (!available) return false;

            const result = await LocalAuthentication.authenticateAsync({
                disableDeviceFallback: false,
            });
            return result.success;
        } catch (error) {
            console.error('Biometric authentication failed:', error);
            return false;
        }
    }

    /**
     * Enable biometric login for an email
     */
    async enableBiometric(email: string, password: string): Promise<boolean> {
        if (Platform.OS === 'web') return false;
        try {
            const available = await isBiometricAvailable();
            if (!available) throw new Error('Biometric not available');

            const authenticated = await this.authenticate();
            if (!authenticated) throw new Error('Biometric authentication failed');

            await storageService.storeData(BIOMETRIC_KEYS.EMAIL, email);
            const passwordKey = BIOMETRIC_KEYS.PASSWORD_PREFIX + email.toLowerCase();
            await storageService.storeData(passwordKey, password);
            await storageService.storeData(BIOMETRIC_KEYS.ENABLED, true);

            return true;
        } catch (error) {
            console.error('Failed to enable biometric:', error);
            return false;
        }
    }

    /**
     * Disable biometric login
     */
    async disableBiometric(): Promise<void> {
        try {
            await storageService.deleteData(BIOMETRIC_KEYS.ENABLED);
            await storageService.deleteData(BIOMETRIC_KEYS.EMAIL);
        } catch (error) {
            console.error('Failed to disable biometric:', error);
        }
    }

    /**
     * Check if biometric is enabled
     */
    async isBiometricEnabled(): Promise<boolean> {
        try {
            return (await storageService.retrieveData<boolean>(BIOMETRIC_KEYS.ENABLED)) === true;
        } catch (error) {
            return false;
        }
    }

    /**
     * Get stored email for biometric login
     */
    async getBiometricEmail(): Promise<string | null> {
        try {
            return (await storageService.retrieveData<string>(BIOMETRIC_KEYS.EMAIL)) || null;
        } catch (error) {
            return null;
        }
    }

    /**
     * Perform biometric login
     */
    async biometricLogin(): Promise<{ email: string; password: string } | null> {
        try {
            if (!(await this.isBiometricEnabled())) return null;
            if (!(await this.authenticate())) return null;

            const email = await this.getBiometricEmail();
            if (!email) return null;

            const passwordKey = BIOMETRIC_KEYS.PASSWORD_PREFIX + email.toLowerCase();
            const password = await storageService.retrieveData<string>(passwordKey);

            return password ? { email, password } : null;
        } catch (error) {
            console.error('Biometric login failed:', error);
            return null;
        }
    }
}

export const biometricService = new BiometricService();
export * from './biometricUtils';
export * from './constants';

