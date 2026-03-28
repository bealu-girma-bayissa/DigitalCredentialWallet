import React from 'react';
import {
    Image,
    KeyboardAvoidingView, Platform, ScrollView,
    Text, View,
    useWindowDimensions
} from 'react-native';
import { FadeInSection } from '../../../components/common';
import { appTheme } from '@/src/constants/design';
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
        <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="always">
                <View style={[styles.responsiveWrapper, { width: contentWidth }]}>
                    <FadeInSection>
                        <View style={styles.hero}>
                            <View style={styles.logoContainer}>
                                <Image
                                    source={require('../../../../assets/images/icon.png')}
                                    style={styles.logo}
                                    resizeMode="contain"
                                />
                                <View style={styles.logoDecoration} />
                            </View>
                            <Text style={styles.appName}>National Credentials Wallet</Text>
                            <View style={styles.taglineRow}>
                                <View style={styles.taglineLine} />
                                <Text style={styles.tagline}>Secure Digital Identity</Text>
                                <View style={styles.taglineLine} />
                            </View>
                        </View>
                    </FadeInSection>

                    <FadeInSection delay={80}>
                        <View style={styles.card}>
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
    );
}
