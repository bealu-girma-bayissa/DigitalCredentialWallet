import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, Text, View } from 'react-native';
import { appTheme } from '@/src/constants/design';
import { styles } from '../styles';

interface ProfileHeaderProps {
    profile: any;
}

export function ProfileHeader({ profile }: ProfileHeaderProps) {
    return (
        <View style={styles.profileHeader}>
            <View style={styles.avatarContainer}>
                {profile?.photo ? (
                    <Image source={{ uri: profile.photo }} style={styles.avatar} />
                ) : (
                    <View style={styles.avatarPlaceholder}>
                        <Text style={styles.avatarInitial}>
                            {profile?.fullName?.charAt(0).toUpperCase() ?? 'U'}
                        </Text>
                    </View>
                )}
            </View>

            <View style={styles.profileInfo}>
                <Text style={styles.profileName}>{profile?.fullName ?? 'Holder'}</Text>
                <Text style={styles.profileEmail}>FIN: {profile?.fin ?? 'Not available'}</Text>
                <View style={styles.didBadge}>
                    <Ionicons name="card" size={12} color={appTheme.colors.primary} />
                    <Text style={styles.didText} numberOfLines={1}>{profile?.address ?? 'Address unavailable'}</Text>
                </View>
            </View>
        </View>
    );
}
