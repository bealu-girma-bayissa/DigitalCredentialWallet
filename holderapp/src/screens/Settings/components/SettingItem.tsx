import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { useAppTheme } from '../../../hooks/useAppTheme';

interface SettingItemProps {
    icon: any;
    label: string;
    subtitle?: string;
    onPress?: () => void;
    showSwitch?: boolean;
    switchValue?: boolean;
    onSwitchChange?: (val: boolean) => void;
    showChevron?: boolean;
    textColor?: string;
    iconColor?: string;
    iconBg?: string;
    rightText?: string;
}

export function SettingItem({
    icon, label, subtitle, onPress,
    showSwitch, switchValue, onSwitchChange, showChevron, textColor, iconColor, iconBg, rightText
}: SettingItemProps) {
    const theme = useAppTheme();

    const Content = (
        <View style={[itemStyles.container, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
            <View style={[itemStyles.iconBox, { backgroundColor: iconBg || theme.colors.surfaceSubtle }]}>
                <Ionicons name={icon} size={22} color={iconColor || theme.colors.text} />
            </View>
            <View style={itemStyles.textWrap}>
                <Text style={[itemStyles.label, { color: textColor || theme.colors.text }]}>{label}</Text>
                {subtitle && <Text style={[itemStyles.subtitle, { color: theme.colors.textSubtle }]}>{subtitle}</Text>}
            </View>
            
            {rightText && (
                <Text style={[itemStyles.rightText, { color: theme.colors.textMuted }]}>{rightText}</Text>
            )}

            {showSwitch && (
                <Switch
                    value={switchValue}
                    onValueChange={onSwitchChange}
                    trackColor={{ false: theme.colors.borderStrong, true: theme.colors.success }}
                    thumbColor="#FFFFFF"
                />
            )}
            {showChevron && <Ionicons name="chevron-forward" size={18} color={textColor || theme.colors.textSubtle} />}
        </View>
    );

    if (onPress) {
        return <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={itemStyles.touchable}>{Content}</TouchableOpacity>;
    }

    return <View style={itemStyles.touchable}>{Content}</View>;
}

const itemStyles = StyleSheet.create({
    touchable: {
        marginBottom: 12,
    },
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        paddingLeft: 20,
        borderRadius: 20,
        minHeight: 80,
        borderWidth: 1,
    },
    iconBox: {
        width: 48,
        height: 48,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    textWrap: {
        flex: 1,
    },
    label: {
        fontSize: 16,
        fontWeight: '700',
        letterSpacing: -0.2,
    },
    subtitle: {
        fontSize: 12,
        marginTop: 2,
    },
    rightText: {
        fontSize: 14,
        fontWeight: '500',
        marginRight: 8,
    }
});
