import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { ApiError } from '../services/api/client';
import { Credential, getHolderCredentials } from '../services/api/walletApi';

const DEMO_HOLDER_DID = 'did:example:holder-001';
const MAX_RECENT_ITEMS = 6;

const statusTone: Record<Credential['status'], 'success' | 'warning'> = {
  ACTIVE: 'success',
  REVOKED: 'warning',
};

export const WalletScreen: React.FC = () => {
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadCredentials = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const data = await getHolderCredentials(DEMO_HOLDER_DID);
      setCredentials(data);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(`API error (${error.status}). Check your mock backend URL.`);
      } else if (error instanceof Error) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Failed to load credentials.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCredentials();
  }, [loadCredentials]);

  const recentActivity = useMemo(() => {
    return credentials.slice(0, MAX_RECENT_ITEMS).map((item) => ({
      id: item.id,
      title: item.credential_type,
      date: new Date(item.issued_at).toLocaleDateString(),
      status: item.status,
    }));
  }, [credentials]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Credential Wallet</Text>

        <View style={styles.actions}>
          <Button title="Add Document" variant="secondary" style={styles.actionButton} />
          <Button title="Refresh" style={styles.actionButton} onPress={() => void loadCredentials()} loading={isLoading} />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Documents</Text>
          <Text style={styles.sectionSubtitle}>Holder DID: {DEMO_HOLDER_DID}</Text>
        </View>
        <View style={styles.listCard}>
          {errorMessage ? (
            <View style={styles.messageRow}>
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : recentActivity.length === 0 && !isLoading ? (
            <View style={styles.messageRow}>
              <Text style={styles.emptyText}>No credentials returned from the API.</Text>
            </View>
          ) : (
            recentActivity.map((item, index) => (
              <View
                key={item.id}
                style={[styles.activityRow, index < recentActivity.length - 1 && styles.rowBorder]}>
                <View style={styles.activityInfo}>
                  <Text style={styles.activityTitle}>{item.title}</Text>
                  <Text style={styles.activityDate}>{item.date}</Text>
                </View>
                <Badge label={item.status} tone={statusTone[item.status]} />
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    padding: 16,
    gap: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0f172a',
    marginTop: 8,
  },
  sectionHeader: {
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
  },
  sectionSubtitle: {
    marginTop: 4,
    fontSize: 12,
    color: '#64748b',
  },
  listCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
  },
  activityRow: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  activityInfo: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 15,
    color: '#0f172a',
    fontWeight: '600',
  },
  activityDate: {
    marginTop: 2,
    fontSize: 12,
    color: '#64748b',
  },
  messageRow: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  emptyText: {
    fontSize: 14,
    color: '#64748b',
  },
  errorText: {
    fontSize: 14,
    color: '#b91c1c',
  },
});

export default WalletScreen;
