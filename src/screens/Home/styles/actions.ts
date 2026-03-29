import { StyleSheet } from 'react-native';
import { appTheme, normalize } from '@/src/constants/design';

export const actionStyles = StyleSheet.create({
    actionBtn: {
        backgroundColor: appTheme.colors.primary,
        borderRadius: appTheme.radius.lg,
        padding: normalize(16),
        marginBottom: normalize(24),
        ...appTheme.shadow.soft,
        width: '100%',
    },
    actionBtnContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: normalize(12),
    },
    actionIconWrap: {
        width: normalize(40),
        height: normalize(40),
        borderRadius: normalize(20),
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    actionTextWrap: {
        flex: 1,
    },
    actionTitle: {
        color: '#fff',
        fontSize: normalize(16),
        fontWeight: 'bold',
    },
    actionSub: {
        color: 'rgba(255, 255, 255, 0.8)',
        fontSize: normalize(12),
    },
    actionArrow: {
        width: normalize(32),
        height: normalize(32),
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
        borderRadius: appTheme.radius.lg,
        padding: normalize(10),
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: normalize(6),
        ...appTheme.shadow.soft,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.02)',
        minHeight: normalize(80),
    },
    iconWrap: {
        width: normalize(32), height: normalize(32), borderRadius: normalize(10),
        alignItems: 'center', justifyContent: 'center',
    },
    value: {
        fontSize: normalize(18),
        fontWeight: appTheme.typography.weight.heavy,
        fontFamily: appTheme.typography.familyHeading,
        color: appTheme.colors.text,
        lineHeight: normalize(22),
    },
    label: {
        fontSize: normalize(9),
        fontFamily: appTheme.typography.familyBody,
        color: appTheme.colors.textSubtle,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginTop: 1,
    },
});
