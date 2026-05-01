import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Animated, Easing, Platform,
    StyleSheet, Text,
    TouchableOpacity,
    View
} from 'react-native';

import { appTheme, normalize } from '@/holderapp/src/constants/design';

export default function ScanScreen() {
    const router = useRouter();
    const [permission, requestPermission] = useCameraPermissions();
    const [scanned, setScanned] = useState(false);
    const [facing, setFacing] = useState<'back' | 'front'>('back');
    const [torch, setTorch] = useState(false);
    
    // Animation for scanning line
    const scanAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (permission?.granted) {
            startScanAnimation();
        }
    }, [permission]);

    const startScanAnimation = () => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(scanAnim, {
                    toValue: 1,
                    duration: 3000,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true
                }),
                Animated.timing(scanAnim, {
                    toValue: 0,
                    duration: 3000,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true
                })
            ])
        ).start();
    };

    const extractVerificationRequestId = (value: string): string | null => {
        const uuidRegex = '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}';

        try {
            const url = new URL(value);
            const fromQuery = url.searchParams.get('verificationRequestId') || url.searchParams.get('requestId') || url.searchParams.get('id');
            if (fromQuery && new RegExp(`^${uuidRegex}$`).test(fromQuery)) {
                return fromQuery;
            }

            const pathMatch = url.pathname.match(new RegExp(`/verifications/requests/(${uuidRegex})/?$`));
            if (pathMatch?.[1]) return pathMatch[1];
        } catch {
            const rawMatch = value.match(new RegExp(`(${uuidRegex})`));
            if (rawMatch?.[1]) return rawMatch[1];
        }

        return null;
    };

    const handleBarcodeScanned = ({ data }: { type: string; data: string }) => {
        if (scanned) return;
        setScanned(true);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

        const verificationRequestId = extractVerificationRequestId(data);
        if (verificationRequestId) {
            router.push({
                pathname: '/share',
                params: { verificationRequestId },
            });
        } else {
            Alert.alert('Unsupported QR', 'This QR does not contain a verification request.');
        }
        
        setTimeout(() => setScanned(false), 2000);
    };

    if (!permission) {
        return <View style={styles.loadingContainer}><ActivityIndicator size="large" color={appTheme.colors.primary} /></View>;
    }

    if (!permission.granted) {
        return (
            <View style={styles.permissionContainer}>
                <View style={styles.permissionIcon}>
                    <Ionicons name="camera-outline" size={60} color={appTheme.colors.primary} />
                </View>
                <Text style={styles.permissionTitle}>Camera Permission</Text>
                <Text style={styles.permissionDesc}>We need access to your camera to scan credentials and verify identity securely.</Text>
                <TouchableOpacity style={styles.permissionBtn} onPress={requestPermission}>
                    <Text style={styles.permissionBtnText}>Grant Access</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 20 }}>
                    <Text style={{ color: appTheme.colors.textMuted, fontWeight: '600' }}>Cancel</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <CameraView 
                style={StyleSheet.absoluteFill} 
                facing={facing}
                enableTorch={torch}
                onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
                barcodeScannerSettings={{
                    barcodeTypes: ['qr'],
                }}
            />

            {/* Immersive Overlay */}
            <View style={styles.overlay}>
                {/* Header Controls */}
                <View style={styles.topBar}>
                    <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()}>
                        <BlurView intensity={20} tint="dark" style={styles.blurWrap}>
                            <Ionicons name="close" size={24} color="#FFF" />
                        </BlurView>
                    </TouchableOpacity>
                    <View style={styles.topActions}>
                        <TouchableOpacity style={styles.iconBtn} onPress={() => setTorch(!torch)}>
                            <BlurView intensity={20} tint={torch ? 'light' : 'dark'} style={styles.blurWrap}>
                                <Ionicons name={torch ? "flash" : "flash-off"} size={20} color={torch ? appTheme.colors.accent : '#FFF'} />
                            </BlurView>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.iconBtn} onPress={() => setFacing(f => f === 'back' ? 'front' : 'back')}>
                            <BlurView intensity={20} tint="dark" style={styles.blurWrap}>
                                <Ionicons name="camera-reverse" size={20} color="#FFF" />
                            </BlurView>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Scanning Area */}
                <View style={styles.scannerViewport}>
                    <View style={styles.reticleContainer}>
                        <View style={[styles.corner, styles.tl]} />
                        <View style={[styles.corner, styles.tr]} />
                        <View style={[styles.corner, styles.bl]} />
                        <View style={[styles.corner, styles.br]} />
                        
                        {/* Scanning Line */}
                        <Animated.View style={[
                            styles.scanLine,
                            {
                                transform: [{
                                    translateY: scanAnim.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: [0, normalize(240)]
                                    })
                                }]
                            }
                        ]} />
                    </View>
                    <Text style={styles.hintText}>Position QR code within the frame</Text>
                </View>

                {/* Bottom Card */}
                <View style={styles.bottomBar}>
                    <BlurView intensity={40} tint="dark" style={styles.infoCard}>
                        <View style={styles.infoIconWrap}>
                            <Ionicons name="shield-checkmark" size={24} color={appTheme.colors.success} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.infoTitle}>Secure Identity Scanner</Text>
                            <Text style={styles.infoSubtitle}>Verification is performed locally on your device.</Text>
                        </View>
                    </BlurView>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' },
    permissionContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40, backgroundColor: '#FFF' },
    permissionIcon: { width: 120, height: 120, borderRadius: 60, backgroundColor: appTheme.colors.primarySoft, justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
    permissionTitle: { fontSize: 24, fontWeight: '800', color: appTheme.colors.text, marginBottom: 12 },
    permissionDesc: { fontSize: 16, lineHeight: 24, color: appTheme.colors.textMuted, textAlign: 'center', marginBottom: 32 },
    permissionBtn: { backgroundColor: appTheme.colors.primary, paddingHorizontal: 32, paddingVertical: 16, borderRadius: 16, ...appTheme.shadows.soft },
    permissionBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
    
    overlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'space-between' },
    topBar: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 60 : 40 },
    topActions: { flexDirection: 'row', gap: 12 },
    iconBtn: { width: 44, height: 44, borderRadius: 22, overflow: 'hidden' },
    blurWrap: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    
    scannerViewport: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    reticleContainer: { width: normalize(260), height: normalize(260), position: 'relative' },
    corner: { position: 'absolute', width: 40, height: 40, borderColor: '#FFF', borderWidth: 4 },
    tl: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0, borderTopLeftRadius: 24 },
    tr: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0, borderTopRightRadius: 24 },
    bl: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0, borderBottomLeftRadius: 24 },
    br: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0, borderBottomRightRadius: 24 },
    
    scanLine: { height: 4, width: '100%', backgroundColor: appTheme.colors.accent, borderRadius: 2, ...appTheme.shadows.soft },
    hintText: { marginTop: 40, color: '#FFF', fontSize: 16, fontWeight: '600', textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 4 },
    
    bottomBar: { paddingHorizontal: 20, paddingBottom: 40 },
    infoCard: { flexDirection: 'row', alignItems: 'center', padding: 20, borderRadius: 24, gap: 16, overflow: 'hidden' },
    infoIconWrap: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center' },
    infoTitle: { color: '#FFF', fontSize: 16, fontWeight: '700' },
    infoSubtitle: { color: 'rgba(255,255,255,0.6)', fontSize: 12, marginTop: 2 },
});
