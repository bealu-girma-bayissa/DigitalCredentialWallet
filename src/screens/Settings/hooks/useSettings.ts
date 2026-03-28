import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { useAuth } from '../../../contexts/AuthContext';
import { biometricService } from '../../../services/biometrics';
import { holderService } from '../../../services/holder';

export function useSettings() {
    const { logout, authState } = useAuth();
    const router = useRouter();
    const [notifications, setNotifications] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [biometricAvailable, setBiometricAvailable] = useState(false);
    const [biometricEnabled, setBiometricEnabled] = useState(false);
    const [biometricType, setBiometricType] = useState('Biometric');
    const [isTogglingBiometric, setIsTogglingBiometric] = useState(false);

    // Password/PIN Modals
    const [showChangePinModal, setShowChangePinModal] = useState(false);
    const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
    const [showVerifyPinModal, setShowVerifyPinModal] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        checkBiometricStatus();
    }, []);

    const checkBiometricStatus = async () => {
        if (Platform.OS === 'web') return;
        try {
            const available = await biometricService.isBiometricAvailable();
            setBiometricAvailable(available);
            if (available) {
                setBiometricType(await biometricService.getBiometricTypeName());
                setBiometricEnabled(await biometricService.isBiometricEnabled());
            }
        } catch { /* silent */ }
    };

    const handleBiometricToggle = async (value: boolean) => {
        if (value) {
            setShowVerifyPinModal(true);
            return;
        }

        setIsTogglingBiometric(true);
        try {
            await biometricService.disableBiometric();
            setBiometricEnabled(false);
            alert(`${biometricType} login disabled`);
        } catch (error) {
            alert(`Error updating biometric settings`);
        } finally {
            setIsTogglingBiometric(false);
        }
    };

    const handleVerifyPinSubmit = async (pin: string) => {
        setIsLoading(true);
        try {
            const isValid = await holderService.verifyPin(pin);
            if (!isValid) {
                alert('Incorrect PIN');
                return;
            }

            const fin = authState.profile?.fin;
            if (!fin) throw new Error('User profile not found');

            const success = await biometricService.enableBiometric(fin, pin);
            if (success) {
                setBiometricEnabled(true);
                setShowVerifyPinModal(false);
                alert(`${biometricType} unlock enabled`);
            } else {
                alert('Failed to enable biometric unlock');
            }
        } catch (error) {
            alert(error instanceof Error ? error.message : 'Error enabling biometric');
        } finally {
            setIsLoading(false);
        }
    };

    const handleLogout = async () => {
        const confirmed = Platform.OS === 'web' ? window.confirm('Are you sure?') : true;
        if (!confirmed) return;

        setIsLoggingOut(true);
        try {
            await logout();
        } catch (error) {
            alert('Failed to logout');
            setIsLoggingOut(false);
        }
    };

    return {
        authState,
        notifications, setNotifications,
        isLoggingOut,
        biometricAvailable,
        biometricEnabled,
        biometricType,
        isTogglingBiometric,
        showChangePinModal, setShowChangePinModal,
        showChangePasswordModal, setShowChangePasswordModal,
        showVerifyPinModal, setShowVerifyPinModal,
        isLoading, setIsLoading,
        handleBiometricToggle,
        handleVerifyPinSubmit,
        handleLogout,
        checkBiometricStatus
    };
}
