import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';

export const isBiometricAvailable = async (): Promise<boolean> => {
    if (Platform.OS === 'web') return false;
    try {
        return await LocalAuthentication.hasHardwareAsync();
    } catch (error) {
        console.error('Biometric availability check failed:', error);
        return false;
    }
};

export const getAvailableBiometrics = async (): Promise<LocalAuthentication.AuthenticationType[]> => {
    if (Platform.OS === 'web') return [];
    try {
        return await LocalAuthentication.supportedAuthenticationTypesAsync();
    } catch (error) {
        console.error('Failed to get biometric types:', error);
        return [];
    }
};

export const getBiometricTypeName = async (): Promise<string> => {
    try {
        const biometrics = await getAvailableBiometrics();
        if (biometrics.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) return 'Fingerprint';
        if (biometrics.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) return 'Face ID';
        if (biometrics.includes(LocalAuthentication.AuthenticationType.IRIS)) return 'Iris';
        return 'Biometric';
    } catch (error) {
        console.error('Failed to get biometric type name:', error);
        return 'Biometric';
    }
};
