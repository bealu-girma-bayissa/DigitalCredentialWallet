import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '../components/common/Button';

export default function AddCredentialScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Add Credential</Text>

        <View style={styles.group}>
          <Text style={styles.label}>Credential Name</Text>
          <TextInput style={styles.input} placeholder="e.g. Driver License" />
        </View>

        <View style={styles.group}>
          <Text style={styles.label}>Issuer</Text>
          <TextInput style={styles.input} placeholder="e.g. Transport Authority" />
        </View>

        <View style={styles.group}>
          <Text style={styles.label}>Credential ID</Text>
          <TextInput style={styles.input} placeholder="e.g. VC-123456" />
        </View>

        <Button title="Save Credential" />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8fafc' },
  content: { padding: 16, gap: 14 },
  title: { fontSize: 28, fontWeight: '700', color: '#0f172a' },
  group: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600', color: '#334155' },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0f172a',
  },
});
