/**
 * Login Screen - Informational only (no actual login for holders)
 * Holders register once and stay authenticated on device
 */
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { appTheme, normalize } from '@/holderapp/src/constants/design';
import { Button } from '../../../components/common';
import { AuthLayout } from '../components/AuthLayout';
import { authStyles as styles } from '../components/AuthStyles';

export default function LoginScreen() {
    const router = useRouter();

    return (
        <AuthLayout 
            title="Already Registered?" 
            subtitle="Your wallet is ready to use"
            footer={
                <>
                    <Text style={styles.footerText}>New to the platform?</Text>
                    <TouchableOpacity onPress={() => router.push('/signup')} activeOpacity={0.7}>
                        <Text style={styles.footerLink}>Create your Wallet</Text>
                    </TouchableOpacity>
                </>
            }
        >
            <View style={styles.form}>
                <View style={localStyles.infoBox}>
                    <View style={localStyles.iconWrapper}>
                        <Ionicons name="shield-checkmark" size={normalize(40)} color={appTheme.colors.success} />
                    </View>
                    
                    <Text style={localStyles.infoTitle}>
                        Persistent Identity
                    </Text>
                    
                    <Text style={localStyles.infoText}>
                        Once you register with your National ID, your identity remains securely anchored to this device. Simply unlock your vault via local PIN or biometric authentication.
                    </Text>
                </View>

                <Button
                    title="Unlock Your Vault"
                    onPress={() => router.push('/local-auth')}
                    variant="primary"
                    fullWidth
                    size="lg"
                    style={localStyles.actionBtn}
                />
            </View>
        </AuthLayout>
    );
}

const localStyles = StyleSheet.create({
    infoBox: {
        padding: normalize(24),
        borderRadius: appTheme.radius.xl,
        backgroundColor: 'rgba(255,255,255,0.03)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.08)',
        alignItems: 'center',
        gap: normalize(16),
        ...appTheme.shadows.soft,
    },
    iconWrapper: {
        width: normalize(72),
        height: normalize(72),
        borderRadius: normalize(24),
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: 'rgba(16, 185, 129, 0.2)',
    },
    infoTitle: {
        fontSize: normalize(18),
        fontWeight: appTheme.typography.weight.bold,
        color: '#ffffff',
        textAlign: 'center',
        letterSpacing: -0.3,
    },
    infoText: {
        fontSize: normalize(14),
        color: 'rgba(255,255,255,0.6)',
        textAlign: 'center',
        lineHeight: normalize(22),
    },
    actionBtn: {
        marginTop: normalize(16),
    }
});
