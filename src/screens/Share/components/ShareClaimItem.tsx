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
}

export function ShareClaimItem({ claimKey, value, isChecked, onToggle }: Props) {
    return (
        <TouchableOpacity
            style={[styles.claimRow, isChecked ? styles.claimRowChecked : styles.claimRowUnchecked]}
            activeOpacity={0.8}
            onPress={() => onToggle(claimKey)}
        >
            <View style={[styles.checkbox, isChecked && styles.checkboxChecked]}>
                {isChecked && <Ionicons name="checkmark" size={13} color="#fff" />}
            </View>
            <View style={styles.claimTextWrap}>
                <Text style={styles.claimKey}>{humanizeKey(claimKey)}</Text>
                <Text style={styles.claimValue} numberOfLines={1}>{formatClaimValue(value)}</Text>
            </View>
        </TouchableOpacity>
    );
}
