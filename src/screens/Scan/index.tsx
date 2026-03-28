import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { Button, FadeInSection, ScreenBackground } from '../../components/common';
import { appTheme, normalize } from '@/src/constants/design';

export default function ScanScreen() {
    const { width } = useWindowDimensions();
    const isLargeScreen = width >= 768;
    const contentWidth = isLargeScreen ? appTheme.layout.maxWidth : '100%';

    return (
        <ScreenBackground>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <View style={[styles.responsiveWrapper, { width: contentWidth }]}>
                    <FadeInSection>
                        <View style={styles.headerRow}>
                            <Image source={require('../../../assets/images/icon.png')} style={styles.headerLogo} resizeMode="contain" />
                            <View>
                                <Text style={styles.title}>Scan to Verify</Text>
                                <Text style={styles.subtitle}>Present or scan credentials</Text>
                            </View>
                        </View>
                    </FadeInSection>

                    <FadeInSection delay={40}>
                        <View style={styles.scannerContainer}>
                            <View style={styles.scannerBox}>
                                <View style={styles.scannerCornerTopLeft} />
                                <View style={styles.scannerCornerTopRight} />
                                <View style={styles.scannerCornerBottomLeft} />
                                <View style={styles.scannerCornerBottomRight} />
                                <Ionicons name="qr-code-outline" size={normalize(80)} color={appTheme.colors.primary + '40'} />
                                <Text style={styles.scannerText}>Align QR Code</Text>
                            </View>
                        </View>
                    </FadeInSection>

                    <FadeInSection delay={80}>
                        <View style={styles.actions}>
                            <Button title="Open Camera" icon="camera-outline" fullWidth />
                            <Button title="Import from Gallery" variant="outline" icon="image-outline" fullWidth />
                        </View>
                    </FadeInSection>

                    <FadeInSection delay={120}>
                        <View style={styles.helpCard}>
                            <Ionicons name="information-circle-outline" size={normalize(20)} color={appTheme.colors.primary} />
                            <Text style={styles.helpText}>
                                Point your camera at a National Credentials Wallet QR code to verify or import digital identity.
                            </Text>
                        </View>
                    </FadeInSection>
                </View>
            </ScrollView>
        </ScreenBackground>
    );
}

const styles = StyleSheet.create({
    scrollContent: { paddingBottom: normalize(132), alignItems: 'center' },
    responsiveWrapper: { maxWidth: '100%', width: '100%', paddingHorizontal: appTheme.spacing.screenH, paddingTop: appTheme.spacing.screenTop, gap: normalize(24) },
    headerRow: { flexDirection: 'row', alignItems: 'center', gap: normalize(12) },
    headerLogo: { width: normalize(48), height: normalize(48), borderRadius: normalize(12), backgroundColor: appTheme.colors.primarySoft },
    title: { fontSize: normalize(28), fontWeight: appTheme.typography.weight.heavy, fontFamily: appTheme.typography.familyHeading, color: appTheme.colors.text, letterSpacing: -0.5 },
    subtitle: { marginTop: normalize(4), fontSize: normalize(14), fontFamily: appTheme.typography.familyBody, color: appTheme.colors.textMuted },
    scannerContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: normalize(20) },
    scannerBox: { width: normalize(280), height: normalize(280), backgroundColor: appTheme.colors.surface, borderRadius: normalize(24), borderWidth: 1, borderColor: appTheme.colors.border, alignItems: 'center', justifyContent: 'center', position: 'relative', ...appTheme.shadow.medium },
    scannerText: { marginTop: normalize(16), fontSize: normalize(14), fontWeight: appTheme.typography.weight.semibold, color: appTheme.colors.textSubtle, fontFamily: appTheme.typography.familyBody },
    scannerCornerTopLeft: { position: 'absolute', top: 20, left: 20, width: 30, height: 30, borderTopWidth: 4, borderLeftWidth: 4, borderColor: appTheme.colors.primary, borderTopLeftRadius: 8 },
    scannerCornerTopRight: { position: 'absolute', top: 20, right: 20, width: 30, height: 30, borderTopWidth: 4, borderRightWidth: 4, borderColor: appTheme.colors.primary, borderTopRightRadius: 8 },
    scannerCornerBottomLeft: { position: 'absolute', bottom: 20, left: 20, width: 30, height: 30, borderBottomWidth: 4, borderLeftWidth: 4, borderColor: appTheme.colors.primary, borderBottomLeftRadius: 8 },
    scannerCornerBottomRight: { position: 'absolute', bottom: 20, right: 20, width: 30, height: 30, borderBottomWidth: 4, borderRightWidth: 4, borderColor: appTheme.colors.primary, borderBottomRightRadius: 8 },
    actions: { gap: normalize(12) },
    helpCard: { flexDirection: 'row', backgroundColor: appTheme.colors.primarySoft, padding: normalize(16), borderRadius: 16, gap: normalize(12), alignItems: 'center' },
    helpText: { flex: 1, fontSize: normalize(13), lineHeight: normalize(18), color: appTheme.colors.primary, fontFamily: appTheme.typography.familyBody },
});
