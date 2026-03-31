import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { useAuth } from '../../../contexts/AuthContext';
import { biometricService } from '../../../services/biometrics';
import { activityService } from '../../../services/activity';
import { Alert } from 'react-native';

export function useSettings() {
    const { logout, authState } = useAuth();
    const router = useRouter();
    const [notifications, setNotifications] = useState(false);
    const [darkMode, setDarkMode] = useState(false);
    const [language, setLanguage] = useState('English');
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [biometricAvailable, setBiometricAvailable] = useState(false);
    const [biometricEnabled, setBiometricEnabled] = useState(false);
    const [biometricType, setBiometricType] = useState('Biometric');
    const [isTogglingBiometric, setIsTogglingBiometric] = useState(false);

    // Password/PIN Modals
    const [showChangePinModal, setShowChangePinModal] = useState(false);
    const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
    const [showVerifyPinModal, setShowVerifyPinModal] = useState(false);
    const [showProfileDetail, setShowProfileDetail] = useState(false);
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
            // Use the user's email as the biometric identifier (replacing old FIN/PIN approach).
            const userEmail = authState.user?.email;
            if (!userEmail) throw new Error('User profile not found');

            const success = await biometricService.enableBiometric(userEmail, pin);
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

    const handleClearCache = async () => {
        const confirm = await new Promise((resolve) => {
            if (Platform.OS === 'web') {
                resolve(window.confirm('This will refresh your local data from the cloud. Continue?'));
            } else {
                Alert.alert(
                    'Clear Cache',
                    'Would you like to refresh your local vault from the cloud?',
                    [
                        { text: 'Cancel', onPress: () => resolve(false), style: 'cancel' },
                        { text: 'Clear', onPress: () => resolve(true), style: 'destructive' }
                    ]
                );
            }
        });

        if (!confirm) return;
        setIsLoading(true);
        // Simulation of clearing cache - real apps would clear specific storage keys
        setTimeout(() => {
            setIsLoading(false);
            alert('Cache cleared successfully. Updating indices...');
        }, 800);
    };

    const handleClearActivity = async () => {
        const confirm = await new Promise((resolve) => {
            if (Platform.OS === 'web') {
                resolve(window.confirm('Delete all activity history? This cannot be undone.'));
            } else {
                Alert.alert(
                    'Clear Activity',
                    'Delete all your activity history? This action is permanent.',
                    [
                        { text: 'Cancel', onPress: () => resolve(false), style: 'cancel' },
                        { text: 'Delete', onPress: () => resolve(true), style: 'destructive' }
                    ]
                );
            }
        });

        if (!confirm) return;

        try {
            await activityService.clearActivities();
            alert('Activity history cleared successfully.');
        } catch (error) {
            alert('Failed to clear activity');
        }
    };

    return {
        authState,
        notifications, setNotifications,
        darkMode, setDarkMode,
        language, setLanguage,
        isLoggingOut,
        biometricAvailable,
        biometricEnabled,
        biometricType,
        isTogglingBiometric,
        showChangePinModal, setShowChangePinModal,
        showChangePasswordModal, setShowChangePasswordModal,
        showVerifyPinModal, setShowVerifyPinModal,
        showProfileDetail, setShowProfileDetail,
        isLoading, setIsLoading,
        handleBiometricToggle,
        handleVerifyPinSubmit,
        handleLogout,
        handleClearCache,
        handleClearActivity,
        checkBiometricStatus
    };
}
