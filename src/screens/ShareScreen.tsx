import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useFocusEffect } from 'expo-router';
import React, { useState } from 'react';
import { Image, Linking, ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Badge, Button, EmptyState, FadeInSection, ScreenBackground, SkeletonLoader } from '../components/common';
import { appTheme } from '../constants/design';
import type { Credential } from '../services/api/types';
import { credentialService } from '../services/credentialService';
import { presentationService } from '../services/presentationService';
import { formatClaimValue, getCredentialClaims, humanizeKey, isShareable } from '../utils/uiHelpers';

interface ShareResult {
  qrCodeUrl: string;
  shareLink: string;
  shareCode: string;
  credentialType: string;
  disclosedCount: number;
}

export default function ShareScreen() {
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCredential, setSelectedCredential] = useState<Credential | null>(null);
  const [selectedClaims, setSelectedClaims] = useState<string[]>([]);
  const [claimsError, setClaimsError] = useState<string | undefined>();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | undefined>();
  const [result, setResult] = useState<ShareResult | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      loadCredentials();
      resetState();
    }, [])
  );

  const resetState = () => {
    setSelectedCredential(null);
    setSelectedClaims([]);
    setClaimsError(undefined);
    setGenerateError(undefined);
    setResult(null);
    setCopiedLink(false);
    setCopiedCode(false);
  };

  const loadCredentials = async () => {
    setIsLoading(true);
    try {
      const data = await credentialService.listCredentials();
      setCredentials(Array.isArray(data) ? data : []);
    } catch {
      setCredentials([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectCredential = (credential: Credential) => {
    if (!isShareable(credential.status)) return;
    setSelectedCredential(credential);
    const keys = Object.keys(getCredentialClaims(credential));
    setSelectedClaims(keys);
    setClaimsError(undefined);
    setGenerateError(undefined);
    setResult(null);
  };

  const toggleClaim = (key: string) => {
    setSelectedClaims((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
    setClaimsError(undefined);
  };

  const handleGenerate = async () => {
    if (selectedClaims.length === 0) {
      setClaimsError('Select at least one field to disclose.');
      return;
    }
    if (!selectedCredential) return;

    setIsGenerating(true);
    setGenerateError(undefined);
    try {
      const credentialClaims = getCredentialClaims(selectedCredential);
      const selectedClaimValues = selectedClaims.reduce<Record<string, unknown>>((acc, claim) => {
        if (Object.prototype.hasOwnProperty.call(credentialClaims, claim)) {
          acc[claim] = credentialClaims[claim];
        }
        return acc;
      }, {});

      const presentation = await presentationService.createPresentation(
        [selectedCredential.id],
        null,
        null,
        selectedClaims,
        selectedClaimValues
      );

      // Fallback payload should include only disclosed claims.
      const payload = presentation.presentation_jwt ?? JSON.stringify({
        disclosed_claims: selectedClaimValues,
      });
      const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=10&data=${encodeURIComponent(payload)}`;
      const shareLink = presentationService.generateShareLink(presentation.id);
      const shareCode = presentationService.generateShareCode(presentation.id);

      setResult({
        qrCodeUrl,
        shareLink,
        shareCode,
        credentialType: selectedCredential.credential_type_name ?? selectedCredential.credential_type,
        disclosedCount: selectedClaims.length,
      });
    } catch (error) {
      setGenerateError(error instanceof Error ? error.message : 'Failed to generate presentation');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyLink = async () => {
    if (!result) return;
    await Clipboard.setStringAsync(result.shareLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleCopyCode = async () => {
    if (!result) return;
    await Clipboard.setStringAsync(result.shareCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const handleNativeShare = async () => {
    if (!result) return;
    try {
      await Share.share({
        message: `Here is my verified credential presentation:\n\n${result.shareLink}`,
        url: result.shareLink,
        title: `${result.credentialType} — Verified Credential`,
      });
    } catch { /* user cancelled */ }
  };

  const handleOpenLink = () => {
    if (!result) return;
    Linking.openURL(result.shareLink);
  };

  // ── Result screen ──────────────────────────────────────────────────────────
  if (result) {
    return (
      <ScreenBackground>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <FadeInSection>
            <View style={styles.resultHeader}>
              <View style={styles.resultCheckWrap}>
                <Ionicons name="checkmark-circle" size={36} color={appTheme.colors.success} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.resultTitle}>Presentation Ready</Text>
                <Text style={styles.resultSub}>
                  {result.disclosedCount} field{result.disclosedCount !== 1 ? 's' : ''} disclosed from {result.credentialType}
                </Text>
              </View>
            </View>
          </FadeInSection>

          {/* QR Code card */}
          <FadeInSection delay={40}>
            <View style={styles.qrCard}>
              <View style={styles.qrSectionHeader}>
                <Ionicons name="qr-code-outline" size={18} color={appTheme.colors.primary} />
                <Text style={styles.qrSectionTitle}>Scan QR Code</Text>
              </View>
              <Text style={styles.qrHint}>Let the verifier scan this to receive your credential</Text>
              <View style={styles.qrImageWrap}>
                <Image
                  source={{ uri: result.qrCodeUrl }}
                  style={styles.qrImage}
                  resizeMode="contain"
                />
              </View>
            </View>
          </FadeInSection>

          {/* Share link card */}
          <FadeInSection delay={80}>
            <View style={styles.linkCard}>
              <View style={styles.qrSectionHeader}>
                <Ionicons name="link-outline" size={18} color={appTheme.colors.primary} />
                <Text style={styles.qrSectionTitle}>Share Link</Text>
              </View>
              <Text style={styles.qrHint}>Copy and send this link to the verifier</Text>
              <View style={styles.linkRow}>
                <Text style={styles.linkText} numberOfLines={2}>{result.shareLink}</Text>
                <TouchableOpacity style={styles.copyBtn} onPress={handleCopyLink} activeOpacity={0.8}>
                  <Ionicons
                    name={copiedLink ? 'checkmark-circle' : 'copy-outline'}
                    size={20}
                    color={copiedLink ? appTheme.colors.success : appTheme.colors.primary}
                  />
                </TouchableOpacity>
              </View>
              {copiedLink && <Text style={styles.copiedText}>Link copied!</Text>}
            </View>
          </FadeInSection>

          {/* Share code card */}
          <FadeInSection delay={100}>
            <View style={styles.linkCard}>
              <View style={styles.qrSectionHeader}>
                <Ionicons name="keypad-outline" size={18} color={appTheme.colors.primary} />
                <Text style={styles.qrSectionTitle}>Share Code</Text>
              </View>
              <Text style={styles.qrHint}>Give this short code to the verifier</Text>
              <View style={styles.codeRow}>
                <Text style={styles.codeText}>{result.shareCode}</Text>
                <TouchableOpacity style={styles.copyBtn} onPress={handleCopyCode} activeOpacity={0.8}>
                  <Ionicons
                    name={copiedCode ? 'checkmark-circle' : 'copy-outline'}
                    size={20}
                    color={copiedCode ? appTheme.colors.success : appTheme.colors.primary}
                  />
                </TouchableOpacity>
              </View>
              {copiedCode && <Text style={styles.copiedText}>Code copied!</Text>}
            </View>
          </FadeInSection>

          {/* Action buttons */}
          <FadeInSection delay={120}>
            <View style={styles.actionRow}>
              <Button title="Share via…" onPress={handleNativeShare} style={{ flex: 1 }} size="lg" />
              <Button title="Open Link" variant="outline" onPress={handleOpenLink} style={{ flex: 1 }} size="lg" />
            </View>
            <Button title="Share Another" variant="ghost" onPress={resetState} fullWidth style={{ marginTop: 8 }} />
          </FadeInSection>
        </ScrollView>
      </ScreenBackground>
    );
  }

  // ── Main flow ──────────────────────────────────────────────────────────────
  const selectedCredentialClaims = selectedCredential ? getCredentialClaims(selectedCredential) : {};
  const claimKeys = Object.keys(selectedCredentialClaims);

  return (
    <ScreenBackground>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        <FadeInSection>
          <Text style={styles.title}>Share Credential</Text>
          <Text style={styles.subtitle}>Choose what to disclose, then generate a QR code and share link.</Text>
        </FadeInSection>

        {/* Step 1 */}
        <FadeInSection delay={40}>
          <View style={styles.stepBadgeRow}>
            <View style={styles.stepBadge}><Text style={styles.stepBadgeText}>1</Text></View>
            <Text style={styles.stepLabel}>Select Credential</Text>
          </View>
          {isLoading ? (
            <View style={styles.skeletonList}>
              {[0, 1, 2].map((i) => <SkeletonLoader key={i} width="100%" height={72} borderRadius={appTheme.radius.xl} />)}
            </View>
          ) : credentials.length === 0 ? (
            <EmptyState icon="id-card-outline" title="No credentials" subtitle="You have no credentials to share yet" />
          ) : (
            <View style={styles.credentialList}>
              {credentials.map((cred) => {
                const shareable = isShareable(cred.status);
                const isSelected = selectedCredential?.id === cred.id;
                return (
                  <TouchableOpacity
                    key={cred.id}
                    style={[styles.credCard, isSelected && styles.credCardSelected, !shareable && styles.credCardDisabled]}
                    activeOpacity={shareable ? 0.82 : 1}
                    onPress={() => handleSelectCredential(cred)}
                  >
                    <View style={styles.credCardInner}>
                      <View style={[styles.credIconWrap, isSelected && { backgroundColor: appTheme.colors.primary }]}>
                        <Ionicons name="id-card-outline" size={20} color={isSelected ? '#fff' : appTheme.colors.primary} />
                      </View>
                      <View style={styles.credInfo}>
                        <Text style={styles.credType} numberOfLines={1}>{cred.credential_type_name ?? cred.credential_type}</Text>
                        <Text style={styles.credIssuer} numberOfLines={1}>{cred.organization_name ?? 'Unknown issuer'}</Text>
                      </View>
                      <Badge label={cred.status.toUpperCase()} tone={cred.status === 'active' ? 'success' : 'error'} />
                    </View>
                    {!shareable && <Text style={styles.notShareableText}>Not shareable</Text>}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </FadeInSection>

        {/* Step 2 */}
        {selectedCredential && (
          <FadeInSection delay={60}>
            <View style={styles.stepBadgeRow}>
              <View style={styles.stepBadge}><Text style={styles.stepBadgeText}>2</Text></View>
              <Text style={styles.stepLabel}>Choose Fields to Disclose</Text>
              <View style={styles.selectionHelpers}>
                <TouchableOpacity onPress={() => setSelectedClaims(claimKeys)}>
                  <Text style={styles.helperText}>All</Text>
                </TouchableOpacity>
                <Text style={styles.helperSep}>|</Text>
                <TouchableOpacity onPress={() => setSelectedClaims([])}>
                  <Text style={styles.helperText}>None</Text>
                </TouchableOpacity>
              </View>
            </View>
            <Text style={styles.claimCount}>{selectedClaims.length} of {claimKeys.length} fields selected</Text>
            {claimKeys.length === 0 ? (
              <EmptyState icon="list-outline" title="No claims" subtitle="This credential has no data fields" />
            ) : (
              <View style={styles.claimList}>
                {claimKeys.map((key) => {
                  const checked = selectedClaims.includes(key);
                  const value = formatClaimValue(selectedCredentialClaims[key]);
                  return (
                    <TouchableOpacity
                      key={key}
                      style={[styles.claimRow, checked ? styles.claimRowChecked : styles.claimRowUnchecked]}
                      activeOpacity={0.8}
                      onPress={() => toggleClaim(key)}
                    >
                      <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
                        {checked && <Ionicons name="checkmark" size={13} color="#fff" />}
                      </View>
                      <View style={styles.claimTextWrap}>
                        <Text style={styles.claimKey}>{humanizeKey(key)}</Text>
                        <Text style={styles.claimValue} numberOfLines={1}>{value}</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
            {claimsError && <Text style={styles.errorText}>{claimsError}</Text>}
          </FadeInSection>
        )}

        {/* Generate button */}
        {selectedCredential && (
          <FadeInSection delay={80}>
            {generateError && (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle-outline" size={16} color={appTheme.colors.danger} />
                <Text style={styles.errorBoxText}>{generateError}</Text>
              </View>
            )}
            <Button
              title={isGenerating ? 'Generating…' : 'Generate QR Code & Link'}
              onPress={handleGenerate}
              disabled={isGenerating}
              loading={isGenerating}
              fullWidth
              size="lg"
            />
          </FadeInSection>
        )}

      </ScrollView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: appTheme.spacing.screenH,
    paddingTop: appTheme.spacing.screenTop,
    paddingBottom: 132,
    gap: appTheme.spacing.xl,
  },
  title: {
    fontSize: appTheme.typography.size.hero,
    fontWeight: appTheme.typography.weight.heavy,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: 4,
    fontSize: appTheme.typography.size.body,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textMuted,
  },

  // Step badge
  stepBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  stepBadge: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: appTheme.colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  stepBadgeText: {
    fontSize: appTheme.typography.size.captionMd,
    fontWeight: appTheme.typography.weight.bold,
    color: '#fff',
  },
  stepLabel: {
    flex: 1,
    fontSize: appTheme.typography.size.bodyLg,
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.text,
  },
  selectionHelpers: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: appTheme.colors.primarySoft,
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: appTheme.radius.pill,
  },
  helperText: {
    fontSize: appTheme.typography.size.caption,
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.primary,
  },
  helperSep: { fontSize: appTheme.typography.size.caption, color: appTheme.colors.primary, opacity: 0.4 },
  claimCount: {
    fontSize: appTheme.typography.size.caption,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textSubtle,
    marginBottom: 6,
  },
  skeletonList: { gap: 10 },
  credentialList: { gap: 10 },
  credCard: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.xl,
    borderWidth: 1.5,
    borderColor: appTheme.colors.border,
    padding: 14,
    gap: 4,
    ...appTheme.shadow.soft,
  },
  credCardSelected: { borderColor: appTheme.colors.primary, backgroundColor: appTheme.colors.primarySoft },
  credCardDisabled: { opacity: 0.45 },
  credCardInner: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  credIconWrap: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: appTheme.colors.primarySoft,
    alignItems: 'center', justifyContent: 'center',
  },
  credInfo: { flex: 1, gap: 2 },
  credType: {
    fontSize: appTheme.typography.size.bodyMd,
    fontWeight: appTheme.typography.weight.semibold,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.text,
  },
  credIssuer: {
    fontSize: appTheme.typography.size.caption,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textSubtle,
  },
  notShareableText: {
    fontSize: appTheme.typography.size.caption,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.danger,
    marginTop: 2,
  },
  claimList: { gap: 8 },
  claimRow: {
    flexDirection: 'row', alignItems: 'center',
    padding: 13, borderRadius: appTheme.radius.lg,
    borderWidth: 1.5, gap: 12,
  },
  claimRowChecked: { backgroundColor: appTheme.colors.primarySoft, borderColor: appTheme.colors.primary },
  claimRowUnchecked: { backgroundColor: appTheme.colors.surface, borderColor: appTheme.colors.border },
  checkbox: {
    width: 22, height: 22, borderRadius: 6,
    borderWidth: 2, borderColor: appTheme.colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  checkboxChecked: { backgroundColor: appTheme.colors.primary },
  claimTextWrap: { flex: 1 },
  claimKey: {
    fontSize: appTheme.typography.size.body,
    fontWeight: appTheme.typography.weight.semibold,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.text,
  },
  claimValue: {
    fontSize: appTheme.typography.size.caption,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textMuted,
    marginTop: 1,
  },
  errorText: {
    fontSize: appTheme.typography.size.caption,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.danger,
    marginTop: 4, marginLeft: 4,
  },
  errorBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: appTheme.colors.dangerSoft,
    borderRadius: appTheme.radius.lg,
    padding: 12, marginBottom: 8,
  },
  errorBoxText: {
    flex: 1,
    fontSize: appTheme.typography.size.body,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.danger,
  },

  // Result screen
  resultHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: appTheme.colors.successSoft,
    borderRadius: appTheme.radius.xl,
    padding: 16,
  },
  resultCheckWrap: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: '#fff',
    alignItems: 'center', justifyContent: 'center',
    ...appTheme.shadow.xs,
  },
  resultTitle: {
    fontSize: appTheme.typography.size.bodyLg,
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.success,
  },
  resultSub: {
    fontSize: appTheme.typography.size.captionMd,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textMuted,
    marginTop: 2,
  },
  qrCard: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.xxl,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    padding: 20,
    alignItems: 'center',
    gap: 10,
    ...appTheme.shadow.medium,
  },
  qrSectionHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    alignSelf: 'flex-start',
  },
  qrSectionTitle: {
    fontSize: appTheme.typography.size.captionMd,
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  qrHint: {
    fontSize: appTheme.typography.size.body,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textMuted,
    alignSelf: 'flex-start',
  },
  qrImageWrap: {
    width: 220, height: 220,
    borderRadius: appTheme.radius.xl,
    overflow: 'hidden',
    backgroundColor: '#fff',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: appTheme.colors.border,
    marginTop: 8,
    ...appTheme.shadow.soft,
  },
  qrImage: { width: 200, height: 200 },
  linkCard: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.xl,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    padding: 18,
    gap: 10,
    ...appTheme.shadow.soft,
  },
  linkRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: appTheme.colors.background,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1, borderColor: appTheme.colors.border,
    padding: 12, gap: 10,
  },
  linkText: {
    flex: 1,
    fontSize: appTheme.typography.size.captionMd,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.primary,
  },
  copyBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: appTheme.colors.primarySoft,
    alignItems: 'center', justifyContent: 'center',
  },
  copiedText: {
    fontSize: appTheme.typography.size.caption,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.success,
    fontWeight: appTheme.typography.weight.semibold,
  },
  codeRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: appTheme.colors.background,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1, borderColor: appTheme.colors.border,
    padding: 12, gap: 10,
  },
  codeText: {
    flex: 1,
    fontSize: appTheme.typography.size.title,
    fontWeight: appTheme.typography.weight.heavy,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.text,
    letterSpacing: 4,
  },
  actionRow: { flexDirection: 'row', gap: 10 },
});
