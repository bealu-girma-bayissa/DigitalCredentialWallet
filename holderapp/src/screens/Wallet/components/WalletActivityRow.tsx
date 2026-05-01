import React from 'react';
import { Image, Text, View } from 'react-native';
import { Badge } from '../../../components/common';
import { styles } from '../styles';
import type { LocalCredentialStatus } from '@/holderapp/src/types/credential';

const statusTone: Record<LocalCredentialStatus, 'success' | 'warning'> = {
    ACTIVE: 'success',
    REVOKED: 'warning',
    EXPIRED: 'warning',
    PENDING: 'warning',
};

interface WalletActivityRowProps {
    item: {
        id: string;
        title: string;
        date: string;
        status: LocalCredentialStatus;
        organizationId: string;
    };
    isLast: boolean;
    qrUrl?: string;
}

export function WalletActivityRow({ item, isLast, qrUrl }: WalletActivityRowProps) {
    return (
        <View style={[styles.activityRow, !isLast && styles.rowBorder]}>
            <View style={styles.activityInfo}>
                <Text style={styles.activityTitle}>{item.title}</Text>
                <Text style={styles.activityDate}>{item.date}</Text>
            </View>
            <View style={styles.activityMeta}>
                <Badge label={item.status.toUpperCase()} tone={statusTone[item.status]} />
                {qrUrl ? <Image source={{ uri: qrUrl }} style={styles.qrImage} /> : null}
            </View>
        </View>
    );
}
