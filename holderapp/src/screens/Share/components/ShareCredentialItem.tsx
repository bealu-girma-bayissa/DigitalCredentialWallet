import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { isShareable } from '../../../utils/uiHelpers';
import { Badge } from '../../../components/common';
import { appTheme } from '@/holderapp/src/constants/design';
import { styles } from '../styles';
import type { DecentralizedCredential } from '@/holderapp/src/types/credential';

interface Props {
    credential: DecentralizedCredential;
    isSelected: boolean;
    onSelect: (cred: DecentralizedCredential) => void;
}

export function ShareCredentialItem({ credential, isSelected, onSelect }: Props) {
    const shareable = isShareable(credential.status);
    const normalizedStatus = credential.status.toLowerCase();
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
                    <Text style={styles.credType} numberOfLines={1}>{credential.render_metadata.title ?? credential.type}</Text>
                    <Text style={styles.credIssuer} numberOfLines={1}>{credential.render_metadata.issuer_name ?? 'Unknown issuer'}</Text>
                </View>
                <Badge label={credential.status.toUpperCase()} tone={normalizedStatus === 'active' ? 'success' : 'error'} />
            </View>
            {!shareable && <Text style={styles.notShareableText}>Not shareable</Text>}
        </TouchableOpacity>
    );
}
