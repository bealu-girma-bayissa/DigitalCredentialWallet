import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { appTheme } from '@/src/constants/design';
import type { Credential } from '../../../services/api/types';
import { DecentralizedCredential } from '@/src/types/credential';
import { styles } from '../styles';

interface CredentialCardProps {
    credential: Credential | DecentralizedCredential;
    onPress: (credential: any) => void;
    onShare: (credential: any) => void;
}

export function CredentialCard({ credential, onPress, onShare }: CredentialCardProps) {
    const isDecentralized = 'render_metadata' in credential;
    const typeLabel = (isDecentralized 
        ? (credential as DecentralizedCredential).render_metadata.title 
        : (credential as Credential).credential_type_name ?? (credential as Credential).credential_type) || 'Credential';
    
    const issuer = (isDecentralized 
        ? (credential as DecentralizedCredential).render_metadata.issuer_name 
        : (credential as Credential).organization_name) || 'National Authority';
    
    const status = credential.status || 'ACTIVE';
    const isNationalId = typeLabel?.toLowerCase()?.includes('national id') || typeLabel?.toLowerCase()?.includes('credential');

    const getCredentialIcon = (type: string): keyof typeof Ionicons.glyphMap => {
        const lowerType = type?.toLowerCase() || '';
        if (lowerType.includes('government') || lowerType.includes('national id')) return 'shield-checkmark';
        if (lowerType.includes('driver') || lowerType.includes('license')) return 'car';
        if (lowerType.includes('passport')) return 'document';
        if (lowerType.includes('birth')) return 'person';
        if (lowerType.includes('employment')) return 'briefcase';
        if (lowerType.includes('salary')) return 'cash';
        if (lowerType.includes('degree') || lowerType.includes('university')) return 'school';
        if (lowerType.includes('diploma')) return 'ribbon';
        if (lowerType.includes('bank') || lowerType.includes('account')) return 'card';
        if (lowerType.includes('health') || lowerType.includes('insurance')) return 'medical';
        if (lowerType.includes('vaccination')) return 'shield';
        return 'document-text';
    };

    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'active': return appTheme.colors.success;
            case 'revoked': return appTheme.colors.danger;
            case 'expired': return appTheme.colors.warning;
            case 'pending': return appTheme.colors.primary;
            default: return appTheme.colors.textSubtle;
        }
    };

    return (
        <TouchableOpacity style={styles.credCard} activeOpacity={0.8} onPress={() => onPress(credential)}>
            <View style={styles.credCardContent}>
                <View style={[styles.credIconContainer, { backgroundColor: appTheme.colors.background }]}>
                    <Ionicons name={getCredentialIcon(typeLabel)} size={26} color={appTheme.colors.primary} />
                </View>
                <View style={styles.credMainInfo}>
                    <Text style={styles.credTypeTitle} numberOfLines={1}>{typeLabel}</Text>
                    <Text style={styles.credIssuerSub} numberOfLines={1}>{issuer}</Text>
                    <View style={styles.credStatusRow}>
                        <View style={[styles.statusDot, { backgroundColor: getStatusColor(status) }]} />
                        <Text style={[styles.statusText, { color: getStatusColor(status) }]}>{status.toUpperCase()}</Text>
                    </View>
                </View>
                <View style={styles.credActions}>
                    <TouchableOpacity style={styles.iconBtn} onPress={(e) => { e.stopPropagation(); onShare(credential); }}>
                        <Ionicons name="share-social" size={20} color={appTheme.colors.primary} />
                    </TouchableOpacity>
                    <Ionicons name="chevron-forward" size={18} color={appTheme.colors.borderStrong} />
                </View>
            </View>
            {isNationalId && <View style={styles.nationalBar} />}
        </TouchableOpacity>
    );
}
