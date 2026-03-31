import { Platform, StyleSheet } from 'react-native';
import { appTheme } from '@/src/constants/design';
import { modalStyles } from './styles/modals';

const baseSettingsStyles = StyleSheet.create({
    content: {
        paddingHorizontal: appTheme.spacing.xl,
        paddingTop: Platform.OS === 'ios' ? 50 : 30,
        paddingBottom: 40,
    },
    profileHeader: {
        alignItems: 'center',
        marginBottom: 24,
        backgroundColor: appTheme.colors.surface,
        padding: 16,
        borderRadius: appTheme.radius.xl,
        ...appTheme.shadows.soft,
        borderWidth: 1,
        borderColor: appTheme.colors.border,
        flexDirection: 'row',
    },
    avatarContainer: { position: 'relative' },
    avatar: { width: 64, height: 64, borderRadius: 32, borderWidth: 2, borderColor: appTheme.colors.primarySoft },
    avatarPlaceholder: { width: 64, height: 64, borderRadius: 32, backgroundColor: appTheme.colors.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: appTheme.colors.primarySoft },
    avatarInitial: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
    profileInfo: { flex: 1, marginLeft: 16, gap: 2 },
    profileName: { fontSize: appTheme.typography.size.bodyLg, fontWeight: appTheme.typography.weight.bold, color: appTheme.colors.text },
    profileEmail: { fontSize: appTheme.typography.size.caption, color: appTheme.colors.textSubtle },
    didBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: appTheme.colors.background, paddingHorizontal: 8, paddingVertical: 4, borderRadius: appTheme.radius.pill, marginTop: 6, gap: 4, alignSelf: 'flex-start' },
    didText: { fontSize: 9, color: appTheme.colors.textMuted, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' },
    section: { marginBottom: 20 },
    sectionTitle: { fontSize: appTheme.typography.size.caption, fontWeight: 'bold', color: appTheme.colors.textSubtle, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8, marginLeft: 4 },
    settingsCard: { backgroundColor: appTheme.colors.surface, borderRadius: appTheme.radius.lg, overflow: 'hidden', ...appTheme.shadows.soft, borderWidth: 1, borderColor: appTheme.colors.border },
    settingItem: { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 12 },
    settingIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    settingText: { flex: 1 },
    settingLabel: { fontSize: appTheme.typography.size.body, fontWeight: '600', color: appTheme.colors.text },
    settingSub: { fontSize: 10, color: appTheme.colors.textSubtle, marginTop: 1 },
    divider: { height: 1, backgroundColor: appTheme.colors.border, marginLeft: 60 },
    footer: { alignItems: 'center', marginTop: 8, gap: 4 },
    versionText: { fontSize: 10, color: appTheme.colors.textSubtle, fontWeight: '500' },
    legalText: { fontSize: 10, color: appTheme.colors.primary, fontWeight: '600' },
});

export const styles = {
    ...baseSettingsStyles,
    ...modalStyles,
};
