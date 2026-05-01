import { appTheme } from '@/holderapp/src/constants/design';
import { StyleSheet } from 'react-native';

export const listStyles = StyleSheet.create({
    skeletonList: { gap: 10 },
    credentialList: { gap: 10 },
    credCard: {
        backgroundColor: appTheme.colors.surface,
        borderRadius: appTheme.radius.xl,
        borderWidth: 1.5,
        borderColor: appTheme.colors.border,
        padding: 14,
        gap: 4,
        ...appTheme.shadows.soft,
    },
    credCardSelected: { borderColor: appTheme.colors.primary, backgroundColor: appTheme.colors.primarySoft },
    credCardDisabled: { opacity: 0.45 },
    credCardInner: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    credIconWrap: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: appTheme.colors.primarySoft,
        alignItems: 'center', justifyContent: 'center',
    },
    credInfo: { flex: 1, gap: 2 },
    credType: {
        fontSize: appTheme.typography.size.bodyMd,
        fontWeight: appTheme.typography.weight.semibold,
        fontFamily: appTheme.typography.familyBody,
        color: appTheme.colors.text,
    },
    credIssuer: {
        fontSize: appTheme.typography.size.caption,
        fontFamily: appTheme.typography.familyBody,
        color: appTheme.colors.textSubtle,
    },
    notShareableText: {
        fontSize: appTheme.typography.size.caption,
        fontFamily: appTheme.typography.familyBody,
        color: appTheme.colors.danger,
        marginTop: 2,
    },
    claimList: { gap: 8 },
    claimRow: {
        flexDirection: 'row', alignItems: 'center',
        padding: 13, borderRadius: appTheme.radius.lg,
        borderWidth: 1.5, gap: 12,
    },
    claimRowChecked: { backgroundColor: appTheme.colors.primarySoft, borderColor: appTheme.colors.primary },
    claimRowUnchecked: { backgroundColor: appTheme.colors.surface, borderColor: appTheme.colors.border },
    claimRowDisabled: { opacity: 0.9 },
    checkbox: {
        width: 22, height: 22, borderRadius: 6,
        borderWidth: 2, borderColor: appTheme.colors.primary,
        alignItems: 'center', justifyContent: 'center',
    },
    checkboxChecked: { backgroundColor: appTheme.colors.primary },
    claimTextWrap: { flex: 1 },
    claimHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
    },
    claimKey: {
        fontSize: appTheme.typography.size.body,
        fontWeight: appTheme.typography.weight.semibold,
        fontFamily: appTheme.typography.familyBody,
        color: appTheme.colors.text,
    },
    requiredTag: {
        fontSize: appTheme.typography.size.caption,
        fontWeight: appTheme.typography.weight.bold,
        color: appTheme.colors.primary,
    },
    claimValue: {
        fontSize: appTheme.typography.size.caption,
        fontFamily: appTheme.typography.familyBody,
        color: appTheme.colors.textMuted,
        marginTop: 1,
    },
});
