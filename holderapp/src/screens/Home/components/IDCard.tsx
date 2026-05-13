import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState, useEffect } from 'react';
import { Image, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAppTheme } from '../../../hooks/useAppTheme';

interface IDCardProps {
    finNumber: string;
    fullName: string;
}

export function IDCard({ finNumber, fullName }: IDCardProps) {
    const theme = useAppTheme();
    const [showNumber, setShowNumber] = useState(false);
    const [pulseScale, setPulseScale] = useState(1);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        const animate = () => {
            setPulseScale(1.1);
            setTimeout(() => setPulseScale(1), 500);
        };
        interval = setInterval(animate, 2000);
        return () => clearInterval(interval);
    }, []);
    const last4 = finNumber.slice(-4);
    const maskedFin = '•••• •••• ' + last4;
    
    return (
        <View style={[cardStyles.container, theme.shadows.premium]}>
            <LinearGradient
                colors={theme.dark ? ['#0F172A', '#020617'] : ['#020B16', '#0B1B2B']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
            />
            
            {/* Header Area */}
            <View style={cardStyles.header}>
                <View style={{ flex: 1 }}>
                    <Text style={cardStyles.headerLabel}>FEDERAL DIGITAL IDENTITY</Text>
                    <View style={cardStyles.badgeRow}>
                        <View style={[cardStyles.checkCircle, { transform: [{ scale: pulseScale }] }]}>
                            <Ionicons name="checkmark" size={10} color="#fff" />
                        </View>
                        <Text style={cardStyles.badgeText}>Official Credential Wallet</Text>
                    </View>
                </View>
                <View style={cardStyles.govLogoContainer}>
                    <Image 
                        source={require('../../../../assets/images/icon.png')} 
                        style={cardStyles.govLogo} 
                        resizeMode="contain"
                    />
                </View>
            </View>

            {/* Holder Info */}
            <View style={cardStyles.body}>
                <Text style={cardStyles.fieldLabel}>HOLDER NAME</Text>
                <Text style={cardStyles.nameText}>{fullName.toUpperCase()}</Text>
            </View>

            {/* Footer Area — Toggleable ID Number */}
            <View style={cardStyles.footer}>
                <View style={{ flex: 1 }}>
                    <Text style={cardStyles.fieldLabel}>IDENTITY NUMBER</Text>
                    <View style={cardStyles.numberRow}>
                        <Text style={cardStyles.idNumber}>
                            {showNumber ? finNumber : maskedFin}
                        </Text>
                        <TouchableOpacity 
                            onPress={() => setShowNumber(!showNumber)} 
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            style={cardStyles.eyeBtn}
                        >
                            <Ionicons 
                                name={showNumber ? "eye" : "eye-off"} 
                                size={18} 
                                color="rgba(255,255,255,0.6)" 
                            />
                        </TouchableOpacity>
                    </View>
                </View>
                <View style={cardStyles.qrWrap}>
                    <Ionicons name="qr-code-outline" size={24} color="#fff" />
                </View>
            </View>
        </View>
    );
}

const cardStyles = StyleSheet.create({
    container: {
        width: '100%',
        height: 210,
        borderRadius: 24,
        overflow: 'hidden',
        padding: 24,
        marginTop: 24,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    headerLabel: {
        fontSize: 10,
        fontWeight: '800',
        color: 'rgba(255, 255, 255, 0.5)',
        letterSpacing: 1.5,
        marginBottom: 8,
    },
    badgeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    checkCircle: {
        width: 18,
        height: 18,
        borderRadius: 9,
        backgroundColor: '#10B981',
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{ scale: 1 }], // Default, will use inline style for animation
    },
    badgeText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    govLogoContainer: {
        width: 44,
        height: 44,
        borderRadius: 10,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    govLogo: {
        width: 36,
        height: 36,
        borderRadius: 6,
    },
    body: {
        marginTop: 20,
    },
    fieldLabel: {
        fontSize: 10,
        fontWeight: '800',
        color: 'rgba(255, 255, 255, 0.5)',
        letterSpacing: 1,
        marginBottom: 4,
    },
    nameText: {
        fontSize: 22,
        fontWeight: '800',
        color: '#FFFFFF',
        letterSpacing: 0.5,
    },
    footer: {
        marginTop: 'auto',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
    },
    numberRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    idNumber: {
        fontSize: 16,
        fontWeight: '700',
        color: '#FFFFFF',
        fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
        letterSpacing: 1,
    },
    eyeBtn: {
        width: 32,
        height: 32,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 8,
        backgroundColor: 'rgba(255,255,255,0.08)',
    },
    qrWrap: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: 'rgba(255, 255, 255, 0.12)',
        alignItems: 'center',
        justifyContent: 'center',
    }
});
