import React from 'react';
import { Platform, ScrollView, Text, View } from 'react-native';

import { appTheme } from '@/src/constants/design';
import { FadeInSection } from '../../components/common';
import { ChangePinModal } from './components/ChangePinModal';
import { ProfileHeader } from './components/ProfileHeader';
import { SettingItem } from './components/SettingItem';
import { VerifyPinModal } from './components/VerifyPinModal';
import { useSettings } from './hooks/useSettings';
import { styles } from './styles';

export default function SettingsScreen() {
    const {
        authState, notifications, setNotifications,
        isLoggingOut, biometricAvailable, biometricEnabled, biometricType,
        showChangePinModal, setShowChangePinModal,
        showVerifyPinModal, setShowVerifyPinModal,
        isLoading,
        handleBiometricToggle, handleVerifyPinSubmit, handleLogout
    } = useSettings();

    return (
        <View style={{ flex: 1, backgroundColor: appTheme.colors.background }}>
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <FadeInSection>
                    <ProfileHeader profile={authState.profile} />
                </FadeInSection>

                <FadeInSection delay={80}>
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
                                label="Change Wallet PIN" subtitle="Update your security PIN"
                                onPress={() => setShowChangePinModal(true)} showChevron
                            />
                        </View>
                    </View>
                </FadeInSection>

                <FadeInSection delay={120}>
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Preferences</Text>
                        <View style={styles.settingsCard}>
                            <SettingItem
                                icon="notifications" iconBg={appTheme.colors.warningSoft} iconColor={appTheme.colors.warning}
                                label="Notifications" subtitle="Updates and alerts"
                                showSwitch switchValue={notifications} onSwitchChange={setNotifications}
                            />
                            <View style={styles.divider} />
                            <SettingItem
                                icon="globe" iconBg={appTheme.colors.primarySoft} iconColor={appTheme.colors.primary}
                                label="Language" subtitle="English (US)" showChevron
                            />
                        </View>
                    </View>
                </FadeInSection>

                <FadeInSection delay={160}>
                    <View style={styles.section}>
                        <View style={styles.settingsCard}>
                            <SettingItem
                                icon="log-out" iconBg={appTheme.colors.dangerSoft} iconColor={appTheme.colors.danger}
                                label="Sign Out" subtitle="Securely exit your wallet"
                                onPress={handleLogout} showChevron textColor={appTheme.colors.danger}
                            />
                        </View>
                    </View>
                </FadeInSection>

                <View style={styles.footer}>
                    <Text style={styles.versionText}>v1.0.0 • National Credentials Platform</Text>
                    <Text style={styles.legalText}>Terms of Service • Privacy Policy</Text>
                </View>
            </ScrollView>

            <ChangePinModal visible={showChangePinModal} onClose={() => setShowChangePinModal(false)} />
            <VerifyPinModal
                visible={showVerifyPinModal}
                onClose={() => setShowVerifyPinModal(false)}
                onSubmit={handleVerifyPinSubmit}
                isLoading={isLoading}
            />
        </View>
    );
}
