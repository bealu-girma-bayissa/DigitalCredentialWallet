import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Animated, Easing } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { appTheme } from '../../constants/design';
import { syncService, SyncResults } from '../../services/sync';

/**
 * Premium Sync Indicator for the Wallet Home.
 * Performs a background sync on mount and displays a subtle result badge.
 */
export default function SyncIndicator() {
  const [syncing, setSyncing] = useState(false);
  const [result, setResult] = useState<SyncResults | null>(null);
  const spinValue = new Animated.Value(0);

  const startSpin = () => {
    spinValue.setValue(0);
    Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 1000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  };

  const handleSync = async () => {
    setSyncing(true);
    startSpin();
    
    try {
      // Background Sync Pass
      const syncResult = await syncService.syncAll();
      setResult(syncResult);
    } catch (error) {
      console.warn('Sync UI background pass failed:', error);
    } finally {
      setSyncing(false);
      // Auto-hide the "Updated" msg after 5s
      setTimeout(() => setResult(null), 5000);
    }
  };

  useEffect(() => {
    handleSync();
  }, []);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  if (syncing) {
    return (
      <View style={styles.container}>
        <Animated.View style={{ transform: [{ rotate: spin }] }}>
          <Ionicons name="sync" size={14} color={appTheme.colors.primary} />
        </Animated.View>
        <Text style={styles.syncText}>Checking status...</Text>
      </View>
    );
  }

  if (result && (result.credentialsUpdated > 0 || result.requestsIssued > 0)) {
    return (
      <View style={styles.container}>
        <Ionicons name="checkmark-circle" size={14} color={appTheme.colors.success} />
        <Text style={styles.syncText}>
          {result.requestsIssued > 0 ? `Issued ${result.requestsIssued} new` : 'Vault updated'}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Ionicons name="cloud-done-outline" size={14} color={appTheme.colors.textSubtle} />
      <Text style={styles.syncText}>Offline mode ready</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.03)',
    borderRadius: 99,
    alignSelf: 'flex-start',
    marginBottom: appTheme.spacing.md,
  },
  syncText: {
    fontSize: 10,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textSubtle,
    fontWeight: appTheme.typography.weight.medium,
  },
});
