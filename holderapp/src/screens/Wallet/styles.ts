import { StyleSheet } from 'react-native';
import { appTheme } from '@/holderapp/src/constants/design';

export const styles = StyleSheet.create({
    content: {
        paddingHorizontal: appTheme.spacing.screenH,
        paddingTop: appTheme.spacing.xl,
        paddingBottom: 132,
        gap: appTheme.spacing.xl,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    headerLogo: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: appTheme.colors.primarySoft,
    },
    title: {
        fontSize: appTheme.typography.size.titleLg,
        fontWeight: appTheme.typography.weight.bold,
        color: appTheme.colors.text,
        fontFamily: appTheme.typography.familyBody,
    },
    subtitle: {
        marginTop: 4,
        fontSize: appTheme.typography.size.body,
        color: appTheme.colors.textMuted,
        fontFamily: appTheme.typography.familyBody,
    },
    sectionHeader: {
        marginBottom: appTheme.spacing.sm,
    },
    sectionTitle: {
        fontSize: appTheme.typography.size.title,
        fontWeight: appTheme.typography.weight.bold,
        color: appTheme.colors.text,
        fontFamily: appTheme.typography.familyBody,
    },
    sectionSubtitle: {
        marginTop: 4,
        fontSize: appTheme.typography.size.caption,
        color: appTheme.colors.textSubtle,
        fontFamily: appTheme.typography.familyBody,
    },
    listCard: {
        backgroundColor: appTheme.colors.surface,
        borderRadius: appTheme.radius.xl,
        borderWidth: 1,
        borderColor: appTheme.colors.border,
        overflow: 'hidden',
        ...appTheme.shadows.soft,
    },
    rowBorder: {
        borderBottomWidth: 1,
        borderBottomColor: appTheme.colors.border,
    },
    actions: {
        flexDirection: 'row',
        gap: 10,
    },
    actionButton: {
        flex: 1,
    },
    activityRow: {
        paddingHorizontal: appTheme.spacing.lg,
        paddingVertical: appTheme.spacing.md,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 10,
    },
    activityInfo: {
        flex: 1,
    },
    activityMeta: {
        alignItems: 'center',
        gap: 8,
    },
    activityTitle: {
        fontSize: appTheme.typography.size.body,
        color: appTheme.colors.text,
        fontWeight: appTheme.typography.weight.semibold,
        fontFamily: appTheme.typography.familyBody,
    },
    activityDate: {
        marginTop: 2,
        fontSize: appTheme.typography.size.caption,
        color: appTheme.colors.textSubtle,
        fontFamily: appTheme.typography.familyBody,
    },
    qrImage: {
        width: 62,
        height: 62,
        borderRadius: 6,
        backgroundColor: '#ffffff',
    },
    messageRow: {
        paddingHorizontal: appTheme.spacing.lg,
        paddingVertical: appTheme.spacing.md,
    },
    emptyText: {
        fontSize: appTheme.typography.size.body,
        color: appTheme.colors.textSubtle,
        fontFamily: appTheme.typography.familyBody,
    },
    errorText: {
        fontSize: appTheme.typography.size.body,
        color: appTheme.colors.danger,
        fontFamily: appTheme.typography.familyBody,
    },
});
