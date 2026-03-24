import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useState } from 'react';
import { Image, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Platform, Alert } from 'react-native';

import { Badge, Button, EmptyState, ScreenBackground, SkeletonLoader, FadeInSection } from '../components/common';
import { appTheme } from '../constants/design';
import { activityService } from '../services/activityService';
import type { Credential, CredentialRequest } from '../services/api/types';
import { credentialRequestService } from '../services/credentialRequestService';
import { credentialService } from '../services/credentialService';
import { presentationService } from '../services/presentationService';
import { walletService } from '../services/walletService';
import {
  formatClaimValue,
  getCredentialClaimAttributes,
  getCredentialClaims,
  humanizeKey,
  isShareable,
} from '../utils/uiHelpers';

type OrganizationTypeOption = {
  id: string;
  name: string;
  description?: string;
};

type OrganizationOption = {
  id: string;
  name: string;
  organization_type?: string;
  organization_type_name?: string;
};

type CredentialTypeOption = {
  id: string;
  name: string;
  description?: string;
  allowed_organization_type?: string;
};

const normalizeOrganizationType = (item: unknown, index: number): OrganizationTypeOption | null => {
  if (typeof item === 'string') return { id: item, name: item };
  if (!item || typeof item !== 'object') return null;
  const record = item as Record<string, unknown>;
  const id = (record.id as string) || (record.uuid as string);
  if (!id) return null;
  return { 
    id, 
    name: (record.name as string) || (record.title as string) || id || `Type ${index + 1}`,
    description: record.description as string
  };
};

const normalizeOrganization = (item: unknown, index: number): OrganizationOption | null => {
  if (typeof item === 'string') return { id: item, name: item };
  if (!item || typeof item !== 'object') return null;
  const record = item as Record<string, unknown>;
  const id = (record.id as string) || (record.uuid as string);
  if (!id) return null;
  return { 
    id, 
    name: (record.name as string) || (record.title as string) || id || `Org ${index + 1}`,
    organization_type: record.organization_type as string,
    organization_type_name: record.organization_type_name as string
  };
};

const normalizeCredentialType = (item: unknown, index: number): CredentialTypeOption | null => {
  if (typeof item === 'string') return { id: item, name: item };
  if (!item || typeof item !== 'object') return null;
  const record = item as Record<string, unknown>;
  const id = (record.id as string) || (record.credential_type_id as string) || (record.uuid as string);
  if (!id) return null;
  return { 
    id, 
    name: (record.name as string) || (record.title as string) || (record.credential_type_name as string) || id || `Type ${index + 1}`,
    description: record.description as string,
    allowed_organization_type: record.allowed_organization_type as string
  };
};

