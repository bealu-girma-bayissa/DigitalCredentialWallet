import { appTheme } from '@/holderapp/src/constants/design';
import { Platform, StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
    content: {
        paddingHorizontal: 0,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingBottom: 40,
    },
    topBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        marginBottom: 32,
    },
    headerAvatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: appTheme.colors.surfaceSubtle,
    },
    avatarPlaceholder: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        letterSpacing: -0.5,
    },
    pageHeader: {
        paddingHorizontal: 24,
        marginBottom: 32,
    },
    title: {
        fontSize: 32,
        fontWeight: '800',
        letterSpacing: -1,
    },
    subtitle: {
        fontSize: 15,
        marginTop: 6,
        fontWeight: '500',
    },
    tabContainer: {
        flexDirection: 'row',
        paddingHorizontal: 24,
        gap: 24,
        marginBottom: 24,
        borderBottomWidth: 1,
    },
    tab: {
        paddingBottom: 12,
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    tabText: {
        fontSize: 13,
        fontWeight: '800',
        letterSpacing: 0.5,
    },
    filterScroll: {
        marginBottom: 32,
    },
    filterContent: {
        paddingHorizontal: 24,
        gap: 12,
    },
    chip: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: appTheme.radius.pill,
        borderWidth: 1,
    },
    chipText: {
        fontSize: 11,
        fontWeight: '800',
        letterSpacing: 0.5,
    },
    timeline: {
        paddingLeft: 0,
    },
    skeletonList: {
        paddingHorizontal: 24,
        gap: 16,
    },
    requestItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        marginHorizontal: 24,
        marginBottom: 14,
        borderRadius: appTheme.radius.xl,
        borderWidth: 1,
        gap: 16,
    },
    requestIcon: {
        width: 44,
        height: 44,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    requestTitle: {
        fontSize: 16,
        fontWeight: '700',
        letterSpacing: -0.2,
        marginBottom: 4,
    },
    requestStatus: {
        fontSize: 13,
        marginTop: 2,
    },
    requestTime: {
        fontSize: 12,
        marginTop: 4,
    },
});
