import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, View } from 'react-native';
import { normalize } from '@/src/constants/design';
import { statStyles } from '../styles';

interface StatCardProps {
    label: string;
    value: number;
    iconName: keyof typeof Ionicons.glyphMap;
    iconColor: string;
    bgColor: string;
}

export function StatCard({ label, value, iconName, iconColor, bgColor }: StatCardProps) {
    return (
        <View style={statStyles.card}>
            <View style={[statStyles.iconWrap, { backgroundColor: bgColor }]}>
                <Ionicons name={iconName} size={normalize(18)} color={iconColor} />
            </View>
            <View style={statStyles.textWrap}>
                <Text style={statStyles.value}>{value}</Text>
                <Text style={statStyles.label} numberOfLines={1}>{label}</Text>
            </View>
        </View>
    );
}
