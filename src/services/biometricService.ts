import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';
import { storageService } from './storageService';

class BiometricService {
  private readonly BIOMETRIC_KEY = 'biometric_enabled';
  private readonly BIOMETRIC_EMAIL_KEY = 'biometric_email';

  /**
   * Check if device supports biometric authentication
   */
  async isBiometricAvailable(): Promise<boolean> {
    if (Platform.OS === 'web') {
      return false;
    }
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      return compatible;
    } catch (error) {
      console.error('Biometric availability check failed:', error);
      return false;
    }
  }

  /**
   * Get available biometric types (fingerprint, face, iris)
   */
  async getAvailableBiometrics(): Promise<LocalAuthentication.AuthenticationType[]> {
    if (Platform.OS === 'web') {
      return [];
    }
    try {
      const biometrics = await LocalAuthentication.supportedAuthenticationTypesAsync();
      return biometrics;
    } catch (error) {
      console.error('Failed to get biometric types:', error);
      return [];
    }
  }

  /**
   * Get biometric type name for display
   */
  async getBiometricTypeName(): Promise<string> {
    try {
      const biometrics = await this.getAvailableBiometrics();
      console.log('Available biometrics:', biometrics);
      
      // Check in order of preference
      if (biometrics.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        return 'Fingerprint';
      }
      if (biometrics.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
        return 'Face ID';
      }
      if (biometrics.includes(LocalAuthentication.AuthenticationType.IRIS)) {
        return 'Iris';
      }
      
      return 'Biometric';
    } catch (error) {
      console.error('Failed to get biometric type name:', error);
      return 'Biometric';
    }
  }

  /**
   * Authenticate using biometric
   */
  async authenticate(): Promise<boolean> {
    if (Platform.OS === 'web') {
      return false;
    }
    try {
      const available = await this.isBiometricAvailable();
      if (!available) {
        console.log('Biometric not available on this device');
        return false;
      }

      console.log('Starting biometric authentication...');
      const result = await LocalAuthentication.authenticateAsync({
        disableDeviceFallback: false,
      });

      console.log('Biometric authentication result:', result);
      return result.success;
    } catch (error) {
      console.error('Biometric authentication failed:', error);
      // Return false instead of throwing to allow fallback to password
      return false;
    }
  }

  /**
   * Enable biometric login for an email
   */
  async enableBiometric(email: string, password: string): Promise<boolean> {
    if (Platform.OS === 'web') {
      return false;
    }
    try {
      const available = await this.isBiometricAvailable();
      if (!available) {
        throw new Error('Biometric not available on this device');
      }

      // Authenticate first to confirm user identity
      const authenticated = await this.authenticate();
      if (!authenticated) {
        throw new Error('Biometric authentication failed');
      }

      // Store email and password for biometric login
      await storageService.storeData(this.BIOMETRIC_EMAIL_KEY, email);
      // Store password securely for biometric login
      const passwordKey = 'biometric_password_' + email.toLowerCase();
      await storageService.storeData(passwordKey, password);
      await storageService.storeData(this.BIOMETRIC_KEY, true);

      console.log('Biometric enabled for:', email);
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
      await storageService.deleteData(this.BIOMETRIC_KEY);
      await storageService.deleteData(this.BIOMETRIC_EMAIL_KEY);
      console.log('Biometric disabled');
    } catch (error) {
      console.error('Failed to disable biometric:', error);
    }
  }

  /**
   * Check if biometric is enabled
   */
  async isBiometricEnabled(): Promise<boolean> {
    try {
      const enabled = await storageService.retrieveData<boolean>(this.BIOMETRIC_KEY);
      return enabled === true;
    } catch (error) {
      console.error('Failed to check biometric status:', error);
      return false;
    }
  }

  /**
   * Get stored email for biometric login
   */
  async getBiometricEmail(): Promise<string | null> {
    try {
      const email = await storageService.retrieveData<string>(this.BIOMETRIC_EMAIL_KEY);
      return email || null;
    } catch (error) {
      console.error('Failed to get biometric email:', error);
      return null;
    }
  }

  /**
   * Perform biometric login
   */
  async biometricLogin(): Promise<{ email: string; password: string } | null> {
    try {
      const enabled = await this.isBiometricEnabled();
      if (!enabled) {
        console.log('Biometric login not enabled');
        return null;
      }

      const authenticated = await this.authenticate();
      if (!authenticated) {
        console.log('Biometric authentication failed');
        return null;
      }

      const email = await this.getBiometricEmail();
      if (!email) {
        console.log('No email found for biometric login');
        return null;
      }

      // Retrieve the stored password
      const passwordKey = 'biometric_password_' + email.toLowerCase();
      const password = await storageService.retrieveData<string>(passwordKey);
      
      if (!password) {
        console.log('No password found for biometric login');
        return null;
      }

      return { email, password };
    } catch (error) {
      console.error('Biometric login failed:', error);
      return null;
    }
  }
}

export const biometricService = new BiometricService();
