import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Animated, Easing } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { appTheme } from '../../constants/design';
import { syncService } from '../../services/sync';

type SyncResults = {
  synchronized: number;
  total: number;
  errors: string[];
};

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

  useEffect(() => {
    let isMounted = true;
    (async () => {
      setSyncing(true);
      startSpin();
      try {
        const syncResult = await syncService.syncAll();
        if (isMounted) {
          setResult(syncResult);
        }
      } catch (error) {
        console.warn('Sync UI background pass failed:', error);
        const lastResult = syncService.getLastSyncResult();
        if (isMounted) {
          if (lastResult) {
            setResult(lastResult);
          } else {
            setResult({ synchronized: 0, total: 0, errors: [error instanceof Error ? error.message : 'Sync failed'] });
          }
        }
      } finally {
        if (isMounted) {
          setSyncing(false);
          // Auto-hide the "Updated" msg after 5s (but keep errors visible longer)
          setTimeout(() => setResult(null), 5000);
        }
      }
    })();
    return () => {
      isMounted = false;
    };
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

  if (result && result.synchronized > 0) {
    return (
      <View style={styles.container}>
        <Ionicons name="checkmark-circle" size={14} color={appTheme.colors.success} />
        <Text style={styles.syncText}>
          {`Synchronized ${result.synchronized} credential(s)`}
        </Text>
      </View>
    );
  }

  if (result && result.errors.length > 0) {
    return (
      <View style={[styles.container, styles.errorContainer]}>
        <Ionicons name="warning" size={14} color={appTheme.colors.warning} />
        <Text style={[styles.syncText, { color: appTheme.colors.warning }]}>
          {`Sync issue (${result.errors.length})`}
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
  errorContainer: {
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
  },
  syncText: {
    fontSize: 10,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textSubtle,
    fontWeight: appTheme.typography.weight.medium,
  },
});
