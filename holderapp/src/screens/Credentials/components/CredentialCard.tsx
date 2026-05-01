import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { appTheme } from '@/holderapp/src/constants/design';
import { DecentralizedCredential } from '@/holderapp/src/types/credential';

interface CredentialCardProps {
    credential: DecentralizedCredential;
    onPress: (credential: DecentralizedCredential) => void;
    onShare: (credential: DecentralizedCredential) => void;
}

/**
 * Premium Credential Card organism.
 * Updated to support rich metadata templates and professional status indicators.
 * 
 * Performance: Memoized to prevent unnecessary re-renders.
 */
export const CredentialCard: React.FC<CredentialCardProps> = React.memo(({ 
    credential, 
    onPress, 
    onShare 
}) => {
    const visual = credential.render_metadata.visual;
    const template = credential.render_metadata.template_type || 'NATIONAL_ID';
    const bgColor = visual.background_color || appTheme.colors.primary;
    const textColor = visual.text_color || '#FFFFFF';

    const isExpiringSoon = () => {
        if (!credential.expires_at) return false;
        const expiry = new Date(credential.expires_at).getTime();
        const thirtyDays = 30 * 24 * 60 * 60 * 1000;
        return (expiry - Date.now()) < thirtyDays && (expiry - Date.now()) > 0;
    }

    const normalizedStatus = credential.status?.toLowerCase();
    const isActive = normalizedStatus === 'active';
    const templateLabel = template.replace(/_/g, ' ');

    return (
        <TouchableOpacity 
            activeOpacity={0.9} 
            onPress={() => onPress(credential)} 
            style={[styles.container, isExpiringSoon() && styles.expiringBorder]}
        >
            <LinearGradient
                colors={[bgColor, `${bgColor}CC`]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[
                    styles.card, 
                    template === 'CERTIFICATE' && { height: 220 }
                ]}
            >
                {/* Header Section */}
                <View style={styles.header}>
                    <View style={styles.issuerRow}>
                        {visual.logo_url ? (
                            <Image source={{ uri: visual.logo_url }} style={styles.logo} />
                        ) : (
                            <View style={styles.logoPlaceholder}>
                                <Ionicons name={(visual.icon as any) || 'shield-checkmark'} size={18} color={textColor} />
                            </View>
                        )}
                        <Text style={[styles.issuerName, { color: textColor }]}>
                            {credential.render_metadata.issuer_name.toUpperCase()}
                        </Text>
                    </View>
                    <View style={[styles.templateBadge, { backgroundColor: `${textColor}22` }]}>
                        <Text style={[styles.templateBadgeText, { color: textColor }]}>{templateLabel}</Text>
                    </View>
                </View>

                {/* Body Section */}
                <View style={styles.body}>
                    <Text style={[
                        styles.credTitle, 
                        { color: textColor },
                        template === 'CERTIFICATE' && { fontSize: 24 }
                    ]}>
                        {credential.render_metadata.title}
                    </Text>
                    <Text style={[styles.credType, { color: `${textColor}AA` }]}>
                        {template === 'NATIONAL_ID' ? 'Verified National Identity' : 'Official Digital Document'}
                    </Text>
                </View>

                {/* Footer Section */}
                <View style={styles.footer}>
                    <View>
                        <Text style={[styles.footerLabel, { color: `${textColor}70` }]}>VALID UNTIL</Text>
                        <Text style={[styles.footerValue, { color: textColor }]}>
                            {credential.expires_at ? new Date(credential.expires_at).toLocaleDateString() : 'PERMANENT'}
                        </Text>
                    </View>
                    
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                        <View style={[styles.detailsHint, { backgroundColor: `${textColor}16` }]}>
                            <Ionicons name="eye-outline" size={14} color={textColor} />
                            <Text style={[styles.detailsHintText, { color: textColor }]}>Details</Text>
                        </View>
                        <TouchableOpacity 
                            style={[styles.shareBtn, { backgroundColor: `${textColor}30` }]} 
                            onPress={(e) => {
                                e.stopPropagation();
                                onShare(credential);
                            }}
                            activeOpacity={0.8}
                        >
                            <View style={[styles.shareBtnInner, { backgroundColor: `${textColor}15` }]}>
                                <Ionicons name="qr-code" size={18} color={textColor} />
                            </View>
                            <Text style={[styles.shareText, { color: textColor }]}>Share</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Status Badge */}
                <View style={[
                    styles.statusBadge, 
                    { backgroundColor: isActive ? '#10B981' : '#EF4444' }
                ]}>
                    <Text style={styles.statusText}>{credential.status.toUpperCase()}</Text>
                </View>

                {/* Expiring Alert */}
                {isExpiringSoon() && (
                    <View style={styles.expiringAlert}>
                        <Ionicons name="alert-circle" size={10} color="#FFF" />
                        <Text style={styles.expiringText}>Expiring Soon</Text>
                    </View>
                )}
            </LinearGradient>
            
            {/* Decoration: Ethiopia flag accents for official credentials */}
            {credential.type === 'NATIONAL_ID' && (
                <View style={styles.accentStripContainer}>
                    <View style={[styles.accentStrip, { backgroundColor: '#008855' }]} />
                    <View style={[styles.accentStrip, { backgroundColor: '#ffdd00' }]} />
                    <View style={[styles.accentStrip, { backgroundColor: '#ee1111' }]} />
                </View>
            )}
        </TouchableOpacity>
    );
}, (prevProps, nextProps) => {
    // Custom comparison function for memo
    // Only re-render if credential ID, status, or expires_at changes
    return (
        prevProps.credential.id === nextProps.credential.id &&
        prevProps.credential.status === nextProps.credential.status &&
        prevProps.credential.expires_at === nextProps.credential.expires_at
    );
});

