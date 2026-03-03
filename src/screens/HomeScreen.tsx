import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import QuickActionCard from '../components/home/QuickActionCard';
import ActivityItem from '../components/home/ActivityItem';

const activities = [
  { id: '1', title: 'Credential Verified', date: 'Today', status: 'Completed' as const },
  { id: '2', title: 'Wallet Backup', date: 'Yesterday', status: 'Completed' as const },
  { id: '3', title: 'Credential Share Request', date: '2 days ago', status: 'Pending' as const },
];

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>VC Wallet</Text>
        <Text style={styles.subtitle}>Manage credentials and identity securely.</Text>

        <View style={styles.statusCard}>
          <Text style={styles.statusTitle}>Wallet Status</Text>
          <Badge label="Active" tone="success" />
          <Text style={styles.statusText}>Last sync: just now</Text>
        </View>

        <View style={styles.actions}>
          <QuickActionCard title="Scan" subtitle="Import credential" />
          <QuickActionCard title="Share" subtitle="Send credential" />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
        </View>
        <View style={styles.row}>
          <Button title="Scan Credential" style={styles.button} />
          <Button title="Add Credential" variant="secondary" style={styles.button} />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
        </View>
        <View style={styles.list}>
          {activities.map((item, index) => (
            <ActivityItem
              key={item.id}
              title={item.title}
              date={item.date}
              status={item.status}
              border={index < activities.length - 1}
            />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8fafc' },
  content: { padding: 16, gap: 16 },
  title: { fontSize: 28, fontWeight: '700', color: '#0f172a' },
  subtitle: { fontSize: 14, color: '#475569' },
  statusCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 14,
    gap: 8,
  },
  statusTitle: { fontSize: 16, fontWeight: '700', color: '#0f172a' },
  statusText: { fontSize: 13, color: '#64748b' },
  actions: { flexDirection: 'row', gap: 10 },
  sectionHeader: { marginTop: 2 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a' },
  row: { flexDirection: 'row', gap: 10 },
  button: { flex: 1 },
  list: {
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
  },
});
