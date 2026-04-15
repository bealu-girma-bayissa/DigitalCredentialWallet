import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAppTheme } from '../../../hooks/useAppTheme';
import type { HolderUser } from '../../../services/auth/holderAuth';

interface ProfileHeaderProps {
  user: HolderUser | null;
  onPress: () => void;
}

export function ProfileHeader({ user, onPress }: ProfileHeaderProps) {
  const theme = useAppTheme();
  const fullName = user?.full_name || user?.name || 'Holder';

  return (
    <TouchableOpacity 
      activeOpacity={0.9}
      onPress={onPress}
      style={[profileStyles.container, theme.shadows.premium]}
    >
      <LinearGradient
        colors={theme.dark ? ['#0F172A', '#020617'] : ['#020B16', '#0B1B2B']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      
      {/* Top row */}
      <View style={profileStyles.topRow}>
        <View style={[profileStyles.iconCircle, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
          <Ionicons name="finger-print" size={24} color="#10B981" />
        </View>
        <View style={[profileStyles.statusBadge, { backgroundColor: theme.dark ? '#78350F' : '#FDE68A' }]}>
            <Text style={[profileStyles.statusText, { color: theme.dark ? '#FDE68A' : '#92400E' }]}>NOT AVAILABLE</Text>
        </View>
      </View>

      {/* Center content */}
      <View style={profileStyles.body}>
        <Text style={profileStyles.label}>HOLDER NAME</Text>
        <Text style={profileStyles.name}>{fullName}</Text>
      </View>

      {/* Footer info */}
      <View style={profileStyles.footer}>
        <View style={{ flex: 1.5 }}>
            <Text style={profileStyles.label}>ADDRESS</Text>
            <View style={[profileStyles.line, { backgroundColor: 'rgba(255, 255, 255, 0.4)' }]} />
        </View>
        <View style={{ flex: 1 }}>
            <Text style={profileStyles.label}>ISSUED</Text>
            <Text style={profileStyles.date}>AUG 2024</Text>
        </View>
      </View>

      {/* Shield Background Pattern Placeholder */}
      <View style={profileStyles.shieldBackplate}>
        <Ionicons name="shield" size={140} color="rgba(255, 255, 255, 0.03)" />
      </View>
    </TouchableOpacity>
  );
}

const profileStyles = StyleSheet.create({
    container: {
        width: '100%',
        height: 220,
        borderRadius: 24,
        overflow: 'hidden',
        padding: 24,
        marginBottom: 32,
        position: 'relative',
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    iconCircle: {
        width: 48,
        height: 48,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    statusText: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 0.5,
    },
    body: {
        marginTop: 32,
    },
    label: {
        fontSize: 10,
        fontWeight: '800',
        color: 'rgba(255, 255, 255, 0.4)',
        letterSpacing: 1,
        marginBottom: 6,
    },
    name: {
        fontSize: 32,
        fontWeight: '800',
        color: '#FFFFFF',
        letterSpacing: -0.5,
    },
    footer: {
        flexDirection: 'row',
        marginTop: 'auto',
        gap: 24,
    },
    line: {
        height: 1,
        marginTop: 4,
        width: '80%',
    },
    date: {
        fontSize: 14,
        fontWeight: '700',
        color: '#FFFFFF',
        marginTop: 2,
    },
    shieldBackplate: {
        position: 'absolute',
        right: -10,
        bottom: -20,
        zIndex: -1,
    }
});
