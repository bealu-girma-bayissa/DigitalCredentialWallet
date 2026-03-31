import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
    Image,
    KeyboardAvoidingView, Platform, ScrollView,
    StatusBar,
    Text, View,
    useWindowDimensions
} from 'react-native';
import { FadeInSection } from '../../../components/common';
import { appTheme, normalize } from '@/src/constants/design';
import { authStyles as styles } from './AuthStyles';

interface AuthLayoutProps {
    children: React.ReactNode;
    title: string;
    subtitle: string;
    footer?: React.ReactNode;
}

export function AuthLayout({ children, title, subtitle, footer }: AuthLayoutProps) {
    const { width } = useWindowDimensions();
    const isLargeScreen = width >= 768;
    const contentWidth = isLargeScreen ? appTheme.layout.authMaxWidth : '100%';

    return (
        <View style={{ flex: 1, backgroundColor: '#04091A' }}>
            <StatusBar barStyle="light-content" />
            <LinearGradient
                colors={['#04091A', '#0F172A', '#1E293B']}
                style={StyleSheet.absoluteFill}
            />
            
            {/* Decorative Elements */}
            <View style={{ position: 'absolute', top: -100, right: -100, width: 300, height: 300, borderRadius: 150, backgroundColor: appTheme.colors.primary, opacity: 0.15 }} />
            <View style={{ position: 'absolute', bottom: -50, left: -100, width: 250, height: 250, borderRadius: 125, backgroundColor: appTheme.colors.accent, opacity: 0.1 }} />

            <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
                <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="always">
                    <View style={[styles.responsiveWrapper, { width: contentWidth }]}>
                        <FadeInSection>
                            <View style={styles.hero}>
                                <View style={styles.logoContainer}>
                                    <View style={styles.logoDecoration} />
                                    <Image
                                        source={require('../../../../assets/images/icon.png')}
                                        style={styles.logo}
                                        resizeMode="contain"
                                    />
                                </View>
                                <Text style={styles.appName}>National Wallet</Text>
                                <View style={styles.taglineRow}>
                                    <View style={[styles.taglineLine, { backgroundColor: 'rgba(255,255,255,0.2)' }]} />
                                    <Text style={styles.tagline}>Secure Digital Identity</Text>
                                    <View style={[styles.taglineLine, { backgroundColor: 'rgba(255,255,255,0.2)' }]} />
                                </View>
                            </View>
                        </FadeInSection>

                        <FadeInSection delay={80}>
                            <View style={styles.card}>
                                {Platform.OS === 'ios' && (
                                    <BlurView intensity={20} style={StyleSheet.absoluteFill} tint="dark" />
                                )}
                                <View style={styles.cardHeader}>
                                    <Text style={styles.cardTitle}>{title}</Text>
                                    <Text style={styles.cardSubtitle}>{subtitle}</Text>
                                </View>
                                {children}
                            </View>
                        </FadeInSection>

                        {footer && (
                            <FadeInSection delay={140}>
                                <View style={styles.footer}>
                                    {footer}
                                </View>
                            </FadeInSection>
                        )}
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}

const StyleSheet = require('react-native').StyleSheet;
