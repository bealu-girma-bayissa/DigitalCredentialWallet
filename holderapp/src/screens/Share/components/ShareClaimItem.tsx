import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { formatClaimValue, humanizeKey } from '../../../utils/uiHelpers';
import { styles } from '../styles';

interface Props {
    claimKey: string;
    value: any;
    isChecked: boolean;
    onToggle: (key: string) => void;
    isRequired?: boolean;
    disabled?: boolean;
}

export function ShareClaimItem({
    claimKey,
    value,
    isChecked,
    onToggle,
    isRequired = false,
    disabled = false,
}: Props) {
    return (
        <TouchableOpacity
            style={[
                styles.claimRow,
                isChecked ? styles.claimRowChecked : styles.claimRowUnchecked,
                disabled && styles.claimRowDisabled,
            ]}
            activeOpacity={disabled ? 1 : 0.8}
            onPress={() => onToggle(claimKey)}
            disabled={disabled}
        >
            <View style={[styles.checkbox, isChecked && styles.checkboxChecked]}>
                {isChecked && <Ionicons name="checkmark" size={13} color="#fff" />}
            </View>
            <View style={styles.claimTextWrap}>
                <View style={styles.claimHeaderRow}>
                    <Text style={styles.claimKey}>{humanizeKey(claimKey)}</Text>
                    {isRequired && <Text style={styles.requiredTag}>Required</Text>}
                </View>
                <Text style={styles.claimValue} numberOfLines={1}>{formatClaimValue(value)}</Text>
            </View>
        </TouchableOpacity>
    );
}
