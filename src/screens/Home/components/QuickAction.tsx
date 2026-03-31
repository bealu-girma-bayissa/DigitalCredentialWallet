import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { appTheme, normalize } from '@/src/constants/design';

interface QuickActionProps {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    onPress: () => void;
    color?: string;
}

export function QuickAction({ icon, label, onPress, color = appTheme.colors.primary }: QuickActionProps) {
    return (
        <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.8}>
            <View style={[styles.iconWrap, { backgroundColor: color }]}>
                <Ionicons name={icon} size={28} color="#fff" />
            </View>
            <Text style={styles.label}>{label}</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flex: 1,
  },
  iconWrap: {
    width: normalize(60),
    height: normalize(60),
    borderRadius: normalize(20),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: normalize(8),
  },
  label: {
    fontSize: normalize(12),
    fontWeight: '700',
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyBody,
    letterSpacing: 0.2,
    marginTop: normalize(2),
  },
});
