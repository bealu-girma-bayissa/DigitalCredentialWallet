import { StyleSheet } from 'react-native';
import { appTheme } from '@/holderapp/src/constants/design';

export const modalStyles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(13, 27, 42, 0.55)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: appTheme.colors.background,
        borderTopLeftRadius: appTheme.radius.xl,
        borderTopRightRadius: appTheme.radius.xl,
        padding: appTheme.spacing.xl,
        paddingBottom: 40,
        ...appTheme.shadows.premium,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: appTheme.spacing.lg,
    },
    modalTitle: {
        fontSize: appTheme.typography.size.title,
        fontWeight: appTheme.typography.weight.bold,
        color: appTheme.colors.text,
        fontFamily: appTheme.typography.familyBody,
    },
    modalBody: {
        marginBottom: appTheme.spacing.xl,
        gap: appTheme.spacing.lg
    },
    passwordInputWrapper: {
        backgroundColor: appTheme.colors.surface,
        borderRadius: appTheme.radius.lg,
        borderWidth: 1.5,
        borderColor: appTheme.colors.border,
        paddingHorizontal: appTheme.spacing.lg,
        minHeight: 54,
        justifyContent: 'center',
        flexDirection: 'row',
        alignItems: 'center',
        ...appTheme.shadows.soft,
    },
    passwordInput: {
        flex: 1,
        fontSize: appTheme.typography.size.bodyLg,
        color: appTheme.colors.text,
        fontFamily: appTheme.typography.familyBody,
        paddingVertical: appTheme.spacing.md,
    },
    modalFooter: {
        flexDirection: 'row',
        gap: 10
    },
});