export default function CredentialsScreen() {
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCredential, setSelectedCredential] = useState<Credential | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareData, setShareData] = useState<{ qrCode: string; value: string; shareLink?: string; shareCode?: string } | null>(null);
  const [selectedClaims, setSelectedClaims] = useState<string[]>([]);
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'revoked' | 'requests'>('all');
  const [pendingRequests, setPendingRequests] = useState<CredentialRequest[]>([]);
  const [selectedOrganizationType, setSelectedOrganizationType] = useState('');
  const [selectedOrganization, setSelectedOrganization] = useState('');
  const [selectedCredentialType, setSelectedCredentialType] = useState('');
  const [requestNote, setRequestNote] = useState('');
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);
  const [organizationTypes, setOrganizationTypes] = useState<OrganizationTypeOption[]>([]);
  const [organizations, setOrganizations] = useState<OrganizationOption[]>([]);
  const [credentialTypes, setCredentialTypes] = useState<CredentialTypeOption[]>([]);
  const [organizationTypesLoading, setOrganizationTypesLoading] = useState(false);
  const [organizationsLoading, setOrganizationsLoading] = useState(false);
  const [credentialTypesLoading, setCredentialTypesLoading] = useState(false);
  const [verifierOrgId, setVerifierOrgId] = useState('');
  const [verificationRequestId, setVerificationRequestId] = useState('');
  const [shareValidationError, setShareValidationError] = useState<string | null>(null);

  const filteredCredentialTypes = useMemo(() => {
    if (credentialTypes.length === 0) return [];
    if (!selectedOrganizationType) return credentialTypes;
    return credentialTypes.filter(type => !type.allowed_organization_type || type.allowed_organization_type === selectedOrganizationType);
  }, [credentialTypes, selectedOrganizationType]);

  useEffect(() => {
    loadCredentials();
    loadPendingRequests();
    loadOrganizationTypes();
  }, []);

  useEffect(() => {
    if (selectedOrganizationType) {
      loadOrganizations(selectedOrganizationType);
      loadCredentialTypes(selectedOrganizationType);
    } else {
      setOrganizations([]);
      setCredentialTypes([]);
    }
  }, [selectedOrganizationType]);

  const loadCredentials = async () => {
    setIsLoading(true);
    try {
      const data = await credentialService.listCredentials();
      setCredentials(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to load credentials:', error);
      setCredentials([]);
    } finally {
      setIsLoading(false);
    }
  };

  const loadPendingRequests = async () => {
    try {
      const requests = await credentialRequestService.listRequests();
      setPendingRequests(Array.isArray(requests) ? requests : []);
    } catch (error) {
      console.error('Failed to load requests:', error);
      setPendingRequests([]);
    }
  };

  const loadOrganizationTypes = async () => {
    setOrganizationTypesLoading(true);
    try {
      const types = await credentialService.listOrganizationTypes();
      const normalized = (Array.isArray(types) ? types : [])
        .map((item, index) => normalizeOrganizationType(item, index))
        .filter((item): item is OrganizationTypeOption => item !== null);
      setOrganizationTypes(normalized);
    } catch (error) {
      console.error('Failed to load organization types:', error);
      setOrganizationTypes([]);
    } finally {
      setOrganizationTypesLoading(false);
    }
  };

  const loadOrganizations = async (organizationTypeId: string) => {
    setOrganizationsLoading(true);
    try {
      const orgs = await credentialService.listOrganizations(organizationTypeId);
      const normalized = (Array.isArray(orgs) ? orgs : [])
        .map((item, index) => normalizeOrganization(item, index))
        .filter((item): item is OrganizationOption => item !== null);
      setOrganizations(normalized);
    } catch (error) {
      console.error('Failed to load organizations:', error);
      setOrganizations([]);
    } finally {
      setOrganizationsLoading(false);
    }
  };

  const loadCredentialTypes = async (organizationTypeId: string) => {
    setCredentialTypesLoading(true);
    try {
      const types = await credentialService.listCredentialTypes(organizationTypeId);
      const normalized = (Array.isArray(types) ? types : [])
        .map((item, index) => normalizeCredentialType(item, index))
        .filter((item): item is CredentialTypeOption => item !== null);
      setCredentialTypes(normalized);
    } catch (error) {
      console.error('Failed to load credential types:', error);
      setCredentialTypes([]);
    } finally {
      setCredentialTypesLoading(false);
    }
  };

  const getCredentialIcon = (type: string): keyof typeof Ionicons.glyphMap => {
    const lowerType = type.toLowerCase();
    if (lowerType.includes('government') || lowerType.includes('national id')) return 'shield-checkmark';
    if (lowerType.includes('driver') || lowerType.includes('license')) return 'car';
    if (lowerType.includes('passport')) return 'document';
    if (lowerType.includes('birth')) return 'person';
    if (lowerType.includes('employment')) return 'briefcase';
    if (lowerType.includes('salary')) return 'cash';
    if (lowerType.includes('degree') || lowerType.includes('university')) return 'school';
    if (lowerType.includes('diploma')) return 'ribbon';
    if (lowerType.includes('bank') || lowerType.includes('account')) return 'card';
    if (lowerType.includes('health') || lowerType.includes('insurance')) return 'medical';
    if (lowerType.includes('vaccination')) return 'shield';
    return 'document-text';
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active': return appTheme.colors.success;
      case 'revoked': return appTheme.colors.danger;
      case 'expired': return appTheme.colors.warning;
      case 'pending': return appTheme.colors.primary;
      default: return appTheme.colors.textSubtle;
    }
  };

  const handleViewDetails = (credential: Credential) => {
    setSelectedCredential(credential);
    setShowDetailModal(true);
    activityService.recordActivity('credential_viewed', `Viewed ${credential.credential_type_name ?? credential.credential_type}`, `Opened details`, credential.id, credential.credential_type);
  };

  const handleShare = (credential: Credential) => {
    setSelectedCredential(credential);
    setVerifierOrgId('');
    setVerificationRequestId('');
    setSelectedClaims(Object.keys(getCredentialClaims(credential)));
    setShowShareModal(true);
  };

  const toggleClaim = (claim: string) => {
    setSelectedClaims(prev => prev.includes(claim) ? prev.filter(c => c !== claim) : [...prev, claim]);
  };

  const handleOpenRequestModal = async () => {
    try {
      const wallets = await walletService.listWallets();
      if (!wallets || wallets.length === 0) {
        Alert.alert('Wallet Required', 'You need to create a wallet first before requesting credentials.');
        return;
      }
    } catch {
      Alert.alert('Error', 'Unable to verify wallet.');
      return;
    }
    setSelectedOrganizationType('');
    setSelectedOrganization('');
    setSelectedCredentialType('');
    setRequestNote('');
    setShowRequestModal(true);
  };

  const handleSubmitRequest = async () => {
    if (!selectedOrganization || !selectedCredentialType) {
      Alert.alert('Missing Info', 'Please select organization and credential type');
      return;
    }
    setIsSubmittingRequest(true);
    try {
      await credentialRequestService.createRequest(selectedOrganization, selectedCredentialType, { note: requestNote, requested_at: new Date().toISOString() });
      Alert.alert('Success', 'Credential request submitted successfully!');
      setShowRequestModal(false);
      loadPendingRequests();
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Failed to submit request');
    } finally {
      setIsSubmittingRequest(false);
    }
  };

  const handleGenerateQR = async () => {
    if (!selectedCredential) return;
    if (selectedClaims.length === 0) {
      setShareValidationError('Please select at least one field to disclose.');
      return;
    }
    try {
      const claims = getCredentialClaims(selectedCredential);
      const selectedClaimValues = selectedClaims.reduce<Record<string, unknown>>((acc, claim) => {
        if (claims[claim]) acc[claim] = claims[claim];
        return acc;
      }, {});
      const presentation = await presentationService.createPresentation([selectedCredential.id], verifierOrgId.trim() || null, verificationRequestId.trim() || null, selectedClaims, selectedClaimValues);
      const payload = presentation.presentation_jwt ?? JSON.stringify({ disclosed_claims: selectedClaimValues });
      const qrCode = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(payload)}`;
      setShareData({ qrCode, value: payload, shareLink: presentationService.generateShareLink(presentation.id), shareCode: presentationService.generateShareCode(presentation.id) });
    } catch (error) {
      Alert.alert('Error', 'Failed to generate QR code');
    }
  };

  const renderCredentialCard = (credential: Credential) => {
    const typeLabel = credential.credential_type_name ?? credential.credential_type;
    const issuer = credential.organization_name ?? 'National Authority';
    const status = credential.status;
    const isNationalId = typeLabel.toLowerCase().includes('national id') || typeLabel.toLowerCase().includes('credential');

    return (
      <TouchableOpacity key={credential.id} style={styles.credCard} activeOpacity={0.8} onPress={() => handleViewDetails(credential)}>
        <View style={styles.credCardContent}>
          <View style={[styles.credIconContainer, { backgroundColor: appTheme.colors.background }]}>
            <Ionicons name={getCredentialIcon(typeLabel)} size={26} color={appTheme.colors.primary} />
          </View>
          <View style={styles.credMainInfo}>
            <Text style={styles.credTypeTitle} numberOfLines={1}>{typeLabel}</Text>
            <Text style={styles.credIssuerSub} numberOfLines={1}>{issuer}</Text>
            <View style={styles.credStatusRow}>
              <View style={[styles.statusDot, { backgroundColor: getStatusColor(status) }]} />
              <Text style={[styles.statusText, { color: getStatusColor(status) }]}>{status.toUpperCase()}</Text>
            </View>
          </View>
          <View style={styles.credActions}>
            <TouchableOpacity style={styles.iconBtn} onPress={() => handleShare(credential)}>
              <Ionicons name="share-social" size={20} color={appTheme.colors.primary} />
            </TouchableOpacity>
            <Ionicons name="chevron-forward" size={18} color={appTheme.colors.borderStrong} />
          </View>
        </View>
        {isNationalId && <View style={styles.nationalBar} />}
      </TouchableOpacity>
    );
  };

  return (
    <ScreenBackground>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.title}>My Vault</Text>
          <TouchableOpacity style={styles.addBtn} onPress={handleOpenRequestModal}>
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.addBtnText}>Request</Text>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterBar}>
          {(['all', 'active', 'revoked', 'requests'] as const).map((filter) => (
            <TouchableOpacity key={filter} style={[styles.filterChip, activeFilter === filter && styles.filterChipActive]} onPress={() => setActiveFilter(filter)}>
              <Text style={[styles.filterText, activeFilter === filter && styles.filterTextActive]}>
                {filter.charAt(0).toUpperCase() + filter.slice(1)}
              </Text>
              {filter === 'requests' && pendingRequests.length > 0 && (
                <View style={styles.badgeCount}><Text style={styles.badgeCountText}>{pendingRequests.length}</Text></View>
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            {[0, 1, 2, 3].map((i) => <SkeletonLoader key={i} width="100%" height={100} borderRadius={appTheme.radius.lg} />)}
          </View>
        ) : activeFilter === 'requests' ? (
          pendingRequests.length === 0 ? (
            <EmptyState icon="time-outline" title="No pending requests" subtitle="Your requests have been processed" actionLabel="New Request" onAction={handleOpenRequestModal} />
          ) : (
            <View style={styles.requestList}>
              {pendingRequests.map((request) => (
                <View key={request.id} style={styles.requestCard}>
                  <View style={styles.requestIcon}><Ionicons name="hourglass" size={20} color={appTheme.colors.warning} /></View>
                  <View style={styles.requestInfo}>
                    <Text style={styles.requestType}>{request.credential_type_name ?? request.credential_type}</Text>
                    <Text style={styles.requestOrg}>{request.organization_name ?? 'Organization'}</Text>
                    <Text style={styles.requestDate}>{new Date(request.created_at).toLocaleDateString()}</Text>
                  </View>
                  <Badge label="PENDING" tone="warning" />
                </View>
              ))}
            </View>
          )
        ) : credentials.length === 0 ? (
          <EmptyState icon="id-card-outline" title="Empty Vault" subtitle="You don't have any credentials yet" actionLabel="Request your first" onAction={handleOpenRequestModal} />
        ) : (
          <View style={styles.credList}>
            {credentials.filter(c => activeFilter === 'all' || c.status.toLowerCase() === activeFilter).map(renderCredentialCard)}
          </View>
        )}
      </ScrollView>

      {/* Detail Modal */}
      <Modal visible={showDetailModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Details</Text>
              <TouchableOpacity onPress={() => setShowDetailModal(false)} style={styles.closeBtn}><Ionicons name="close" size={24} color={appTheme.colors.text} /></TouchableOpacity>
            </View>
            {selectedCredential && (
              <ScrollView style={styles.modalScroll}>
                <View style={styles.detailHero}>
                  <View style={[styles.detailIconWrap, { backgroundColor: appTheme.colors.background }]}><Ionicons name={getCredentialIcon(selectedCredential.credential_type_name ?? selectedCredential.credential_type)} size={40} color={appTheme.colors.primary} /></View>
                  <Text style={styles.detailType}>{selectedCredential.credential_type_name ?? selectedCredential.credential_type}</Text>
                  <Text style={styles.detailIssuer}>{selectedCredential.organization_name ?? 'National Authority'}</Text>
                  <View style={[styles.detailBadge, { backgroundColor: getStatusColor(selectedCredential.status) + '15' }]}><Text style={[styles.detailBadgeText, { color: getStatusColor(selectedCredential.status) }]}>{selectedCredential.status.toUpperCase()}</Text></View>
                </View>
                <View style={styles.detailSection}>
                  <Text style={styles.sectionLabel}>Verified Data</Text>
                  <View style={styles.claimsCard}>
                    {Object.entries(getCredentialClaims(selectedCredential)).map(([key, value], idx, arr) => (
                      <View key={key} style={[styles.claimRow, idx === arr.length - 1 && { borderBottomWidth: 0 }]}><Text style={styles.claimKey}>{humanizeKey(key)}</Text><Text style={styles.claimValue}>{formatClaimValue(value)}</Text></View>
                    ))}
                  </View>
                </View>
                <View style={styles.modalActions}><Button title="Share Credential" onPress={() => { setShowDetailModal(false); handleShare(selectedCredential); }} variant="primary" fullWidth size="lg" /></View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* Share Modal */}
      <Modal visible={showShareModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Share</Text>
              <TouchableOpacity onPress={() => { setShowShareModal(false); setShareData(null); }} style={styles.closeBtn}><Ionicons name="close" size={24} color={appTheme.colors.text} /></TouchableOpacity>
            </View>
            <ScrollView style={styles.modalScroll}>
              {!shareData ? (
                <View style={styles.shareContent}>
                  <Text style={styles.shareSubtitle}>Select fields to share securely</Text>
                  <View style={styles.claimsList}>
                    {selectedCredential && Object.entries(getCredentialClaims(selectedCredential)).map(([key, value]) => (
                      <TouchableOpacity key={key} style={[styles.claimSelect, selectedClaims.includes(key) && styles.claimSelectActive]} onPress={() => toggleClaim(key)}>
                        <View style={styles.claimInfo}><Text style={styles.claimSelectKey}>{humanizeKey(key)}</Text><Text style={styles.claimSelectValue} numberOfLines={1}>{formatClaimValue(value)}</Text></View>
                        <View style={[styles.checkbox, selectedClaims.includes(key) && styles.checkboxActive]}>{selectedClaims.includes(key) && <Ionicons name="checkmark" size={16} color="#fff" />}</View>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <Button title="Generate QR Code" onPress={handleGenerateQR} variant="primary" fullWidth style={{ marginTop: 24 }} />
                </View>
              ) : (
                <View style={styles.qrContainer}>
                  <Text style={styles.qrTitle}>Verification QR</Text>
                  <View style={styles.qrWrapper}><Image source={{ uri: shareData.qrCode }} style={styles.qrImage} resizeMode="contain" /></View>
                  <View style={styles.shareCodeContainer}><Text style={styles.shareCodeLabel}>Share Code</Text><Text style={styles.shareCodeValue}>{shareData.shareCode}</Text></View>
                  <Button title="Done" onPress={() => { setShowShareModal(false); setShareData(null); }} variant="primary" fullWidth />
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Request Modal */}
      <Modal visible={showRequestModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Request</Text>
              <TouchableOpacity onPress={() => setShowRequestModal(false)} style={styles.closeBtn}><Ionicons name="close" size={24} color={appTheme.colors.text} /></TouchableOpacity>
            </View>
            <ScrollView style={styles.modalScroll}>
              <View style={styles.requestForm}>
                <Text style={styles.formLabel}>1. Category</Text>
                <View style={styles.optionsGrid}>
                  {organizationTypes.map(type => (
                    <TouchableOpacity key={type.id} style={[styles.optionCard, selectedOrganizationType === type.id && styles.optionCardActive]} onPress={() => setSelectedOrganizationType(type.id)}>
                      <Ionicons name="business" size={24} color={selectedOrganizationType === type.id ? '#fff' : appTheme.colors.primary} />
                      <Text style={[styles.optionLabel, selectedOrganizationType === type.id && styles.optionLabelActive]}>{type.name}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                {selectedOrganizationType && (
                  <>
                    <Text style={styles.formLabel}>2. Organization</Text>
                    <View style={styles.listOptions}>
                      {organizations.map(org => (
                        <TouchableOpacity key={org.id} style={[styles.listOption, selectedOrganization === org.id && styles.listOptionActive]} onPress={() => setSelectedOrganization(org.id)}>
                          <Text style={[styles.listOptionLabel, selectedOrganization === org.id && styles.listOptionLabelActive]}>{org.name}</Text>
                          {selectedOrganization === org.id && <Ionicons name="checkmark-circle" size={20} color={appTheme.colors.primary} />}
                        </TouchableOpacity>
                      ))}
                    </View>
                  </>
                )}
                {selectedOrganization && (
                  <>
                    <Text style={styles.formLabel}>3. Credential Type</Text>
                    <View style={styles.listOptions}>
                      {filteredCredentialTypes.map(type => (
                        <TouchableOpacity key={type.id} style={[styles.listOption, selectedCredentialType === type.id && styles.listOptionActive]} onPress={() => setSelectedCredentialType(type.id)}>
                          <Text style={[styles.listOptionLabel, selectedCredentialType === type.id && styles.listOptionLabelActive]}>{type.name}</Text>
                          {selectedCredentialType === type.id && <Ionicons name="checkmark-circle" size={20} color={appTheme.colors.primary} />}
                        </TouchableOpacity>
                      ))}
                    </View>
                  </>
                )}
                <Button title="Submit Request" onPress={handleSubmitRequest} disabled={!selectedCredentialType || isSubmittingRequest} loading={isSubmittingRequest} variant="primary" fullWidth style={{ marginTop: 24 }} />
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: appTheme.spacing.xl,
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    backgroundColor: appTheme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: appTheme.colors.border,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: appTheme.typography.size.title,
    fontWeight: appTheme.typography.weight.heavy,
    color: appTheme.colors.text,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: appTheme.colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: appTheme.radius.pill,
    gap: 4,
  },
  addBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: appTheme.typography.size.captionMd,
  },
  filterBar: {
    paddingBottom: 8,
    gap: 6,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: appTheme.radius.pill,
    backgroundColor: appTheme.colors.background,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  filterChipActive: {
    backgroundColor: appTheme.colors.primary,
    borderColor: appTheme.colors.primary,
  },
  filterText: {
    fontSize: appTheme.typography.size.captionMd,
    fontWeight: '600',
    color: appTheme.colors.textMuted,
  },
  filterTextActive: {
    color: '#fff',
  },
  badgeCount: { backgroundColor: appTheme.colors.warning, width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  badgeCountText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  content: { padding: appTheme.spacing.xl, paddingBottom: 40 },
  loadingContainer: { gap: 12 },
  shareContent: { paddingVertical: 8 },
  credList: { gap: 16 },
  credCard: { backgroundColor: appTheme.colors.surface, borderRadius: appTheme.radius.lg, ...appTheme.shadow.soft, borderWidth: 1, borderColor: appTheme.colors.border, overflow: 'hidden' },
  credCardContent: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 16 },
  credIconContainer: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  credMainInfo: { flex: 1 },
  credTypeTitle: { fontSize: appTheme.typography.size.bodyLg, fontWeight: 'bold', color: appTheme.colors.text },
  credIssuerSub: { fontSize: appTheme.typography.size.captionMd, color: appTheme.colors.textSubtle, marginTop: 2 },
  credStatusRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 6 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 10, fontWeight: 'bold', letterSpacing: 0.5 },
  credActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: appTheme.colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  nationalBar: { height: 4, backgroundColor: appTheme.colors.accent, width: '100%' },
  requestList: { gap: 12 },
  requestCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: appTheme.colors.surface, padding: 16, borderRadius: appTheme.radius.lg, borderWidth: 1, borderColor: appTheme.colors.border, gap: 16 },
  requestIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: appTheme.colors.warningSoft, alignItems: 'center', justifyContent: 'center' },
  requestInfo: { flex: 1 },
  requestType: { fontSize: appTheme.typography.size.bodyMd, fontWeight: 'bold', color: appTheme.colors.text },
  requestOrg: { fontSize: appTheme.typography.size.captionMd, color: appTheme.colors.textMuted },
  requestDate: { fontSize: 10, color: appTheme.colors.textSubtle, marginTop: 2 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 40, 85, 0.4)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: appTheme.colors.surface, borderTopLeftRadius: appTheme.radius.xxl, borderTopRightRadius: appTheme.radius.xxl, height: '90%', paddingVertical: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingBottom: 20, borderBottomWidth: 1, borderBottomColor: appTheme.colors.border },
  modalTitle: { fontSize: appTheme.typography.size.title, fontWeight: 'bold', color: appTheme.colors.text },
  closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: appTheme.colors.background, alignItems: 'center', justifyContent: 'center' },
  modalScroll: { flex: 1, padding: 24 },
  detailHero: { alignItems: 'center', marginBottom: 24 },
  detailIconWrap: { width: 80, height: 80, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 16, ...appTheme.shadow.soft },
  detailType: { fontSize: appTheme.typography.size.titleMd, fontWeight: 'bold', color: appTheme.colors.text, textAlign: 'center' },
  detailIssuer: { fontSize: appTheme.typography.size.bodyMd, color: appTheme.colors.textMuted, marginTop: 4, textAlign: 'center' },
  detailBadge: { marginTop: 12, paddingHorizontal: 12, paddingVertical: 4, borderRadius: appTheme.radius.pill },
  detailBadgeText: { fontSize: 10, fontWeight: 'bold', letterSpacing: 1 },
  detailSection: { marginBottom: 24 },
  sectionLabel: { fontSize: appTheme.typography.size.captionMd, fontWeight: 'bold', color: appTheme.colors.textSubtle, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 },
  claimsCard: { backgroundColor: appTheme.colors.background, borderRadius: appTheme.radius.lg, padding: 16 },
  claimRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: appTheme.colors.border },
  claimKey: { fontSize: appTheme.typography.size.body, color: appTheme.colors.textMuted, flex: 1 },
  claimValue: { fontSize: appTheme.typography.size.body, fontWeight: 'bold', color: appTheme.colors.text, flex: 2, textAlign: 'right' },
  modalActions: { marginTop: 8 },
  shareSubtitle: { fontSize: appTheme.typography.size.body, color: appTheme.colors.textMuted, marginBottom: 20 },
  claimsList: { gap: 10 },
  claimSelect: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderRadius: appTheme.radius.lg, backgroundColor: appTheme.colors.background, borderWidth: 1.5, borderColor: 'transparent' },
  claimSelectActive: { borderColor: appTheme.colors.primary, backgroundColor: appTheme.colors.primarySoft },
  claimInfo: { flex: 1 },
  claimSelectKey: { fontSize: 12, fontWeight: 'bold', color: appTheme.colors.textMuted },
  claimSelectValue: { fontSize: appTheme.typography.size.body, color: appTheme.colors.text },
  checkbox: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: appTheme.colors.borderStrong, alignItems: 'center', justifyContent: 'center' },
  checkboxActive: { backgroundColor: appTheme.colors.primary, borderColor: appTheme.colors.primary },
  qrContainer: { alignItems: 'center' },
  qrTitle: { fontSize: appTheme.typography.size.title, fontWeight: 'bold', color: appTheme.colors.text, marginBottom: 24 },
  qrWrapper: { backgroundColor: '#fff', padding: 20, borderRadius: 24, ...appTheme.shadow.medium, marginBottom: 24 },
  qrImage: { width: 200, height: 200 },
  shareCodeContainer: { backgroundColor: appTheme.colors.background, padding: 16, borderRadius: appTheme.radius.lg, width: '100%', marginBottom: 32, alignItems: 'center' },
  shareCodeLabel: { fontSize: 12, fontWeight: 'bold', color: appTheme.colors.textSubtle, textTransform: 'uppercase' },
  shareCodeValue: { fontSize: 24, fontWeight: 'bold', color: appTheme.colors.primary, letterSpacing: 2, marginTop: 8 },
  requestForm: { gap: 20 },
  formLabel: { fontSize: appTheme.typography.size.bodyMd, fontWeight: 'bold', color: appTheme.colors.text },
  optionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  optionCard: { width: '31%', aspectRatio: 1, backgroundColor: appTheme.colors.background, borderRadius: appTheme.radius.lg, alignItems: 'center', justifyContent: 'center', padding: 10, gap: 8, borderWidth: 1.5, borderColor: 'transparent' },
  optionCardActive: { backgroundColor: appTheme.colors.primarySoft, borderColor: appTheme.colors.primary },
  optionLabel: { fontSize: 10, fontWeight: 'bold', color: appTheme.colors.textMuted, textAlign: 'center' },
  optionLabelActive: { color: appTheme.colors.primary },
  listOptions: { gap: 10 },
  listOption: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: appTheme.colors.background, borderRadius: appTheme.radius.lg, borderWidth: 1.5, borderColor: 'transparent' },
  listOptionActive: { backgroundColor: appTheme.colors.primarySoft, borderColor: appTheme.colors.primary },
  listOptionLabel: { fontSize: appTheme.typography.size.body, fontWeight: '600', color: appTheme.colors.text },
  listOptionLabelActive: { color: appTheme.colors.primary, fontWeight: 'bold' },
});
