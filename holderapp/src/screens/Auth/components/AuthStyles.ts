import { appTheme, normalize } from '@/holderapp/src/constants/design';
import { Platform, StyleSheet } from 'react-native';

const isIOS = Platform.OS === 'ios';
const isAndroid = Platform.OS === 'android';

export const authStyles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#04091A' },
    content: {
        flexGrow: 1,
        paddingHorizontal: appTheme.spacing.xl,
        paddingTop: normalize(50),
        paddingBottom: normalize(40),
        alignItems: 'center',
        justifyContent: 'center',
    },
    responsiveWrapper: {
        maxWidth: '100%',
        width: '100%',
    },
    hero: { alignItems: 'center', marginBottom: normalize(40) },
    logoContainer: {
        position: 'relative',
        marginBottom: normalize(24),
    },
    logo: {
        width: normalize(100),
        height: normalize(100),
        zIndex: 1,
    },
    logoDecoration: {
        position: 'absolute',
        width: normalize(140),
        height: normalize(140),
        borderRadius: normalize(70),
        backgroundColor: appTheme.colors.primarySoft,
        top: normalize(-20),
        left: normalize(-20),
        opacity: 0.5,
    },
    appName: {
        fontSize: normalize(28),
        fontWeight: appTheme.typography.weight.heavy,
        fontFamily: appTheme.typography.familyBody,
        color: '#fff',
        textAlign: 'center',
        letterSpacing: -0.5,
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 8,
    },
    taglineRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: normalize(8),
        gap: normalize(12),
    },
    taglineLine: {
        height: 1,
        width: normalize(20),
        backgroundColor: appTheme.colors.borderStrong,
    },
    tagline: {
        fontSize: normalize(13),
        fontFamily: appTheme.typography.familyBody,
        color: 'rgba(255,255,255,0.7)',
        fontWeight: appTheme.typography.weight.medium,
        textTransform: 'uppercase',
        letterSpacing: 2,
    },
    card: {
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        borderRadius: normalize(32),
        padding: normalize(28),
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.15)',
        width: '100%',
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 20 },
                shadowOpacity: 0.3,
                shadowRadius: 40,
            },
            android: {
                elevation: 10,
            },
            default: {}
        }),
    },
    cardHeader: {
        marginBottom: normalize(20),
    },
    cardTitle: {
        fontSize: normalize(24),
        fontWeight: appTheme.typography.weight.bold,
        fontFamily: appTheme.typography.familyBody,
        color: '#fff',
    },
    cardSubtitle: {
        fontSize: normalize(15),
        fontFamily: appTheme.typography.familyBody,
        color: 'rgba(255,255,255,0.6)',
        marginTop: normalize(4),
    },
    form: { gap: normalize(16) },
    fieldGroup: { gap: normalize(6) },
    fieldLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    fieldLabel: {
        fontSize: normalize(12),
        fontWeight: appTheme.typography.weight.semibold,
        fontFamily: appTheme.typography.familyBody,
        color: appTheme.colors.textMuted,
        marginLeft: 4,
    },
    inputRow: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: appTheme.radius.lg,
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        paddingHorizontal: normalize(16),
        height: normalize(56),
        gap: normalize(12),
    },
    inputFocused: {
        borderColor: appTheme.colors.accent,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    inputError: { borderColor: appTheme.colors.danger, backgroundColor: 'rgba(225, 29, 72, 0.1)' },
    input: {
        flex: 1,
        height: '100%',
        fontSize: normalize(15),
        fontFamily: appTheme.typography.familyBody,
        color: '#fff',
        paddingVertical: 0,
    },
    errorText: {
        fontSize: normalize(12),
        color: appTheme.colors.danger,
        marginLeft: 4,
        fontWeight: appTheme.typography.weight.medium,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: normalize(24),
        gap: normalize(8),
    },
    footerText: {
        fontSize: normalize(15),
        fontFamily: appTheme.typography.familyBody,
        color: 'rgba(255,255,255,0.6)',
    },
    footerLink: {
        fontSize: normalize(15),
        fontFamily: appTheme.typography.familyBody,
        color: appTheme.colors.accent,
        fontWeight: appTheme.typography.weight.bold,
    },
    // Modal styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: normalize(20),
    },
    modalContent: {
        backgroundColor: '#04091A',
        borderRadius: normalize(24),
        padding: normalize(24),
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.15)',
        width: '100%',
        maxWidth: normalize(400),
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 20 },
                shadowOpacity: 0.4,
                shadowRadius: 40,
            },
            android: {
                elevation: 15,
            },
            default: {}
        }),
    },
    modalHeader: {
        alignItems: 'center',
        marginBottom: normalize(24),
    },
    modalTitle: {
        fontSize: normalize(20),
        fontWeight: appTheme.typography.weight.bold,
        fontFamily: appTheme.typography.familyBody,
        color: '#fff',
        marginBottom: normalize(8),
    },
    modalSubtitle: {
        fontSize: normalize(14),
        fontFamily: appTheme.typography.familyBody,
        color: 'rgba(255,255,255,0.6)',
        textAlign: 'center',
        lineHeight: normalize(20),
    },
});
