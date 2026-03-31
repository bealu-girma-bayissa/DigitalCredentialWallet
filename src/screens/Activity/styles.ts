import { Platform, StyleSheet } from 'react-native';
import { appTheme } from '@/src/constants/design';

export const styles = StyleSheet.create({
    content: {
        paddingHorizontal: appTheme.spacing.xl,
        paddingTop: Platform.OS === 'ios' ? 50 : 30,
        paddingBottom: 40,
    },
    header: {
        marginBottom: 20,
    },
    headerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    headerIconWrap: {
        width: 48,
        height: 48,
        borderRadius: 14,
        backgroundColor: appTheme.colors.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
        ...appTheme.shadows.soft,
    },
    title: {
        fontSize: appTheme.typography.size.title,
        fontWeight: appTheme.typography.weight.heavy,
        color: appTheme.colors.text,
    },
    subtitle: {
        fontSize: appTheme.typography.size.caption,
        color: appTheme.colors.textSubtle,
        marginTop: 1,
    },
    filterScroll: {
        marginBottom: 16,
    },
    filterContent: {
        gap: 8,
        paddingRight: 16,
    },
    chip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: appTheme.radius.pill,
        backgroundColor: appTheme.colors.surface,
        borderWidth: 1.5,
        borderColor: appTheme.colors.border,
        ...appTheme.shadows.soft,
    },
    chipActive: {
        backgroundColor: appTheme.colors.primary,
        borderColor: appTheme.colors.primary,
    },
    chipText: {
        fontSize: appTheme.typography.size.caption,
        fontWeight: 'bold',
        color: appTheme.colors.textMuted,
    },
    chipTextActive: {
        color: '#fff',
    },
    skeletonList: { gap: 12 },
    timeline: { gap: 0 },
    timelineRow: { flexDirection: 'row', gap: 16 },
    timelineLeft: { alignItems: 'center', width: 48 },
    iconCircle: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        ...appTheme.shadows.soft,
        backgroundColor: appTheme.colors.surface,
    },
    connector: {
        width: 2,
        flex: 1,
        minHeight: 20,
        backgroundColor: appTheme.colors.borderStrong,
        opacity: 0.5,
    },
    activityCard: {
        flex: 1,
        backgroundColor: appTheme.colors.surface,
        borderRadius: appTheme.radius.lg,
        borderWidth: 1,
        borderColor: appTheme.colors.border,
        padding: 16,
        marginBottom: 20,
        gap: 8,
        ...appTheme.shadows.soft,
    },
    cardTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: 12,
    },
    activityTitle: {
        flex: 1,
        fontSize: appTheme.typography.size.bodyMd,
        fontWeight: 'bold',
        color: appTheme.colors.text,
    },
    typeBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    typeBadgeText: {
        fontSize: 9,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
    activityDesc: {
        fontSize: appTheme.typography.size.body,
        color: appTheme.colors.textMuted,
        lineHeight: 20,
    },
    cardFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 4,
    },
    activityTime: {
        fontSize: 11,
        color: appTheme.colors.textSubtle,
        fontWeight: '500',
    },
});
