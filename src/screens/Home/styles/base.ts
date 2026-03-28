import { Platform, StyleSheet } from 'react-native';
import { appTheme, normalize } from '@/src/constants/design';

export const baseStyles = StyleSheet.create({
    scrollContent: {
        paddingHorizontal: appTheme.spacing.xl,
        paddingTop: Platform.OS === 'ios' ? 50 : 30,
        paddingBottom: normalize(40),
        alignItems: 'center',
    },
    responsiveWrapper: {
        maxWidth: '100%',
        width: '100%',
    },
    header: {
        marginBottom: normalize(20),
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: normalize(16),
        flexWrap: 'wrap',
        marginBottom: normalize(16),
    },
    greetingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: normalize(12),
    },
    headerLogo: {
        width: normalize(40),
        height: normalize(40),
        borderRadius: normalize(8),
    },
    greetingText: {
        fontSize: normalize(12),
        color: appTheme.colors.textSubtle,
        fontFamily: appTheme.typography.familyBody,
        lineHeight: normalize(14),
    },
    userNameText: {
        fontSize: normalize(24),
        fontWeight: appTheme.typography.weight.heavy,
        color: appTheme.colors.text,
        fontFamily: appTheme.typography.familyHeading,
        lineHeight: normalize(28),
    },
    profileBtn: {
        position: 'relative',
    },
    profileImg: {
        width: normalize(44),
        height: normalize(44),
        borderRadius: normalize(22),
        borderWidth: 2,
        borderColor: appTheme.colors.primarySoft,
    },
    profilePlaceholder: {
        width: normalize(44),
        height: normalize(44),
        borderRadius: normalize(22),
        backgroundColor: appTheme.colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    profileInitial: {
        color: '#fff',
        fontSize: normalize(18),
        fontWeight: 'bold',
    },
    onlineDot: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: normalize(12),
        height: normalize(12),
        borderRadius: normalize(6),
        backgroundColor: appTheme.colors.success,
        borderWidth: 2,
        borderColor: '#fff',
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: normalize(12),
    },
    sectionTitle: {
        fontSize: normalize(18),
        fontWeight: appTheme.typography.weight.bold,
        color: appTheme.colors.text,
    },
    seeAllBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    seeAllText: {
        fontSize: normalize(14),
        color: appTheme.colors.primary,
        fontWeight: 'bold',
    },
});
