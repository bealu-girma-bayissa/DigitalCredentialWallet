import { StyleSheet } from 'react-native';
import { appTheme } from '@/src/constants/design';

export const baseStyles = StyleSheet.create({
    content: {
        paddingHorizontal: appTheme.spacing.screenH,
        paddingTop: appTheme.spacing.xl,
        paddingBottom: 132,
        gap: appTheme.spacing.xl,
    },
    title: {
        fontSize: appTheme.typography.size.titleLg,
        fontWeight: appTheme.typography.weight.heavy,
        fontFamily: appTheme.typography.familyBody,
        color: appTheme.colors.text,
        letterSpacing: -0.5,
    },
    subtitle: {
        marginTop: 4,
        fontSize: appTheme.typography.size.body,
        fontFamily: appTheme.typography.familyBody,
        color: appTheme.colors.textMuted,
    },
    sectionTitle: {
        fontSize: appTheme.typography.size.bodyLg,
        fontWeight: appTheme.typography.weight.bold,
        color: appTheme.colors.text,
        marginBottom: 8,
    },
    stepBadgeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 10,
    },
    stepBadge: {
        width: 28, height: 28, borderRadius: 14,
        backgroundColor: appTheme.colors.primary,
        alignItems: 'center', justifyContent: 'center',
    },
    stepBadgeText: {
        fontSize: appTheme.typography.size.caption,
        fontWeight: appTheme.typography.weight.bold,
        color: '#fff',
    },
    stepLabel: {
        flex: 1,
        fontSize: appTheme.typography.size.bodyLg,
        fontWeight: appTheme.typography.weight.bold,
        fontFamily: appTheme.typography.familyBody,
        color: appTheme.colors.text,
    },
    selectionHelpers: {
        flexDirection: 'row', alignItems: 'center', gap: 6,
        backgroundColor: appTheme.colors.primarySoft,
        paddingHorizontal: 10, paddingVertical: 4,
        borderRadius: appTheme.radius.pill,
    },
    helperText: {
        fontSize: appTheme.typography.size.caption,
        fontWeight: appTheme.typography.weight.bold,
        color: appTheme.colors.primary,
    },
    helperSep: { fontSize: appTheme.typography.size.caption, color: appTheme.colors.primary, opacity: 0.4 },
    claimCount: {
        fontSize: appTheme.typography.size.caption,
        fontFamily: appTheme.typography.familyBody,
        color: appTheme.colors.textSubtle,
        marginBottom: 6,
    },
    errorText: {
        fontSize: appTheme.typography.size.caption,
        fontFamily: appTheme.typography.familyBody,
        color: appTheme.colors.danger,
        marginTop: 4, marginLeft: 4,
    },
    errorBox: {
        flexDirection: 'row', alignItems: 'center', gap: 8,
        backgroundColor: appTheme.colors.dangerSoft,
        borderRadius: appTheme.radius.lg,
        padding: 12, marginBottom: 8,
    },
    errorBoxText: {
        flex: 1,
        fontSize: appTheme.typography.size.body,
        fontFamily: appTheme.typography.familyBody,
        color: appTheme.colors.danger,
    },
    actionRow: { flexDirection: 'row', gap: 10 },
    requestCard: {
        backgroundColor: appTheme.colors.surface,
        borderRadius: appTheme.radius.xl,
        borderWidth: 1,
        borderColor: appTheme.colors.border,
        padding: 14,
        gap: 6,
        ...appTheme.shadows.soft,
    },
    requestTitle: {
        fontSize: appTheme.typography.size.caption,
        fontWeight: appTheme.typography.weight.bold,
        color: appTheme.colors.primary,
        textTransform: 'uppercase',
        letterSpacing: 0.6,
    },
    requestOrg: {
        fontSize: appTheme.typography.size.bodyLg,
        fontWeight: appTheme.typography.weight.bold,
        color: appTheme.colors.text,
    },
    requestPurpose: {
        fontSize: appTheme.typography.size.body,
        color: appTheme.colors.textMuted,
    },
    requestMeta: {
        fontSize: appTheme.typography.size.caption,
        color: appTheme.colors.textSubtle,
    },
});
