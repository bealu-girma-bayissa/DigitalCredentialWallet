import { StyleSheet } from 'react-native';
import { appTheme, normalize } from '@/src/constants/design';

export const actionStyles = StyleSheet.create({
    actionBtn: {
        backgroundColor: appTheme.colors.primary,
        borderRadius: normalize(24),
        padding: normalize(20),
        marginBottom: normalize(28),
        ...appTheme.shadows.premium,
        width: '100%',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    actionBtnContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    actionIconWrap: {
        width: normalize(48),
        height: normalize(48),
        borderRadius: normalize(16),
        backgroundColor: 'rgba(255, 255, 255, 0.12)',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: normalize(16),
    },
    actionTextWrap: {
        flex: 1,
    },
    actionTitle: {
        color: '#fff',
        fontSize: normalize(18),
        fontWeight: '800',
        letterSpacing: -0.2,
    },
    actionSub: {
        color: 'rgba(255, 255, 255, 0.7)',
        fontSize: normalize(13),
        fontWeight: '600',
        marginTop: 2,
    },
    actionArrow: {
        width: normalize(32),
        height: normalize(32),
        borderRadius: normalize(16),
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    startRow: {
        flexDirection: 'row',
        gap: normalize(12),
        marginBottom: normalize(24),
    },
});

export const statStyles = StyleSheet.create({
    statsRow: {
        flexDirection: 'row',
        flexWrap: 'nowrap',
        gap: normalize(12),
        marginBottom: normalize(24),
        paddingRight: normalize(8),
    },
    card: {
        flex: 1,
        backgroundColor: appTheme.colors.surface,
        borderRadius: normalize(20),
        paddingHorizontal: normalize(12),
        paddingVertical: normalize(16),
        alignItems: 'center',
        justifyContent: 'center',
        ...appTheme.shadows.soft,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.03)',
        minWidth: normalize(100),
    },
    iconWrap: {
        width: normalize(36),
        height: normalize(36),
        borderRadius: normalize(12),
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: normalize(8),
    },
    value: {
        fontSize: normalize(22),
        fontWeight: '800',
        fontFamily: appTheme.typography.familyBody,
        color: appTheme.colors.text,
        letterSpacing: -1,
    },
    label: {
        fontSize: normalize(10),
        fontWeight: '700',
        color: appTheme.colors.textSubtle,
        textTransform: 'uppercase',
        letterSpacing: 1.2,
        marginTop: 2,
    },
});
