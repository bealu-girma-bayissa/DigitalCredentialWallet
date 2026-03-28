import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import type { Credential } from '../../../services/api/types';
import { isShareable } from '../../../utils/uiHelpers';
import { Badge } from '../../../components/common';
import { appTheme } from '@/src/constants/design';
import { styles } from '../styles';

interface Props {
    credential: Credential;
    isSelected: boolean;
    onSelect: (cred: Credential) => void;
}

export function ShareCredentialItem({ credential, isSelected, onSelect }: Props) {
    const shareable = isShareable(credential.status);
    return (
        <TouchableOpacity
            style={[styles.credCard, isSelected && styles.credCardSelected, !shareable && styles.credCardDisabled]}
            activeOpacity={shareable ? 0.82 : 1}
            onPress={() => onSelect(credential)}
        >
            <View style={styles.credCardInner}>
                <View style={[styles.credIconWrap, isSelected && { backgroundColor: appTheme.colors.primary }]}>
                    <Ionicons name="id-card-outline" size={20} color={isSelected ? '#fff' : appTheme.colors.primary} />
                </View>
                <View style={styles.credInfo}>
                    <Text style={styles.credType} numberOfLines={1}>{credential.credential_type_name ?? credential.credential_type}</Text>
                    <Text style={styles.credIssuer} numberOfLines={1}>{credential.organization_name ?? 'Unknown issuer'}</Text>
                </View>
                <Badge label={credential.status.toUpperCase()} tone={credential.status === 'active' ? 'success' : 'error'} />
            </View>
            {!shareable && <Text style={styles.notShareableText}>Not shareable</Text>}
        </TouchableOpacity>
    );
}
