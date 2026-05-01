import { appTheme, normalize } from '@/holderapp/src/constants/design';
import { StyleSheet } from 'react-native';

export const actionStyles = StyleSheet.create({
    actionBtn: {
        backgroundColor: appTheme.colors.primary,
        borderRadius: normalize(28),
        padding: normalize(24),
        marginBottom: normalize(32),
        ...appTheme.shadows.premium,
        width: '100%',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.12)',
    },
    actionBtnContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    actionIconWrap: {
        width: normalize(56),
        height: normalize(56),
        borderRadius: normalize(18),
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: normalize(18),
    },
    actionTextWrap: {
        flex: 1,
    },
    actionTitle: {
        color: '#fff',
        fontSize: normalize(20),
        fontWeight: '900',
        letterSpacing: -0.4,
    },
    actionSub: {
        color: 'rgba(255, 255, 255, 0.75)',
        fontSize: normalize(14),
        fontWeight: '600',
        marginTop: 4,
    },
    actionArrow: {
        width: normalize(36),
        height: normalize(36),
        borderRadius: normalize(18),
        backgroundColor: 'rgba(255, 255, 255, 0.12)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    startRow: {
        flexDirection: 'row',
        gap: normalize(14),
        marginBottom: normalize(28),
    },
});

export const statStyles = StyleSheet.create({
    statsRow: {
        flexDirection: 'row',
        flexWrap: 'nowrap',
        gap: normalize(14),
        marginBottom: normalize(28),
        paddingRight: normalize(8),
    },
    card: {
        flex: 1,
        backgroundColor: appTheme.colors.surface,
        borderRadius: normalize(24),
        paddingHorizontal: normalize(14),
        paddingVertical: normalize(20),
        alignItems: 'center',
        justifyContent: 'center',
        ...appTheme.shadows.soft,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.04)',
        minWidth: normalize(110),
    },
    iconWrap: {
        width: normalize(44),
        height: normalize(44),
        borderRadius: normalize(14),
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: normalize(10),
        ...appTheme.shadows.inner,
    },
    value: {
        fontSize: normalize(26),
        fontWeight: '900',
        fontFamily: appTheme.typography.familyBody,
        color: appTheme.colors.text,
        letterSpacing: -1.2,
    },
    label: {
        fontSize: normalize(11),
        fontWeight: '800',
        color: appTheme.colors.textSubtle,
        textTransform: 'uppercase',
        letterSpacing: 1.4,
        marginTop: 3,
    },
});
