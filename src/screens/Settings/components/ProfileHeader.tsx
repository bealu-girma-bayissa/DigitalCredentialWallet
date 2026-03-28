import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, Text, View } from 'react-native';
import { appTheme } from '@/src/constants/design';
import type { User } from '../../../services/auth/types';
import { styles } from '../styles';

interface ProfileHeaderProps {
  /** The currently authenticated user (may be null while loading). */
  user: User | null;
}

export function ProfileHeader({ user }: ProfileHeaderProps) {
  const fullName = user?.identity?.full_name ?? 'Holder';
  const initial = fullName.charAt(0).toUpperCase();
  const address = user?.identity?.address ?? 'Address unavailable';
  const email = user?.email ?? 'Not available';

  return (
    <View style={styles.profileHeader}>
      <View style={styles.avatarContainer}>
        {user?.profilePicture ? (
          <Image source={{ uri: user.profilePicture }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarInitial}>{initial}</Text>
          </View>
        )}
      </View>

      <View style={styles.profileInfo}>
        <Text style={styles.profileName}>{fullName}</Text>
        <Text style={styles.profileEmail}>{email}</Text>
        <View style={styles.didBadge}>
          <Ionicons name="card" size={12} color={appTheme.colors.primary} />
          <Text style={styles.didText} numberOfLines={1}>{address}</Text>
        </View>
      </View>
    </View>
  );
}
