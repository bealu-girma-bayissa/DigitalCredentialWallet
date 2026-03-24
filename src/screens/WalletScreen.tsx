import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Badge, Button, FadeInSection, ScreenBackground } from '../components/common';
import { appTheme } from '../constants/design';
import type { Credential } from '../services/api/types';
import { credentialService } from '../services/credentialService';

const MAX_RECENT_ITEMS = 6;
const QR_SIZE = 62;

const statusTone: Record<Credential['status'], 'success' | 'warning'> = {
  active: 'success',
  revoked: 'warning',
  expired: 'warning',
};

const buildOrganizationBundlePayload = (
  organizationId: string,
  holderDid: string,
  organizationCredentials: Credential[]
): string => {
  return JSON.stringify({
    type: 'organization_bundle_v1',
    organization: organizationId,
    holder: holderDid,
    issuedAt: new Date().toISOString(),
    credentialCount: organizationCredentials.length,
    credentials: organizationCredentials.map((credential) => ({
      id: credential.id,
      type: credential.credential_type_name ?? credential.credential_type,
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
      const data = await credentialService.listCredentials();
      setCredentials(data);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load credentials.';
      setErrorMessage(message);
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
      title: item.credential_type_name ?? item.credential_type,
      date: new Date(item.issued_at).toLocaleDateString(),
      status: item.status,
      organization: item.organization_name ?? item.organization,
      organizationId: item.organization,
    }));
  }, [credentials]);

  const qrByOrganization = useMemo(() => {
    const groups = credentials.reduce<Record<string, Credential[]>>((acc, credential) => {
      const key = credential.organization ?? credential.organization_name ?? 'unknown';
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(credential);
      return acc;
    }, {});

    return Object.entries(groups).reduce<Record<string, string>>((acc, [organizationId, orgCredentials]) => {
      const holderDid = orgCredentials.find((credential) => credential.holder_did)?.holder_did ?? 'unknown';
      const payload = buildOrganizationBundlePayload(organizationId, holderDid, orgCredentials);
      acc[organizationId] = `https://api.qrserver.com/v1/create-qr-code/?size=${QR_SIZE}x${QR_SIZE}&data=${encodeURIComponent(payload)}`;
      return acc;
    }, {});
  }, [credentials]);

  const holderDid = useMemo(() => {
    return credentials.find((credential) => credential.holder_did)?.holder_did ?? 'Not available';
  }, [credentials]);

  return (
    <ScreenBackground>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <FadeInSection>
          <View style={styles.headerRow}>
            <Image 
              source={require('../../assets/images/icon.png')} 
              style={styles.headerLogo} 
              resizeMode="contain"
            />
            <View>
              <Text style={styles.title}>My Digital Wallet</Text>
              <Text style={styles.subtitle}>Secure identity management</Text>
            </View>
          </View>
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
            <Text style={styles.sectionSubtitle}>Holder DID: {holderDid}</Text>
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
                    <Badge label={item.status.toUpperCase()} tone={statusTone[item.status]} />
                    {qrByOrganization[item.organizationId] ? (
                      <Image source={{ uri: qrByOrganization[item.organizationId] }} style={styles.qrImage} />
                    ) : null}
                  </View>
                </View>
              ))
            )}
          </View>
        </FadeInSection>
      </ScrollView>
    </ScreenBackground>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: appTheme.spacing.screenH,
    paddingTop: appTheme.spacing.screenTop,
    paddingBottom: 132,
    gap: appTheme.spacing.xl,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerLogo: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: appTheme.colors.primarySoft,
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
