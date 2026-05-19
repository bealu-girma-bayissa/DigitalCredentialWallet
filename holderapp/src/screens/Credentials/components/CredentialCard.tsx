import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View, ActivityIndicator } from 'react-native';

import { appTheme } from '@/src/constants/design';
import { DecentralizedCredential } from '@/src/types/credential';

interface CredentialCardProps {
    credential: DecentralizedCredential;
    onPress: (credential: DecentralizedCredential) => void;
    onShare: (credential: DecentralizedCredential) => void;
    onVerify?: (credential: DecentralizedCredential) => void;
}

/**
 * Enhanced Premium Credential Card with modern design
 * Features:
 * - Rich metadata templates
 * - Professional status indicators
 * - Expiry warnings
 * - Quick actions (verify, share)
 * - Smooth animations
 * - Accessibility support
 */
export const CredentialCard: React.FC<CredentialCardProps> = React.memo(({ 
    credential, 
    onPress, 
    onShare,
    onVerify
}) => {
    const visual = credential.render_metadata.visual;
    const template = credential.render_metadata.template_type || 'NATIONAL_ID';
    const bgColor = visual.background_color || appTheme.colors.primary;
    const textColor = visual.text_color || '#FFFFFF';
    const [isVerifying, setIsVerifying] = React.useState(false);

    const isExpiringSoon = () => {
        if (!credential.expires_at) return false;
        const expiry = new Date(credential.expires_at).getTime();
        const thirtyDays = 30 * 24 * 60 * 60 * 1000;
        return (expiry - Date.now()) < thirtyDays && (expiry - Date.now()) > 0;
    };

    const isExpired = () => {
        if (!credential.expires_at) return false;
        return new Date(credential.expires_at) < new Date();
    };

    const getDaysUntilExpiry = () => {
        if (!credential.expires_at) return null;
        return Math.ceil((new Date(credential.expires_at).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    };

    const normalizedStatus = credential.status?.toLowerCase();
    const isActive = normalizedStatus === 'active';
    const templateLabel = template.replace(/_/g, ' ');
    const daysUntilExpiry = getDaysUntilExpiry();

    const handleVerify = async () => {
        setIsVerifying(true);
        try {
            if (onVerify) {
                await onVerify(credential);
            }
        } finally {
            setIsVerifying(false);
        }
    };

    return (
        <TouchableOpacity 
            activeOpacity={0.85} 
            onPress={() => onPress(credential)} 
            style={[
                styles.container, 
                isExpiringSoon() && styles.expiringBorder,
                isExpired() && styles.expiredBorder
            ]}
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
                {/* Overlay for depth */}
                <View style={styles.overlay} />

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
                        <View style={styles.issuerInfo}>
                            <Text style={[styles.issuerName, { color: textColor }]}>
                                {credential.render_metadata.issuer_name.toUpperCase()}
                            </Text>
                            <Text style={[styles.issuerSubtitle, { color: `${textColor}80` }]}>
                                Verified Credential
                            </Text>
                        </View>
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
                    <Text style={[styles.credSubtitle, { color: `${textColor}90` }]}>
                        {credential.render_metadata.description || 'Digital Credential'}
                    </Text>
                </View>

                {/* Footer Section with Status and Actions */}
                <View style={styles.footer}>
                    <View style={styles.statusContainer}>
                        {/* Status Badge */}
                        <View style={[
                            styles.statusBadgeInline,
                            {
                                backgroundColor: isExpired() 
                                    ? `${appTheme.colors.error}30`
                                    : isExpiringSoon()
                                    ? `${appTheme.colors.warning}30`
                                    : `${appTheme.colors.success}30`
                            }
                        ]}>
                            <Ionicons 
                                name={isExpired() ? 'close-circle' : isActive ? 'checkmark-circle' : 'alert-circle'} 
                                size={14} 
                                color={isExpired() ? appTheme.colors.error : isExpiringSoon() ? appTheme.colors.warning : appTheme.colors.success}
                            />
                            <Text style={[
                                styles.statusTextInline,
                                {
                                    color: isExpired() 
                                        ? appTheme.colors.error
                                        : isExpiringSoon()
                                        ? appTheme.colors.warning
                                        : appTheme.colors.success
                                }
                            ]}>
                                {isExpired() ? 'Expired' : isExpiringSoon() ? `${daysUntilExpiry} days left` : 'Active'}
                            </Text>
                        </View>

                        {/* Quick Actions */}
                        <View style={styles.actions}>
                            <TouchableOpacity 
                                style={styles.actionButton}
                                onPress={handleVerify}
                                disabled={isVerifying}
                            >
                                {isVerifying ? (
                                    <ActivityIndicator size="small" color={textColor} />
                                ) : (
                                    <Ionicons name="checkmark-circle-outline" size={16} color={textColor} />
                                )}
                            </TouchableOpacity>
                            <TouchableOpacity 
                                style={styles.actionButton}
                                onPress={() => onShare(credential)}
                            >
                                <Ionicons name="share-social-outline" size={16} color={textColor} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Dates */}
                    <View style={styles.datesRow}>
                        <Text style={[styles.dateText, { color: `${textColor}70` }]}>
                            Issued: {new Date(credential.received_at).toLocaleDateString()}
                        </Text>
                        {credential.expires_at && (
                            <Text style={[styles.dateText, { color: `${textColor}70` }]}>
                                Expires: {new Date(credential.expires_at).toLocaleDateString()}
                            </Text>
                        )}
                    </View>
                </View>

                {/* Status Badge - Rotated Corner */}
                <View style={[
                    styles.statusBadgeCorner, 
                    { backgroundColor: isActive ? '#10B981' : '#EF4444' }
                ]}>
                    <Text style={styles.statusTextCorner}>{(credential.status || 'ACTIVE').toUpperCase()}</Text>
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
        marginBottom: 16,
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
    expiredBorder: {
        borderWidth: 1.5,
        borderColor: appTheme.colors.error,
    },
    card: {
        height: 190,
        padding: 24,
        justifyContent: 'space-between',
        position: 'relative',
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.05)',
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
        flex: 1,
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
    issuerInfo: {
        flex: 1,
    },
    issuerName: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 1,
        maxWidth: 150,
    },
    issuerSubtitle: {
        fontSize: 9,
        fontWeight: '500',
        marginTop: 2,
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
    credSubtitle: {
        fontSize: 12,
        fontWeight: '500',
        marginTop: 6,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
    },
    statusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        flex: 1,
    },
    statusBadgeInline: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 12,
    },
    statusTextInline: {
        fontSize: 11,
        fontWeight: '700',
    },
    actions: {
        flexDirection: 'row',
        gap: 12,
    },
    actionButton: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    datesRow: {
        marginTop: 12,
        gap: 8,
    },
    dateText: {
        fontSize: 10,
        fontWeight: '500',
    },
    statusBadgeCorner: {
        position: 'absolute',
        top: 15,
        right: -30,
        paddingHorizontal: 35,
        paddingVertical: 4,
        transform: [{ rotate: '45deg' }],
    },
    statusTextCorner: {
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
