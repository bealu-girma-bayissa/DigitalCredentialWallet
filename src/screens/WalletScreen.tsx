import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Badge, Button } from '../components/common';
import { appTheme } from '../constants/design';
import { ApiError } from '../services/api/client';
import { Credential, getHolderCredentials } from '../services/api/walletApi';
import FadeInSection from '../components/common/FadeInSection';

const DEMO_HOLDER_DID = 'did:example:holder-001';
const MAX_RECENT_ITEMS = 6;
const QR_SIZE = 62;

const statusTone: Record<Credential['status'], 'success' | 'warning'> = {
  ACTIVE: 'success',
  REVOKED: 'warning',
};

const buildIssuerBundlePayload = (issuerDid: string, issuerCredentials: Credential[]): string => {
  return JSON.stringify({
    type: 'issuer_bundle_v1',
    issuer: issuerDid,
    holder: DEMO_HOLDER_DID,
    issuedAt: new Date().toISOString(),
    credentialCount: issuerCredentials.length,
    credentials: issuerCredentials.map((credential) => ({
      id: credential.id,
      type: credential.credential_type,
      status: credential.status,
      issuedAt: credential.issued_at,
    })),
  });
};

const WalletScreen: React.FC = () => {
  const router = useRouter();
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
      issuer: item.issuer_did,
    }));
  }, [credentials]);

  const qrByIssuer = useMemo(() => {
    const groups = credentials.reduce<Record<string, Credential[]>>((acc, credential) => {
      if (!acc[credential.issuer_did]) {
        acc[credential.issuer_did] = [];
      }
      acc[credential.issuer_did].push(credential);
      return acc;
    }, {});

    return Object.entries(groups).reduce<Record<string, string>>((acc, [issuerDid, issuerCredentials]) => {
      const payload = buildIssuerBundlePayload(issuerDid, issuerCredentials);
      acc[issuerDid] = `https://api.qrserver.com/v1/create-qr-code/?size=${QR_SIZE}x${QR_SIZE}&data=${encodeURIComponent(payload)}`;
      return acc;
    }, {});
  }, [credentials]);

  return (
    <View style={{ flex: 1, backgroundColor: appTheme.colors.background }}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <FadeInSection>
          <Text style={styles.title}>Credential Wallet</Text>
          <Text style={styles.subtitle}>Each document row includes an issuer QR bundle for verifier scan.</Text>
        </FadeInSection>

        <FadeInSection delay={40} style={styles.actions}>
          <Button
            title="Add Document"
            variant="secondary"
            style={styles.actionButton}
            onPress={() => router.push('/scan')}
          />
          <Button
            title="Refresh"
            style={styles.actionButton}
            onPress={() => void loadCredentials()}
            loading={isLoading}
          />
        </FadeInSection>

        <FadeInSection delay={80}>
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
                  <View style={styles.activityMeta}>
                    <Badge label={item.status} tone={statusTone[item.status]} />
                    {qrByIssuer[item.issuer] ? (
                      <Image source={{ uri: qrByIssuer[item.issuer] }} style={styles.qrImage} />
                    ) : null}
                  </View>
                </View>
              ))
            )}
          </View>
        </FadeInSection>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: appTheme.spacing.screenH,
    paddingTop: appTheme.spacing.screenTop,
    paddingBottom: 132,
    gap: appTheme.spacing.lg,
  },
  title: {
    fontSize: appTheme.typography.size.hero,
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyHeading,
  },
  subtitle: {
    marginTop: 4,
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.textMuted,
    fontFamily: appTheme.typography.familyBody,
  },
  sectionHeader: {
    marginBottom: appTheme.spacing.sm,
  },
  sectionTitle: {
    fontSize: appTheme.typography.size.title,
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyHeading,
  },
  sectionSubtitle: {
    marginTop: 4,
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
  },
  listCard: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.xl,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    overflow: 'hidden',
    ...appTheme.shadow.soft,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: appTheme.colors.border,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
  },
  activityRow: {
    paddingHorizontal: appTheme.spacing.lg,
    paddingVertical: appTheme.spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  activityInfo: {
    flex: 1,
  },
  activityMeta: {
    alignItems: 'center',
    gap: 8,
  },
  activityTitle: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.text,
    fontWeight: appTheme.typography.weight.semibold,
    fontFamily: appTheme.typography.familyBody,
  },
  activityDate: {
    marginTop: 2,
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
  },
  qrImage: {
    width: QR_SIZE,
    height: QR_SIZE,
    borderRadius: 6,
    backgroundColor: '#ffffff',
  },
  messageRow: {
    paddingHorizontal: appTheme.spacing.lg,
    paddingVertical: appTheme.spacing.md,
  },
  emptyText: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
  },
  errorText: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.danger,
    fontFamily: appTheme.typography.familyBody,
  },
});

export default WalletScreen;
