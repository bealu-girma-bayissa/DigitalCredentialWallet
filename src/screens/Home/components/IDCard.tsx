import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, Text, View } from 'react-native';
import { styles } from '../styles';

interface IDCardProps {
    finNumber: string;
    fullName: string;
}

export function IDCard({ finNumber, fullName }: IDCardProps) {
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
                <View style={{ marginBottom: 12 }}>
                    <Text style={styles.idLabel}>HOLDER NAME</Text>
                    <Text style={[styles.idNumber, { fontSize: 18, letterSpacing: 0.5 }]}>{fullName.toUpperCase()}</Text>
                </View>
                <View>
                    <Text style={styles.idLabel}>WALLET IDENTIFIER</Text>
                    <Text style={styles.idNumber}>{finNumber}</Text>
                </View>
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
