import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../../../hooks/useAppTheme';

interface StatCardProps {
    label: string;
    value: number | string;
    iconName: keyof typeof Ionicons.glyphMap;
    iconColor: string;
    bgColor: string;
    textColor?: string;
}

export function StatCard({ label, value, iconName, iconColor, bgColor, textColor }: StatCardProps) {
    const theme = useAppTheme();
    
    return (
        <View style={[statStyles.container, { backgroundColor: bgColor }]}>
            <View style={[statStyles.iconCircle, { backgroundColor: 'rgba(255,255,255,0.7)' }]}>
                <Ionicons name={iconName} size={18} color={iconColor} />
            </View>
            <Text style={[statStyles.value, { color: textColor || theme.colors.text }]}>
                {typeof value === 'number' && value < 10 ? `0${value}` : value}
            </Text>
            <Text style={[statStyles.label, { color: textColor || theme.colors.textMuted }]}>{label}</Text>
        </View>
    );
}

const statStyles = StyleSheet.create({
    container: {
        flex: 1,
        borderRadius: 20,
        paddingVertical: 20,
        paddingHorizontal: 16,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    iconCircle: {
        width: 36,
        height: 36,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    value: {
        fontSize: 28,
        fontWeight: '800',
        letterSpacing: -1,
    },
    label: {
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 0.3,
    },
});