const styles = StyleSheet.create({
    container: {
        marginBottom: 0,
        borderRadius: 24,
        overflow: 'hidden',
        elevation: 6,
        shadowColor: appTheme.colors.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        backgroundColor: '#FFF',
    },
    expiringBorder: {
        borderWidth: 1.5,
        borderColor: '#F59E0B',
    },
    card: {
        height: 190,
        padding: 24,
        justifyContent: 'space-between',
        position: 'relative',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    issuerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    logo: {
        width: 34,
        height: 34,
        borderRadius: 8,
    },
    logoPlaceholder: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: 'rgba(255,255,255,0.15)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    issuerName: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 1,
        maxWidth: 150,
    },
    templateBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 99,
    },
    templateBadgeText: {
        fontSize: 9,
        fontWeight: '800',
        letterSpacing: 0.6,
        textTransform: 'uppercase',
    },
    body: {
        marginTop: 4,
    },
    credTitle: {
        fontSize: 22,
        fontWeight: '800',
        letterSpacing: 0.2,
    },
    credType: {
        fontSize: 12,
        fontWeight: '500',
        marginTop: 6,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
    },
    footerLabel: {
        fontSize: 8,
        fontWeight: '800',
        marginBottom: 4,
        letterSpacing: 0.5,
    },
    footerValue: {
        fontSize: 15,
        fontWeight: '600',
    },
    detailsHint: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        borderRadius: 12,
        paddingHorizontal: 10,
        paddingVertical: 10,
    },
    detailsHintText: {
        fontSize: 12,
        fontWeight: '700',
    },
    shareBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 16,
        gap: 8,
        ...appTheme.shadows.soft,
    },
    shareBtnInner: {
        width: 28,
        height: 28,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    shareText: {
        fontSize: 14,
        fontWeight: '800',
        letterSpacing: 0.3,
    },
    statusBadge: {
        position: 'absolute',
        top: 15,
        right: -30,
        paddingHorizontal: 35,
        paddingVertical: 4,
        transform: [{ rotate: '45deg' }],
    },
    statusText: {
        color: '#FFF',
        fontSize: 9,
        fontWeight: '900',
        textAlign: 'center',
        letterSpacing: 0.5,
    },
    expiringAlert: {
        position: 'absolute',
        bottom: 80,
        right: 20,
        backgroundColor: '#F59E0B',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        gap: 4,
    },
    expiringText: {
        color: '#FFF',
        fontSize: 9,
        fontWeight: '700',
    },
    accentStripContainer: {
        flexDirection: 'row',
        height: 5,
    },
    accentStrip: {
        flex: 1,
    }
});
