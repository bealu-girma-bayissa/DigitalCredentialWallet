import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Image, Platform, ScrollView, Share, Text, TouchableOpacity, View } from 'react-native';

import { useAppTheme } from '@/src/hooks/useAppTheme';
import { useAppThemeMode } from '@/src/contexts/ThemeContext';
import { clearDataService } from '@/src/services/data';
import { FadeInSection, ScreenBackground } from '../../components/common';
import { useAuth } from '../../contexts/AuthContext';
import { ChangePinModal } from './components/ChangePinModal';
import { ProfileDetailModal } from './components/ProfileDetailModal';
import { ProfileHeader } from './components/ProfileHeader';
import { SettingItem } from './components/SettingItem';
import { VerifyPinModal } from './components/VerifyPinModal';
import { useSettings } from './hooks/useSettings';
import { styles } from './styles';

export default function SettingsScreen() {
    const router = useRouter();
    const theme = useAppTheme();
    const { isDark, toggleTheme } = useAppThemeMode();
    const { authState } = useAuth();
    const {
        notifications, setNotifications,
        language, setLanguage,
        biometricAvailable, biometricEnabled,
        showChangePinModal, setShowChangePinModal,
        showVerifyPinModal, setShowVerifyPinModal,
        showProfileDetail, setShowProfileDetail,
        isLoading,
        handleBiometricToggle, handleVerifyPinSubmit, handleLogout, handleClearCache, handleClearActivity, handleDeleteWallet,
    } = useSettings();
    
    const [isExporting, setIsExporting] = useState(false);

    const handleExportData = async () => {
        setIsExporting(true);
        try {
            const exportData = await clearDataService.exportUserData();
            if (Platform.OS === 'web') {
                const blob = new Blob([exportData], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `wallet-backup-${new Date().toISOString().split('T')[0]}.json`;
                a.click();
                URL.revokeObjectURL(url);
                Alert.alert('Success', 'Wallet data exported successfully!');
            } else {
                await Share.share({ message: exportData, title: 'Wallet Backup' });
            }
        } catch (error) {
            Alert.alert('Export Error', 'Failed to export data');
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <ScreenBackground>
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <FadeInSection>
                    <View style={styles.topBar}>
                        <TouchableOpacity disabled>
                           {authState.user?.photo ? (
                               <Image source={{ uri: authState.user.photo }} style={styles.headerAvatar} />
                           ) : (
                               <View style={[styles.avatarPlaceholder, { backgroundColor: theme.colors.surfaceSubtle, borderColor: theme.colors.border }]}>
                                   <Ionicons name="person" size={20} color={theme.colors.primary} />
                               </View>
                           )}
                        </TouchableOpacity>
                        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Sovereign Vault</Text>
                        <TouchableOpacity style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                            <Ionicons name="notifications" size={24} color={theme.colors.text} />
                        </TouchableOpacity>
                    </View>
                </FadeInSection>

                <FadeInSection delay={50}>
                    <ProfileHeader user={authState.user} onPress={() => setShowProfileDetail(true)} />
                </FadeInSection>

                <FadeInSection delay={100}>
                    <View style={styles.section}>
                        <Text style={[styles.sectionTitle, { color: theme.colors.textSubtle }]}>Appearance & Preferences</Text>
                        <SettingItem
                            icon="moon-outline"
                            label="Dark Mode"
                            showSwitch switchValue={isDark} onSwitchChange={toggleTheme}
                        />
                        <SettingItem
                            icon="notifications-outline"
                            label="Notifications"
                            showSwitch switchValue={notifications} onSwitchChange={setNotifications}
                        />
                        <SettingItem
                            icon="globe-outline"
                            label="Language"
                            rightText={language}
                            onPress={() => alert('Language selection feature coming soon!')} showChevron
                        />
                    </View>
                </FadeInSection>

                <FadeInSection delay={150}>
                    <View style={styles.section}>
                        <Text style={[styles.sectionTitle, { color: theme.colors.textSubtle }]}>Security & Access</Text>
                        {Platform.OS !== 'web' && biometricAvailable && (
                            <SettingItem
                                icon="happy-outline"
                                label="Biometric Login"
                                showSwitch switchValue={biometricEnabled} onSwitchChange={handleBiometricToggle}
                            />
                        )}
                        <SettingItem
                            icon="keypad-outline"
                            label="Update Wallet PIN"
                            onPress={() => setShowChangePinModal(true)} showChevron
                        />
                    </View>
                </FadeInSection>

                <FadeInSection delay={200}>
                    <View style={styles.section}>
                        <Text style={[styles.sectionTitle, { color: theme.colors.textSubtle }]}>Data & Continuity</Text>
                        <SettingItem
                            icon="sync-outline"
                            label="Synchronize Wallet"
                            subtitle="Refresh data from cloud"
                            onPress={() => alert('Syncing...')} showChevron
                        />
                        <SettingItem
                            icon="download-outline"
                            label="Export Data"
                            subtitle="Save wallet backup"
                            onPress={handleExportData} showChevron
                        />
                        <SettingItem
                            icon="refresh-outline"
                            label="Clear Data Cache"
                            subtitle="Full local rebuild"
                            onPress={handleClearCache} showChevron
                        />
                    </View>
                </FadeInSection>

                <FadeInSection delay={250}>
                    <View style={styles.section}>
                        <Text style={[styles.sectionTitle, { color: theme.colors.danger }]}>Danger Zone</Text>
                        <SettingItem
                            icon="trash-outline"
                            label="Clear Activity History"
                            textColor={theme.colors.danger}
                            iconColor={theme.colors.danger}
                            iconBg={theme.colors.dangerSoft}
                            onPress={handleClearActivity}
                            showChevron
                        />
                        <SettingItem
                            icon="close-circle-outline"
                            label="Delete Entire Wallet"
                            textColor={theme.colors.danger}
                            iconColor={theme.colors.danger}
                            iconBg={theme.colors.dangerSoft}
                            onPress={handleDeleteWallet}
                            showChevron
                        />
                    </View>
                </FadeInSection>

                <FadeInSection delay={300}>
                    <TouchableOpacity 
                        style={styles.disconnectBtn}
                        onPress={handleLogout}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="log-out-outline" size={22} color={theme.colors.danger} />
                        <Text style={[styles.disconnectText, { color: theme.colors.danger }]}>Logout</Text>
                    </TouchableOpacity>
                </FadeInSection>

                <View style={styles.footer}>
                    <Text style={[styles.versionText, { color: theme.colors.textSubtle }]}>v1.2.4 • Digital Identity Framework</Text>
                </View>
            </ScrollView>

            <ChangePinModal visible={showChangePinModal} onClose={() => setShowChangePinModal(false)} />
            <ProfileDetailModal visible={showProfileDetail} user={authState.user} onClose={() => setShowProfileDetail(false)} />
            <VerifyPinModal visible={showVerifyPinModal} onClose={() => setShowVerifyPinModal(false)} onSubmit={handleVerifyPinSubmit} isLoading={isLoading} />
        </ScreenBackground>
    );
}
