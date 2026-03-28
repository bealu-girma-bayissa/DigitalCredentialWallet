import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, Text, View } from 'react-native';
import { styles } from '../styles';

interface IDCardProps {
    finNumber: string;
}

export function IDCard({ finNumber }: IDCardProps) {
    return (
        <View style={styles.idCard}>
            <View style={styles.idCardPattern} />
            <View style={styles.idCardHeader}>
                <Image
                    source={require('../../../../assets/images/icon.png')}
                    style={styles.idLogo}
                    resizeMode="contain"
                />
                <View style={styles.verifiedBadge}>
                    <Ionicons name="shield-checkmark" size={12} color="#fff" />
                    <Text style={styles.verifiedText}>SECURE WALLET</Text>
                </View>
            </View>
            <View style={styles.idCardBody}>
                <Text style={styles.idLabel}>WALLET IDENTIFIER</Text>
                <Text style={styles.idNumber}>{finNumber}</Text>
            </View>
            <View style={styles.idCardFooter}>
                <View style={styles.flagStripesSmall}>
                    <View style={[styles.flagStripeSmall, { backgroundColor: '#009A44' }]} />
                    <View style={[styles.flagStripeSmall, { backgroundColor: '#FEDD00' }]} />
                    <View style={[styles.flagStripeSmall, { backgroundColor: '#EF3340' }]} />
                </View>
                <Text style={styles.nationalText}>Federal Digital Identity</Text>
            </View>
        </View>
    );
}
