import React from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';

export default function CredentialDetailScreen() {
    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.content}>
                <Text style={styles.title}>Credential Detail</Text>
                <View style={styles.card}>
                    <Text style={styles.name}>Government ID</Text>
                    <Badge label="Verified" tone="success" />
                    <Text style={styles.field}>Issuer: National Authority</Text>
                    <Text style={styles.field}>ID: VC-0099123</Text>
                    <Text style={styles.field}>Issued: Jan 10, 2026</Text>
                    <Text style={styles.field}>Expires: Jan 10, 2031</Text>
                </View>
                <Button title="Share Credential" />
                <Button title="Revoke" variant="danger" />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#f8fafc' },
    content: { flex: 1, padding: 16, gap: 12 },
    title: { fontSize: 28, fontWeight: '700', color: '#0f172a' },
    card: { backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#e2e8f0', padding: 16, gap: 10 },
    name: { fontSize: 18, fontWeight: '700', color: '#0f172a' },
    field: { fontSize: 14, color: '#334155' },
});
