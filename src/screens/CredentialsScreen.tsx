import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';

const credentials = [
  { id: '1', title: 'Government ID', issuer: 'National Authority', status: 'Verified' as const },
  { id: '2', title: 'University Degree', issuer: 'AAU', status: 'Pending' as const },
  { id: '3', title: 'Employment Proof', issuer: 'Acme Inc', status: 'Verified' as const },
];

export default function CredentialsScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Credentials</Text>

        {credentials.map((item) => (
          <View key={item.id} style={styles.card}>
            <View style={styles.header}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Badge label={item.status} tone={item.status === 'Verified' ? 'success' : 'warning'} />
            </View>
            <Text style={styles.issuer}>Issued by: {item.issuer}</Text>
            <Button title="View Details" variant="outline" />
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8fafc' },
  content: { padding: 16, gap: 12 },
  title: { fontSize: 28, fontWeight: '700', color: '#0f172a', marginBottom: 4 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 14,
    gap: 10,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  cardTitle: { flex: 1, fontSize: 16, fontWeight: '700', color: '#0f172a' },
  issuer: { fontSize: 13, color: '#64748b' },
});
