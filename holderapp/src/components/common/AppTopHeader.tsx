import { appTheme } from '@/holderapp/src/constants/design';
import { useAppTheme } from '@/holderapp/src/hooks/useAppTheme';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface AppTopHeaderProps {
    avatarUri?: string;
    onPressAvatar?: () => void;
    onPressNotification?: () => void;
    showNotificationDot?: boolean;
    title?: string;
}

export default function AppTopHeader({
    avatarUri,
    onPressAvatar,
    onPressNotification,
    showNotificationDot = true,
    title = 'Sovereign Vault',
}: AppTopHeaderProps) {
    const theme = useAppTheme();

    return (
        <View style={styles.container}>
            <TouchableOpacity
                onPress={onPressAvatar}
                activeOpacity={0.8}
                disabled={!onPressAvatar}
                style={styles.sideButton}
            >
                {avatarUri ? (
                    <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
                ) : (
                    <View style={[styles.avatarPlaceholder, { backgroundColor: theme.colors.surfaceSubtle, borderColor: theme.colors.border }]}>
                        <Ionicons name="person" size={20} color={theme.colors.primary} />
                    </View>
                )}
            </TouchableOpacity>

            <View style={[styles.brandPill, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}> 
                <View style={[styles.brandIconWrap, { backgroundColor: theme.colors.primarySoft }]}>
                    <Ionicons name="shield-checkmark" size={14} color={theme.colors.primary} />
                </View>
                <Text style={[styles.title, { color: theme.colors.text }]} numberOfLines={1}>
                    {title}
                </Text>
            </View>

            <TouchableOpacity
                onPress={onPressNotification}
                activeOpacity={0.8}
                disabled={!onPressNotification}
                style={[styles.sideButton, styles.notificationButton, { backgroundColor: theme.colors.surfaceSubtle, borderColor: theme.colors.border }]}
            >
                <Ionicons name="notifications-outline" size={20} color={theme.colors.text} />
                {showNotificationDot ? <View style={[styles.dot, { borderColor: theme.colors.surfaceSubtle }]} /> : null}
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    sideButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarImage: {
        width: 44,
        height: 44,
        borderRadius: 22,
    },
    avatarPlaceholder: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
    },
    brandPill: {
        flex: 1,
        marginHorizontal: 12,
        borderRadius: appTheme.radius.pill,
        borderWidth: 1,
        height: 44,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 12,
        gap: 8,
    },
    brandIconWrap: {
        width: 24,
        height: 24,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        fontSize: 15,
        fontWeight: '800',
        letterSpacing: -0.2,
    },
    notificationButton: {
        borderWidth: 1,
        position: 'relative',
    },
    dot: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 9,
        height: 9,
        borderRadius: 4.5,
        backgroundColor: '#EF4444',
        borderWidth: 1.5,
    },
});