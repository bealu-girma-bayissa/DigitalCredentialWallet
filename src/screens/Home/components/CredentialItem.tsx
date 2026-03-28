import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Badge } from '../../../components/common';
import { appTheme } from '@/src/constants/design';
import type { Credential } from '../../../services/api/types';
import { styles } from '../styles';

interface CredentialItemProps {
    credential: Credential;
    onPress: () => void;
}

export function CredentialItem({ credential, onPress }: CredentialItemProps) {
    const typeName = credential.credential_type_name ?? credential.credential_type;
    const isNationalId = typeName.toLowerCase().includes('national id') || typeName.toLowerCase().includes('credential');

    const getCredentialIcon = (type: string): keyof typeof Ionicons.glyphMap => {
        const t = type.toLowerCase();
        if (t.includes('government') || t.includes('national id') || t.includes('credential')) return 'shield-checkmark';
        if (t.includes('driver') || t.includes('license')) return 'car';
        if (t.includes('passport')) return 'document';
        if (t.includes('birth')) return 'person';
        if (t.includes('employment')) return 'briefcase';
        if (t.includes('salary')) return 'cash';
        if (t.includes('degree') || t.includes('university')) return 'school';
        if (t.includes('diploma')) return 'ribbon';
        if (t.includes('certificate') || t.includes('transcript')) return 'checkmark-circle';
        if (t.includes('bank') || t.includes('account')) return 'card';
        if (t.includes('credit')) return 'wallet';
        if (t.includes('health') || t.includes('insurance')) return 'medical';
        if (t.includes('vaccination')) return 'shield';
        return 'document-text';
    };

    return (
        <TouchableOpacity style={styles.credCard} activeOpacity={0.8} onPress={onPress}>
            <View style={styles.credCardInner}>
                <View style={[styles.credIconContainer, { backgroundColor: appTheme.colors.background }]}>
                    <Ionicons name={getCredentialIcon(typeName)} size={24} color={appTheme.colors.primary} />
                </View>
                <View style={styles.credInfo}>
                    <Text style={styles.credType} numberOfLines={1}>{typeName}</Text>
                    <Text style={styles.credIssuer} numberOfLines={1}>{credential.organization_name ?? 'National Authority'}</Text>
                </View>
                <Badge label={credential.status.toUpperCase()} tone={credential.status === 'active' ? 'success' : 'error'} />
            </View>
            {isNationalId && <View style={styles.nationalIndicator} />}
        </TouchableOpacity>
    );
}
