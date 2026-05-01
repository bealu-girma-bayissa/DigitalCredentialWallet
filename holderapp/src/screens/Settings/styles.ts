import { appTheme } from '@/holderapp/src/constants/design';
import { Platform, StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
    content: {
        paddingHorizontal: 24,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingBottom: 40,
    },
    topBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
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
    section: {
        marginBottom: 32,
    },
    sectionTitle: {
        fontSize: 11,
        fontWeight: '800',
        color: 'rgba(0,0,0,0.4)',
        textTransform: 'uppercase',
        letterSpacing: 1.2,
        marginBottom: 16,
        marginLeft: 4,
    },
    disconnectBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        paddingVertical: 16,
        marginTop: 16,
        marginBottom: 32,
    },
    disconnectText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#B91C1C',
        letterSpacing: -0.2,
    },
    footer: {
        alignItems: 'center',
        paddingVertical: 12,
    },
    versionText: {
        fontSize: 11,
        color: 'rgba(0,0,0,0.3)',
        fontWeight: '600',
        letterSpacing: 0.3,
    },
});
