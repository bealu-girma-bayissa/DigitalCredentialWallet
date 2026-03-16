import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import React, { useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { Badge, Button, EmptyState, FadeInSection, ScreenBackground, SkeletonLoader } from '../components/common';
import { appTheme } from '../constants/design';
import type { Credential } from '../services/api/types';
import { credentialService } from '../services/credentialService';
import { presentationService } from '../services/presentationService';
import { buildMailtoUrl, humanizeKey, isShareable, validateEmail } from '../utils/uiHelpers';

export default function ShareScreen() {
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Step 1 — selected credential
  const [selectedCredential, setSelectedCredential] = useState<Credential | null>(null);

  // Step 2 — selected claims
  const [selectedClaims, setSelectedClaims] = useState<string[]>([]);
  const [claimsError, setClaimsError] = useState<string | undefined>();

  // Step 3 — email
  const [recipientEmail, setRecipientEmail] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [emailFocused, setEmailFocused] = useState(false);

  // Submit state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | undefined>();
  const [shareSuccess, setShareSuccess] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      loadCredentials();
      // Reset state on focus
      setSelectedCredential(null);
      setSelectedClaims([]);
      setRecipientEmail('');
      setShareSuccess(false);
      setSubmitError(undefined);
    }, [])
  );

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
    // Default: select all claims
    const keys = credential.credential_data ? Object.keys(credential.credential_data) : [];
    setSelectedClaims(keys);
    setClaimsError(undefined);
    setSubmitError(undefined);
    setShareSuccess(false);
  };

  const toggleClaim = (key: string) => {
    setSelectedClaims((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
    setClaimsError(undefined);
  };

  const handleSelectAll = () => {
    if (!selectedCredential?.credential_data) return;
    setSelectedClaims(Object.keys(selectedCredential.credential_data));
    setClaimsError(undefined);
  };

  const handleDeselectAll = () => {
    setSelectedClaims([]);
  };

  const handleSend = async () => {
    // Validate
    const emailErr = validateEmail(recipientEmail);
    const claimErr = selectedClaims.length === 0 ? 'Please select at least one field to disclose.' : undefined;
    setEmailError(emailErr);
    setClaimsError(claimErr);
    if (emailErr || claimErr || !selectedCredential) return;

    setIsSubmitting(true);
    setSubmitError(undefined);
    try {
      const presentation = await presentationService.createPresentation(
        [selectedCredential.id],
        null,
        null,
        selectedClaims
      );
      const shareLink = presentationService.generateShareLink(presentation.id);
      const mailtoUrl = buildMailtoUrl(
        recipientEmail,
        'Credential Presentation',
        `Here is my verified credential presentation:\n\n${shareLink}`
      );
      await Linking.openURL(mailtoUrl);
      setShareSuccess(true);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to create presentation';
      setSubmitError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Success state ──────────────────────────────────────────────────────────
  if (shareSuccess) {
    return (
      <ScreenBackground>
        <View style={styles.successContainer}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark-circle" size={64} color={appTheme.colors.success} />
          </View>
          <Text style={styles.successTitle}>Presentation Sent!</Text>
          <Text style={styles.successSubtitle}>
            Your email client has been opened with the share link.
          </Text>
          <Button
            title="Share Another"
            variant="outline"
            onPress={() => {
              setShareSuccess(false);
              setSelectedCredential(null);
              setSelectedClaims([]);
              setRecipientEmail('');
            }}
          />
        </View>
      </ScreenBackground>
    );
  }

  const claimKeys = selectedCredential?.credential_data
    ? Object.keys(selectedCredential.credential_data)
    : [];

  return (
    <ScreenBackground>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        <FadeInSection>
          <Text style={styles.title}>Share by Email</Text>
          <Text style={styles.subtitle}>Select a credential, choose what to share, and send it.</Text>
        </FadeInSection>

        {/* Step 1 — Credential selector */}
        <FadeInSection delay={40}>
          <Text style={styles.stepLabel}>1. Select Credential</Text>
          {isLoading ? (
            <View style={styles.skeletonList}>
              {[0, 1, 2].map((i) => (
                <SkeletonLoader key={i} width="100%" height={72} borderRadius={appTheme.radius.lg} />
              ))}
            </View>
          ) : credentials.length === 0 ? (
            <EmptyState
              icon="id-card-outline"
              title="No credentials"
              subtitle="You have no credentials to share yet"
            />
          ) : (
            <View style={styles.credentialList}>
              {credentials.map((cred) => {
                const shareable = isShareable(cred.status);
                const isSelected = selectedCredential?.id === cred.id;
                return (
                  <TouchableOpacity
                    key={cred.id}
                    style={[
                      styles.credentialCard,
                      isSelected && styles.credentialCardSelected,
                      !shareable && styles.credentialCardDisabled,
                    ]}
                    activeOpacity={shareable ? 0.82 : 1}
                    onPress={() => handleSelectCredential(cred)}
                  >
                    <View style={styles.credentialCardInner}>
                      <View style={styles.credentialInfo}>
                        <Text style={styles.credentialType} numberOfLines={1}>
                          {cred.credential_type_name ?? cred.credential_type}
                        </Text>
                        <Text style={styles.credentialIssuer} numberOfLines={1}>
                          {cred.organization_name ?? 'Unknown issuer'}
                        </Text>
                      </View>
                      <Badge
                        label={cred.status.toUpperCase()}
                        tone={cred.status === 'active' ? 'success' : 'error'}
                      />
                    </View>
                    {!shareable && (
                      <Text style={styles.notShareableText}>Not shareable</Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </FadeInSection>

        {/* Step 2 — Claim checkboxes */}
        {selectedCredential && (
          <FadeInSection delay={60}>
            <View style={styles.stepHeader}>
              <Text style={styles.stepLabel}>2. Select Fields to Disclose</Text>
              <View style={styles.selectionHelpers}>
                <TouchableOpacity onPress={handleSelectAll}>
                  <Text style={styles.helperText}>All</Text>
                </TouchableOpacity>
                <Text style={styles.helperSep}>|</Text>
                <TouchableOpacity onPress={handleDeselectAll}>
                  <Text style={styles.helperText}>None</Text>
                </TouchableOpacity>
              </View>
            </View>
            <Text style={styles.claimCount}>
              {selectedClaims.length} of {claimKeys.length} fields selected
            </Text>
            {claimKeys.length === 0 ? (
              <EmptyState icon="list-outline" title="No claims" subtitle="This credential has no data fields" />
            ) : (
              <View style={styles.claimList}>
                {claimKeys.map((key) => {
                  const checked = selectedClaims.includes(key);
                  const value = String(selectedCredential.credential_data![key]);
                  return (
                    <TouchableOpacity
                      key={key}
                      style={[
                        styles.claimRow,
                        checked
                          ? { backgroundColor: appTheme.colors.primarySoft, borderColor: appTheme.colors.primary }
                          : { backgroundColor: appTheme.colors.surface, borderColor: appTheme.colors.border },
                      ]}
                      activeOpacity={0.8}
                      onPress={() => toggleClaim(key)}
                    >
                      <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
                        {checked && <Ionicons name="checkmark" size={14} color="#fff" />}
                      </View>
                      <Text style={styles.claimKey}>{humanizeKey(key)}</Text>
                      <Text style={styles.claimValue} numberOfLines={1}>{value}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
            {claimsError && <Text style={styles.errorText}>{claimsError}</Text>}
          </FadeInSection>
        )}

        {/* Step 3 — Email input */}
        {selectedCredential && selectedClaims.length > 0 && (
          <FadeInSection delay={80}>
            <Text style={styles.stepLabel}>3. Recipient Email</Text>
            <View style={[
              styles.inputWrapper,
              emailFocused && styles.inputWrapperFocused,
              emailError ? styles.inputWrapperError : null,
            ]}>
              <Ionicons name="mail-outline" size={18} color={appTheme.colors.textSubtle} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="verifier@example.com"
                placeholderTextColor={appTheme.colors.textSubtle}
                keyboardType="email-address"
                autoCapitalize="none"
                value={recipientEmail}
                onChangeText={(v) => { setRecipientEmail(v); setEmailError(undefined); }}
                onFocus={() => setEmailFocused(true)}
                onBlur={() => setEmailFocused(false)}
                editable={!isSubmitting}
              />
            </View>
            {emailError && <Text style={styles.errorText}>{emailError}</Text>}

            {submitError && (
              <View style={styles.submitErrorBox}>
                <Ionicons name="alert-circle-outline" size={16} color={appTheme.colors.danger} />
                <Text style={styles.submitErrorText}>{submitError}</Text>
              </View>
            )}

            <Button
              title={isSubmitting ? 'Sending…' : 'Send by Email'}
              onPress={handleSend}
              disabled={isSubmitting}
              loading={isSubmitting}
              fullWidth
              style={styles.sendButton}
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
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.text,
  },
  subtitle: {
    marginTop: 4,
    fontSize: appTheme.typography.size.body,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textMuted,
  },
  stepLabel: {
    fontSize: appTheme.typography.size.bodyLg,
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.text,
    marginBottom: appTheme.spacing.sm,
  },
  stepHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: appTheme.spacing.xs,
  },
  selectionHelpers: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: appTheme.colors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: appTheme.radius.pill,
  },
  helperText: {
    fontSize: appTheme.typography.size.caption,
    fontFamily: appTheme.typography.familyBody,
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.primary,
  },
  helperSep: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.primary,
    opacity: 0.4,
  },
  claimCount: {
    fontSize: appTheme.typography.size.caption,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textSubtle,
    marginBottom: appTheme.spacing.sm,
  },
  skeletonList: {
    gap: appTheme.spacing.sm,
  },
  credentialList: {
    gap: appTheme.spacing.sm,
  },
  credentialCard: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    padding: appTheme.spacing.md,
    gap: 4,
    ...appTheme.shadow.soft,
  },
  credentialCardSelected: {
    backgroundColor: appTheme.colors.primarySoft,
    borderColor: appTheme.colors.primary,
  },
  credentialCardDisabled: {
    opacity: 0.5,
  },
  credentialCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: appTheme.spacing.md,
  },
  credentialInfo: {
    flex: 1,
    gap: 2,
  },
  credentialType: {
    fontSize: appTheme.typography.size.body,
    fontWeight: appTheme.typography.weight.semibold,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.text,
  },
  credentialIssuer: {
    fontSize: appTheme.typography.size.caption,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textSubtle,
  },
  notShareableText: {
    fontSize: appTheme.typography.size.caption,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.danger,
  },
  claimList: {
    gap: appTheme.spacing.sm,
  },
  claimRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: appTheme.spacing.md,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    gap: appTheme.spacing.md,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: appTheme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: appTheme.colors.primary,
    borderColor: appTheme.colors.primary,
  },
  claimKey: {
    flex: 1,
    fontSize: appTheme.typography.size.body,
    fontWeight: appTheme.typography.weight.semibold,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.text,
  },
  claimValue: {
    fontSize: appTheme.typography.size.caption,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textMuted,
    maxWidth: 100,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    paddingHorizontal: appTheme.spacing.md,
    minHeight: 52,
    ...appTheme.shadow.soft,
  },
  inputWrapperFocused: {
    borderColor: appTheme.colors.primary,
  },
  inputWrapperError: {
    borderColor: appTheme.colors.danger,
  },
  inputIcon: {
    marginRight: appTheme.spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: appTheme.typography.size.bodyLg,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.text,
    paddingVertical: appTheme.spacing.md,
  },
  errorText: {
    fontSize: appTheme.typography.size.caption,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.danger,
    marginTop: 4,
    marginLeft: 4,
  },
  submitErrorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: appTheme.spacing.sm,
    backgroundColor: 'rgba(180, 35, 24, 0.08)',
    borderRadius: appTheme.radius.md,
    padding: appTheme.spacing.md,
    marginTop: appTheme.spacing.sm,
  },
  submitErrorText: {
    flex: 1,
    fontSize: appTheme.typography.size.body,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.danger,
  },
  sendButton: {
    marginTop: appTheme.spacing.md,
  },
  // Success state
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: appTheme.spacing.xxxl,
    gap: appTheme.spacing.lg,
  },
  successIcon: {
    marginBottom: appTheme.spacing.md,
  },
  successTitle: {
    fontSize: appTheme.typography.size.title,
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.text,
    textAlign: 'center',
  },
  successSubtitle: {
    fontSize: appTheme.typography.size.body,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textMuted,
    textAlign: 'center',
  },
});
