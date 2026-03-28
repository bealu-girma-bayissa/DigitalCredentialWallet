import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Switch, Text, TouchableOpacity, View } from 'react-native';
import { appTheme } from '@/src/constants/design';
import { styles } from '../styles';

interface SettingItemProps {
    icon: any;
    iconBg: string;
    iconColor: string;
    label: string;
    subtitle: string;
    onPress?: () => void;
    showSwitch?: boolean;
    switchValue?: boolean;
    onSwitchChange?: (val: boolean) => void;
    showChevron?: boolean;
    textColor?: string;
}

export function SettingItem({
    icon, iconBg, iconColor, label, subtitle, onPress,
    showSwitch, switchValue, onSwitchChange, showChevron, textColor
}: SettingItemProps) {
    const Content = (
        <View style={styles.settingItem}>
            <View style={[styles.settingIcon, { backgroundColor: iconBg }]}>
                <Ionicons name={icon} size={20} color={iconColor} />
            </View>
            <View style={styles.settingText}>
                <Text style={[styles.settingLabel, textColor ? { color: textColor } : null]}>{label}</Text>
                <Text style={styles.settingSub}>{subtitle}</Text>
            </View>
            {showSwitch && (
                <Switch
                    value={switchValue}
                    onValueChange={onSwitchChange}
                    trackColor={{ false: '#D1D5DB', true: appTheme.colors.primary }}
                />
            )}
            {showChevron && <Ionicons name="chevron-forward" size={20} color={textColor || appTheme.colors.textSubtle} />}
        </View>
    );

    if (onPress) {
        return <TouchableOpacity onPress={onPress} activeOpacity={0.7}>{Content}</TouchableOpacity>;
    }

    return Content;
}
