import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAppTheme } from '../../../hooks/useAppTheme';

interface QuickActionProps {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    onPress: () => void;
    color?: string;
}

export function QuickAction({ icon, label, onPress }: QuickActionProps) {
    const theme = useAppTheme();
    
    return (
        <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
            <View style={[styles.iconBox, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, theme.shadows.soft]}>
                <Ionicons name={icon} size={24} color={theme.colors.text} />
            </View>
            <Text style={[styles.label, { color: theme.colors.textMuted }]}>{label.toUpperCase()}</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 68,
    height: 68,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  label: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
});
