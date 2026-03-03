import React from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/common/Button';

export default function ScanScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.content}>
        <Text style={styles.title}>Scan Credential</Text>
        <View style={styles.scannerBox}>
          <Text style={styles.scannerText}>Camera Preview</Text>
        </View>
        <Text style={styles.help}>Point your camera at a QR code to import credentials.</Text>
        <Button title="Open Camera" />
        <Button title="Import from File" variant="secondary" />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8fafc' },
  content: { flex: 1, padding: 16, gap: 14 },
  title: { fontSize: 28, fontWeight: '700', color: '#0f172a' },
  scannerBox: {
    flex: 1,
    minHeight: 320,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#94a3b8',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#e2e8f0',
  },
  scannerText: { fontSize: 16, fontWeight: '600', color: '#334155' },
  help: { fontSize: 13, color: '#64748b' },
});
