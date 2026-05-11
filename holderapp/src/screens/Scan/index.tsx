/**
 * Scan Screen - Modernized
 * 
 * Features:
 * - Enhanced error handling with user-friendly messages
 * - Improved haptic feedback
 * - Better loading and permission states
 * - Accessibility improvements
 * - Consistent design patterns
 */

import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Animated,
    Easing,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    AccessibilityInfo,
    useWindowDimensions
} from 'react-native';

import { appTheme, normalize } from '@/src/constants/design';

interface ScanError {
    type: 'permission' | 'invalid_qr' | 'network' | 'unknown';
    message: string;
    actionLabel?: string;
}

export default function ScanScreen() {
    const router = useRouter();
    const { width, height } = useWindowDimensions();
    const [permission, requestPermission] = useCameraPermissions();
    const [scanned, setScanned] = useState(false);
    const [facing, setFacing] = useState<'back' | 'front'>('back');
    const [torch, setTorch] = useState(false);
    const [error, setError] = useState<ScanError | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    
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
            if (fromQuery && new RegExp(`^${uuidRegex}`).test(fromQuery)) {
                return fromQuery;
            }

            const pathMatch = url.pathname.match(new RegExp(`/verifications/requests/(${uuidRegex})/?`));
            if (pathMatch?.[1]) return pathMatch[1];
        } catch {
            const rawMatch = value.match(new RegExp(`(${uuidRegex})`));
            if (rawMatch?.[1]) return rawMatch[1];
        }

        return null;
    };

    const handleBarcodeScanned = async ({ data }: { type: string; data: string }) => {
        if (scanned || isProcessing) return;
        setScanned(true);
        setIsProcessing(true);

        try {
            // Haptic feedback for successful scan
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

            const verificationRequestId = extractVerificationRequestId(data);
            if (verificationRequestId) {
                // Additional haptic feedback for valid QR
                await Haptics.impactAsync(Haptics.ImpactStyle.Medium);
                
                router.push({
                    pathname: '/share',
                    params: { verificationRequestId },
                });
            } else {
                // Haptic feedback for error
                await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                
                setError({
                    type: 'invalid_qr',
                    message: 'This QR code does not contain a valid verification request. Please try again with a valid verification QR code.',
                    actionLabel: 'Try Again'
                });
                
                setTimeout(() => {
                    setScanned(false);
                    setIsProcessing(false);
                }, 2000);
            }
        } catch (err) {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            setError({
                type: 'unknown',
                message: 'An error occurred while processing the QR code. Please try again.',
                actionLabel: 'Retry'
            });
            setTimeout(() => {
                setScanned(false);
                setIsProcessing(false);
            }, 2000);
        }
    };

    const handleRetry = () => {
        setError(null);
        setScanned(false);
        setIsProcessing(false);
    };

    const handleRequestPermission = async () => {
        try {
            await requestPermission();
        } catch (err) {
            setError({
                type: 'permission',
                message: 'Failed to request camera permission. Please enable it in settings.',
                actionLabel: 'Go to Settings'
            });
        }
    };

    // Loading state
    if (!permission) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={appTheme.colors.primary} />
                <Text style={styles.loadingText}>Initializing camera...</Text>
            </View>
        );
    }

    // Permission denied state
    if (!permission.granted) {
        return (
            <View style={styles.permissionContainer}>
                <View style={styles.permissionIcon}>
                    <Ionicons name="camera-outline" size={60} color={appTheme.colors.primary} />
                </View>
                <Text style={styles.permissionTitle}>Camera Permission Required</Text>
                <Text style={styles.permissionDesc}>
                    We need access to your camera to scan verification QR codes and securely verify your identity. Your camera access is only used locally on your device.
                </Text>
                <TouchableOpacity 
                    style={styles.permissionBtn} 
                    onPress={handleRequestPermission}
                    activeOpacity={0.8}
                    accessible={true}
                    accessibilityLabel="Grant camera permission"
                    accessibilityRole="button"
                >
                    <Ionicons name="camera" size={20} color="#FFF" />
                    <Text style={styles.permissionBtnText}>Grant Camera Access</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                    onPress={() => router.back()} 
                    style={styles.cancelBtn}
                    activeOpacity={0.7}
                    accessible={true}
                    accessibilityLabel="Cancel and go back"
                    accessibilityRole="button"
                >
                    <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
            </View>
        );
    }

    // Error state
    if (error) {
        return (
            <View style={styles.errorContainer}>
                <BlurView intensity={90} style={StyleSheet.absoluteFill} />
                <View style={styles.errorCard}>
                    <View style={styles.errorIconContainer}>
                        <Ionicons 
                            name={error.type === 'invalid_qr' ? 'alert-circle' : 'warning'} 
                            size={48} 
                            color={appTheme.colors.error || '#EF4444'} 
                        />
                    </View>
                    <Text style={styles.errorTitle}>
                        {error.type === 'invalid_qr' ? 'Invalid QR Code' : 'Error'}
                    </Text>
                    <Text style={styles.errorMessage}>{error.message}</Text>
                    <TouchableOpacity 
                        style={styles.errorBtn}
                        onPress={handleRetry}
                        accessible={true}
                        accessibilityLabel={error.actionLabel || 'Retry'}
                        accessibilityRole="button"
                    >
                        <Text style={styles.errorBtnText}>{error.actionLabel || 'Retry'}</Text>
                    </TouchableOpacity>
                </View>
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
                accessible={true}
                accessibilityLabel="Camera view for scanning QR codes"
            />

            {/* Immersive Overlay */}
            <View style={styles.overlay}>
                {/* Header Controls */}
                <View style={styles.topBar}>
                    <TouchableOpacity 
                        style={styles.iconBtn} 
                        onPress={() => router.back()}
                        accessible={true}
                        accessibilityLabel="Close scanner"
                        accessibilityRole="button"
                    >
                        <BlurView intensity={20} tint="dark" style={styles.blurWrap}>
                            <Ionicons name="close" size={24} color="#FFF" />
                        </BlurView>
                    </TouchableOpacity>
                    <View style={styles.topActions}>
                        <TouchableOpacity 
                            style={styles.iconBtn} 
                            onPress={() => setTorch(!torch)}
                            accessible={true}
                            accessibilityLabel={torch ? 'Turn off flashlight' : 'Turn on flashlight'}
                            accessibilityRole="button"
                        >
                            <BlurView intensity={20} tint={torch ? 'light' : 'dark'} style={styles.blurWrap}>
                                <Ionicons 
                                    name={torch ? "flash" : "flash-off"} 
                                    size={20} 
                                    color={torch ? appTheme.colors.accent : '#FFF'} 
                                />
                            </BlurView>
                        </TouchableOpacity>
                        <TouchableOpacity 
                            style={styles.iconBtn} 
                            onPress={() => setFacing(f => f === 'back' ? 'front' : 'back')}
                            accessible={true}
                            accessibilityLabel="Switch camera"
                            accessibilityRole="button"
                        >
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
    container: { 
        flex: 1, 
        backgroundColor: '#000' 
    },
    loadingContainer: { 
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center', 
        backgroundColor: '#000' 
    },
    loadingText: {
        marginTop: 16,
        color: '#FFF',
        fontSize: 14,
        fontWeight: '500'
    },
    permissionContainer: { 
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center', 
        padding: 40, 
        backgroundColor: '#FFF' 
    },
    permissionIcon: { 
        width: 120, 
        height: 120, 
        borderRadius: 60, 
        backgroundColor: appTheme.colors.primarySoft, 
        justifyContent: 'center', 
        alignItems: 'center', 
        marginBottom: 24 
    },
    permissionTitle: { 
        fontSize: 24, 
        fontWeight: '800', 
        color: appTheme.colors.text, 
        marginBottom: 12,
        textAlign: 'center'
    },
    permissionDesc: { 
        fontSize: 16, 
        lineHeight: 24, 
        color: appTheme.colors.textMuted, 
        textAlign: 'center', 
        marginBottom: 32 
    },
    permissionBtn: { 
        backgroundColor: appTheme.colors.primary, 
        paddingHorizontal: 32, 
        paddingVertical: 16, 
        borderRadius: 16, 
        ...appTheme.shadows.soft,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12
    },
    permissionBtnText: { 
        color: '#FFF', 
        fontSize: 16, 
        fontWeight: '700' 
    },
    cancelBtn: {
        marginTop: 20,
        paddingVertical: 12,
        paddingHorizontal: 24
    },
    cancelBtnText: {
        color: appTheme.colors.textMuted,
        fontWeight: '600',
        fontSize: 14,
        textAlign: 'center'
    },
    
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)'
    },
    errorCard: {
        backgroundColor: '#FFF',
        borderRadius: 24,
        padding: 32,
        alignItems: 'center',
        marginHorizontal: 20,
        ...appTheme.shadows.soft
    },
    errorIconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#FEE2E2',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20
    },
    errorTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: appTheme.colors.text,
        marginBottom: 12,
        textAlign: 'center'
    },
    errorMessage: {
        fontSize: 14,
        color: appTheme.colors.textMuted,
        textAlign: 'center',
        marginBottom: 24,
        lineHeight: 20
    },
    errorBtn: {
        backgroundColor: appTheme.colors.primary,
        paddingHorizontal: 32,
        paddingVertical: 12,
        borderRadius: 12,
        width: '100%'
    },
    errorBtnText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '700',
        textAlign: 'center'
    },
    
    overlay: { 
        ...StyleSheet.absoluteFillObject, 
        justifyContent: 'space-between' 
    },
    topBar: { 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        paddingHorizontal: 20, 
        paddingTop: Platform.OS === 'ios' ? 60 : 40 
    },
    topActions: { 
        flexDirection: 'row', 
        gap: 12 
    },
    iconBtn: { 
        width: 44, 
        height: 44, 
        borderRadius: 22, 
        overflow: 'hidden' 
    },
    blurWrap: { 
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center' 
    },
    
    scannerViewport: { 
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center' 
    },
    reticleContainer: { 
        width: normalize(260), 
        height: normalize(260), 
        position: 'relative' 
    },
    corner: { 
        position: 'absolute', 
        width: 40, 
        height: 40, 
        borderColor: '#FFF', 
        borderWidth: 4 
    },
    tl: { 
        top: 0, 
        left: 0, 
        borderRightWidth: 0, 
        borderBottomWidth: 0, 
        borderTopLeftRadius: 24 
    },
    tr: { 
        top: 0, 
        right: 0, 
        borderLeftWidth: 0, 
        borderBottomWidth: 0, 
        borderTopRightRadius: 24 
    },
    bl: { 
        bottom: 0, 
        left: 0, 
        borderRightWidth: 0, 
        borderTopWidth: 0, 
        borderBottomLeftRadius: 24 
    },
    br: { 
        bottom: 0, 
        right: 0, 
        borderLeftWidth: 0, 
        borderTopWidth: 0, 
        borderBottomRightRadius: 24 
    },
    
    scanLine: { 
        height: 4, 
        width: '100%', 
        backgroundColor: appTheme.colors.accent, 
        borderRadius: 2, 
        ...appTheme.shadows.soft 
    },
    hintText: { 
        marginTop: 40, 
        color: '#FFF', 
        fontSize: 16, 
        fontWeight: '600', 
        textShadowColor: 'rgba(0,0,0,0.5)', 
        textShadowOffset: { width: 1, height: 1 }, 
        textShadowRadius: 4 
    },
    
    bottomBar: { 
        paddingHorizontal: 20, 
        paddingBottom: 40 
    },
    infoCard: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        padding: 20, 
        borderRadius: 24, 
        gap: 16, 
        overflow: 'hidden' 
    },
    infoIconWrap: { 
        width: 48, 
        height: 48, 
        borderRadius: 24, 
        backgroundColor: 'rgba(255,255,255,0.1)', 
        justifyContent: 'center', 
        alignItems: 'center' 
    },
    infoTitle: { 
        color: '#FFF', 
        fontSize: 16, 
        fontWeight: '700' 
    },
    infoSubtitle: { 
        color: 'rgba(255,255,255,0.6)', 
        fontSize: 12, 
        marginTop: 2 
    },
});
