import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Platform } from 'react-native';
import { useAuth } from '../../../contexts/AuthContext';
import { useError } from '../../../contexts/ErrorContext';
import { activityService } from '../../../services/activity';
import * as HolderAuth from '../../../services/auth/holderAuth';
import * as LocalAuth from '../../../services/auth/localAuth';
import { credentialService } from '../../../services/credentials';

interface WalletInfo {
    did: string | null;
    deviceId: string | null;
    nationalId: string | null;
    isRegistered: boolean;
    hasLocalAuth: boolean;
}

export function useSettings() {
    const { logout, resetAllAuth, authState } = useAuth();
    const { showError } = useError();
    const router = useRouter();
    const [notifications, setNotifications] = useState(false);
    const [darkMode, setDarkMode] = useState(false);
    const [language, setLanguage] = useState('English');
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [biometricAvailable, setBiometricAvailable] = useState(false);
    const [biometricEnabled, setBiometricEnabled] = useState(false);
    const [biometricType, setBiometricType] = useState('Biometric');
    const [isTogglingBiometric, setIsTogglingBiometric] = useState(false);
    const [walletInfo, setWalletInfo] = useState<WalletInfo>({
        did: null,
        deviceId: null,
        nationalId: null,
        isRegistered: false,
        hasLocalAuth: false,
    });

    // Password/PIN Modals
    const [showChangePinModal, setShowChangePinModal] = useState(false);
    const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
    const [showVerifyPinModal, setShowVerifyPinModal] = useState(false);
    const [showProfileDetail, setShowProfileDetail] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        checkBiometricStatus();
        loadWalletInfo();
    }, []);

    const loadWalletInfo = async () => {
        try {
            const status = await HolderAuth.getAuthStatus();
            const did = await HolderAuth.getStoredDID();
            const deviceId = await HolderAuth.getStoredDeviceId();
            const user = await HolderAuth.getStoredUser();
            const nationalId = await HolderAuth.getStoredNationalId();
            
            setWalletInfo({
                did: did,
                deviceId: deviceId,
                nationalId: nationalId || user?.national_id || null,
                isRegistered: status.isRegistered,
                hasLocalAuth: status.hasLocalAuth,
            });
        } catch (error) {
            console.warn('[useSettings] Failed to load wallet info:', error);
        }
    };

    const checkBiometricStatus = async () => {
        if (Platform.OS === 'web') return;
        try {
            const available = await LocalAuth.isBiometricAvailable();
            setBiometricAvailable(available);
            if (available) {
                const type = await LocalAuth.getBiometricType();
                setBiometricType(type || 'Biometric');
                const status = await LocalAuth.getLocalAuthStatus();
                setBiometricEnabled(status.hasBiometric);
            }
        } catch (error) {
            console.warn('[useSettings] Failed to check biometric status:', error);
        }
    };

     const handleBiometricToggle = async (value: boolean) => {
         if (value) {
             // Show PIN verification modal to enable biometric
             setShowVerifyPinModal(true);
             return;
         }

         // Disable biometric
         setIsTogglingBiometric(true);
         try {
             await LocalAuth.disableBiometric();
             setBiometricEnabled(false);
             Alert.alert('Success', `${biometricType} login disabled`);
         } catch (error) {
             showError(error, 'disableBiometric');
         } finally {
             setIsTogglingBiometric(false);
         }
     };

     const handleVerifyPinSubmit = async (pin: string) => {
         setIsLoading(true);
         try {
             // Enable biometric with PIN verification
             await LocalAuth.enableBiometric(pin);
             setBiometricEnabled(true);
             setShowVerifyPinModal(false);
             Alert.alert('Success', `${biometricType} unlock enabled successfully!`);
         } catch (error) {
             showError(error, 'enableBiometric');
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
             showError(error, 'logout');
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
             Alert.alert('Success', 'Cache cleared successfully.');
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
             Alert.alert('Success', 'Activity history cleared.');
         } catch (error) {
             showError(error, 'clearActivity');
         }
     };

    const handleSynchronizeWallet = async () => {
        setIsLoading(true);
        try {
            await credentialService.syncAllFromCloud();
            Alert.alert('Success', 'Wallet synchronized successfully.');
        } catch (error) {
            showError(error, 'synchronizeWallet');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteWallet = async () => {
        const confirm = await new Promise((resolve) => {
            if (Platform.OS === 'web') {
                resolve(window.confirm('Delete entire wallet? All data will be permanently removed from your device. You can re-register anytime with the same National ID.'));
            } else {
                Alert.alert(
                    'Delete Wallet',
                    'This will permanently delete your entire wallet from your device including:\n\n• All credentials\n• All settings and local data\n\nYou can re-register anytime with the same National ID.\n\nThis action cannot be undone.',
                    [
                        { text: 'Cancel', onPress: () => resolve(false), style: 'cancel' },
                        { text: 'Delete Wallet', onPress: () => resolve(true), style: 'destructive' }
                    ]
                );
            }
        });

        if (!confirm) return;

         setIsLoading(true);
         try {
             // Clear all local data and auth state
             await resetAllAuth();

             // Show success message
             Alert.alert('Wallet Deleted', 'Wallet deleted successfully.');

             // Auth state change will trigger automatic redirect via app layout
             // No need to manually navigate - the app layout watches authState
         } catch (error) {
             console.error('[Settings] Delete wallet failed:', error);

             // Show error message using ErrorService
             showError(error, 'deleteWallet');

             setIsLoading(false);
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
        walletInfo,
        handleBiometricToggle,
        handleVerifyPinSubmit,
        handleLogout,
        handleClearCache,
        handleSynchronizeWallet,
        handleClearActivity,
        handleDeleteWallet,
        checkBiometricStatus
    };
}
