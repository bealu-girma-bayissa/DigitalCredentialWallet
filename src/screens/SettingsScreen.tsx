import React, { useState } from 'react';
import { SafeAreaView, StyleSheet, Switch, Text, View } from 'react-native';

import { Button } from '../components/common/Button';

export default function SettingsScreen() {
  const [biometric, setBiometric] = useState(true);
  const [notifications, setNotifications] = useState(false);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.content}>
        <Text style={styles.title}>Settings</Text>

        <View style={styles.item}>
          <Text style={styles.label}>Biometric Lock</Text>
          <Switch value={biometric} onValueChange={setBiometric} />
        </View>

        <View style={styles.item}>
          <Text style={styles.label}>Push Notifications</Text>
          <Switch value={notifications} onValueChange={setNotifications} />
        </View>

        <Button title="Backup Wallet" />
        <Button title="Logout" variant="danger" />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8fafc' },
  content: { flex: 1, padding: 16, gap: 14 },
  title: { fontSize: 28, fontWeight: '700', color: '#0f172a' },
  item: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: { fontSize: 15, color: '#334155', fontWeight: '600' },
});
