import { Platform, StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
    content: {
        paddingHorizontal: 0, // Timeline card has its own padding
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
        backgroundColor: '#F1F5F9',
    },
    avatarPlaceholder: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#F1F5F9',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.05)',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0F172A',
        letterSpacing: -0.5,
    },
    notificationBtn: {
        width: 44,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    pageHeader: {
        paddingHorizontal: 24,
        marginBottom: 32,
    },
    title: {
        fontSize: 32,
        fontWeight: '800',
        color: '#0F172A',
        letterSpacing: -1,
    },
    subtitle: {
        fontSize: 15,
        color: '#6366F1',
        marginTop: 6,
        fontWeight: '500',
    },
    tabContainer: {
        flexDirection: 'row',
        paddingHorizontal: 24,
        gap: 24,
        marginBottom: 24,
        borderBottomWidth: 1,
        borderBottomColor: '#E2E8F0',
    },
    tab: {
        paddingBottom: 12,
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    tabActive: {
        borderBottomColor: '#0F172A',
    },
    tabText: {
        fontSize: 13,
        fontWeight: '800',
        color: 'rgba(0,0,0,0.4)',
        letterSpacing: 0.5,
    },
    tabTextActive: {
        color: '#0F172A',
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
        borderRadius: 20,
        backgroundColor: '#F1F5F9',
    },
    chipActive: {
        backgroundColor: '#000000',
    },
    chipText: {
        fontSize: 11,
        fontWeight: '800',
        color: '#334155',
        letterSpacing: 0.5,
    },
    chipTextActive: {
        color: '#FFFFFF',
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
        marginBottom: 12,
        borderRadius: 16,
        borderWidth: 1,
        gap: 14,
    },
    requestIcon: {
        width: 40,
        height: 40,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    requestTitle: {
        fontSize: 15,
        fontWeight: '700',
        letterSpacing: -0.2,
    },
    requestStatus: {
        fontSize: 12,
        fontWeight: '600',
        marginTop: 4,
    },
    requestTime: {
        fontSize: 11,
        fontWeight: '500',
        marginTop: 2,
    },
});
