import React from 'react';
import { Alert, Platform, ScrollView, Text, View } from 'react-native';

import { appTheme } from '@/src/constants/design';
import { syncService } from '@/src/services/sync';
import { FadeInSection } from '../../components/common';
import { ChangePinModal } from './components/ChangePinModal';
import { ProfileHeader } from './components/ProfileHeader';
import { ProfileDetailModal } from './components/ProfileDetailModal';
import { SettingItem } from './components/SettingItem';
import { VerifyPinModal } from './components/VerifyPinModal';
import { useSettings } from './hooks/useSettings';
import { styles } from './styles';

export default function SettingsScreen() {
    const {
        authState, notifications, setNotifications,
        darkMode, setDarkMode, language, setLanguage,
        isLoggingOut, biometricAvailable, biometricEnabled, biometricType,
        showChangePinModal, setShowChangePinModal,
        showVerifyPinModal, setShowVerifyPinModal,
        showProfileDetail, setShowProfileDetail,
        isLoading,
        handleBiometricToggle, handleVerifyPinSubmit, handleLogout, handleClearCache, handleClearActivity
    } = useSettings();

    const handleSync = async () => {
        try {
            const result = await syncService.syncAll();
            Alert.alert(
                'Cloud Sync',
                result.synchronized > 0 
                    ? `Successfully synchronized ${result.synchronized} new credentials to your offline vault.` 
                    : 'Your wallet is already synchronized with the national cloud.'
            );
        } catch (error) {
            Alert.alert('Sync Error', 'Failed to reach the synchronization server. Please check your connection.');
        }
    };

    return (
        <View style={{ flex: 1, backgroundColor: appTheme.colors.background }}>
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <FadeInSection>
                    <ProfileHeader user={authState.user} onPress={() => setShowProfileDetail(true)} />
                </FadeInSection>


                <FadeInSection delay={80}>
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Appearance & Preferences</Text>
                        <View style={styles.settingsCard}>
                            <SettingItem
                                icon="moon-outline" iconBg={appTheme.colors.primarySoft} iconColor={appTheme.colors.primary}
                                label="Dark Mode" subtitle="Use dark theme globally"
                                showSwitch switchValue={darkMode} onSwitchChange={setDarkMode}
                            />
                            <View style={styles.divider} />
                            <SettingItem
                                icon="language-outline" iconBg={appTheme.colors.accentSoft} iconColor={appTheme.colors.accent}
                                label="Language" subtitle={`Current: ${language}`}
                                onPress={() => alert('Language selection feature coming soon!')} showChevron
                            />
                        </View>
                    </View>
                </FadeInSection>

                <FadeInSection delay={120}>
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Security & Access</Text>
                        <View style={styles.settingsCard}>
                            {Platform.OS !== 'web' && biometricAvailable && (
                                <>
                                    <SettingItem
                                        icon="finger-print" iconBg={appTheme.colors.primarySoft} iconColor={appTheme.colors.primary}
                                        label="Biometric Login" subtitle={`Unlock with ${biometricType}`}
                                        showSwitch switchValue={biometricEnabled} onSwitchChange={handleBiometricToggle}
                                    />
                                    <View style={styles.divider} />
                                </>
                            )}
                            <SettingItem
                                icon="key-outline" iconBg={appTheme.colors.successSoft} iconColor={appTheme.colors.success}
                                label="Update Wallet PIN" subtitle="Change your security PIN code"
                                onPress={() => setShowChangePinModal(true)} showChevron
                            />
                        </View>
                    </View>
                </FadeInSection>

                <FadeInSection delay={140}>
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Data & Connectivity</Text>
                        <View style={styles.settingsCard}>
                            <SettingItem
                                icon="cloud-download-outline" iconBg={appTheme.colors.primarySoft} iconColor={appTheme.colors.primary}
                                label="Synchronize Wallet" subtitle="Verify and download cloud credentials"
                                onPress={handleSync} showChevron
                            />
                            <View style={styles.divider} />
                            <SettingItem
                                icon="notifications-outline" iconBg={appTheme.colors.warningSoft} iconColor={appTheme.colors.warning}
                                label="Push Notifications" subtitle="Receive alerts for new credentials"
                                showSwitch switchValue={notifications} onSwitchChange={setNotifications}
                            />
                            <View style={styles.divider} />
                            <SettingItem
                                icon="trash-outline" iconBg={appTheme.colors.dangerSoft} iconColor={appTheme.colors.danger}
                                label="Clear Activity History" subtitle="Permanently delete all your usage logs"
                                onPress={handleClearActivity} showChevron
                            />
                            <View style={styles.divider} />
                            <SettingItem
                                icon="refresh-outline" iconBg={appTheme.colors.warningSoft} iconColor={appTheme.colors.warning}
                                label="Refresh Local Cache" subtitle="Sync current indices with the cloud"
                                onPress={handleClearCache} showChevron
                            />
                        </View>
                    </View>
                </FadeInSection>

                <FadeInSection delay={160}>
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Help & Development</Text>
                        <View style={styles.settingsCard}>
                            <SettingItem
                                icon="help-buoy-outline" iconBg={appTheme.colors.primarySoft} iconColor={appTheme.colors.primary}
                                label="Help Center" subtitle="Read guides and safety tips"
                                onPress={() => alert('Opening Help Center...')} showChevron
                            />
                            <View style={styles.divider} />
                            <SettingItem
                                icon="bug-outline" iconBg={appTheme.colors.accentSoft} iconColor={appTheme.colors.accent}
                                label="Report Issue" subtitle="Help us improve your experience"
                                onPress={() => alert('Bug reported! Thanks for your help.')} showChevron
                            />
                        </View>
                    </View>
                </FadeInSection>

                <FadeInSection delay={160}>
                    <View style={styles.section}>
                        <View style={styles.settingsCard}>
                            <SettingItem
                                icon="log-out-outline" iconBg={appTheme.colors.dangerSoft} iconColor={appTheme.colors.danger}
                                label="Sign Out" subtitle="Securely exit your national wallet"
                                onPress={handleLogout} showChevron textColor={appTheme.colors.danger}
                            />
                        </View>
                    </View>
                </FadeInSection>

                <View style={styles.footer}>
                    <Text style={styles.versionText}>v1.2.4 • Digital Identity Framework</Text>
                    <Text style={styles.legalText}>Security Policy • Terms • Privacy</Text>
                </View>
            </ScrollView>

            <ChangePinModal visible={showChangePinModal} onClose={() => setShowChangePinModal(false)} />
            <ProfileDetailModal 
                visible={showProfileDetail} 
                user={authState.user} 
                onClose={() => setShowProfileDetail(false)} 
            />
            <VerifyPinModal
                visible={showVerifyPinModal}
                onClose={() => setShowVerifyPinModal(false)}
                onSubmit={handleVerifyPinSubmit}
                isLoading={isLoading}
            />
        </View>
    );
}
