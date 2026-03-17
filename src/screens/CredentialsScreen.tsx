import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useState } from 'react';
import { Image, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { Badge, Button, EmptyState, SkeletonLoader } from '../components/common';
import FadeInSection from '../components/common/FadeInSection';
import { appTheme } from '../constants/design';
import { activityService } from '../services/activityService';
import type { Credential, CredentialRequest } from '../services/api/types';
import { credentialRequestService } from '../services/credentialRequestService';
import { credentialService } from '../services/credentialService';
import { presentationService } from '../services/presentationService';
import { walletService } from '../services/walletService';
import { getStatusAccentColor, humanizeKey, isShareable } from '../utils/uiHelpers';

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
  if (typeof item === 'string') {
    return { id: item, name: item };
  }

  if (!item || typeof item !== 'object') {
    return null;
  }

  const record = item as Record<string, unknown>;
  const id =
    (typeof record.id === 'string' && record.id.trim()) ||
    (typeof record.uuid === 'string' && record.uuid.trim()) ||
    undefined;
  const name =
    (typeof record.name === 'string' && record.name.trim()) ||
    (typeof record.title === 'string' && record.title.trim()) ||
    id ||
    `Type ${index + 1}`;
  const description =
    (typeof record.description === 'string' && record.description.trim()) ||
    undefined;

  if (!id) {
    return null;
  }

  return { id, name, description };
};

const normalizeOrganization = (item: unknown, index: number): OrganizationOption | null => {
  if (typeof item === 'string') {
    return { id: item, name: item };
  }

  if (!item || typeof item !== 'object') {
    return null;
  }

  const record = item as Record<string, unknown>;
  const id =
    (typeof record.id === 'string' && record.id.trim()) ||
    (typeof record.uuid === 'string' && record.uuid.trim()) ||
    undefined;
  const name =
    (typeof record.name === 'string' && record.name.trim()) ||
    (typeof record.title === 'string' && record.title.trim()) ||
    id ||
    `Organization ${index + 1}`;
  const organization_type =
    (typeof record.organization_type === 'string' && record.organization_type.trim()) ||
    undefined;
  const organization_type_name =
    (typeof record.organization_type_name === 'string' && record.organization_type_name.trim()) ||
    undefined;

  if (!id) {
    return null;
  }

  return { id, name, organization_type, organization_type_name };
};

const normalizeCredentialType = (item: unknown, index: number): CredentialTypeOption | null => {
  if (typeof item === 'string') {
    return { id: item, name: item };
  }

  if (!item || typeof item !== 'object') {
    return null;
  }

  const record = item as Record<string, unknown>;
  const id =
    (typeof record.id === 'string' && record.id.trim()) ||
    (typeof record.credential_type_id === 'string' && record.credential_type_id.trim()) ||
    (typeof record.uuid === 'string' && record.uuid.trim()) ||
    undefined;
  const name =
    (typeof record.name === 'string' && record.name.trim()) ||
    (typeof record.title === 'string' && record.title.trim()) ||
    (typeof record.credential_type_name === 'string' && record.credential_type_name.trim()) ||
    id ||
    `Type ${index + 1}`;
  const description =
    (typeof record.description === 'string' && record.description.trim()) ||
    undefined;
  const allowed_organization_type =
    (typeof record.allowed_organization_type === 'string' && record.allowed_organization_type.trim()) ||
    undefined;

  if (!id) {
    return null;
  }

  return { id, name, description, allowed_organization_type };
};

export default function CredentialsScreen() {
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCredential, setSelectedCredential] = useState<Credential | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareData, setShareData] = useState<{ 
    qrCode: string; 
    value: string;
    shareLink?: string;
    shareCode?: string;
  } | null>(null);
  
  // Selective Disclosure
  const [selectedClaims, setSelectedClaims] = useState<string[]>([]);
  
  // Filter state
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'revoked' | 'requests'>('all');
  const [pendingRequests, setPendingRequests] = useState<CredentialRequest[]>([]);
  
  // Request form state - 3-step flow
  const [selectedOrganizationType, setSelectedOrganizationType] = useState('');
  const [selectedOrganization, setSelectedOrganization] = useState('');
  const [selectedCredentialType, setSelectedCredentialType] = useState('');
  const [requestNote, setRequestNote] = useState('');
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);
  
  // Data options
  const [organizationTypes, setOrganizationTypes] = useState<OrganizationTypeOption[]>([]);
  const [organizations, setOrganizations] = useState<OrganizationOption[]>([]);
  const [credentialTypes, setCredentialTypes] = useState<CredentialTypeOption[]>([]);
  const [organizationTypesLoading, setOrganizationTypesLoading] = useState(false);
  const [organizationsLoading, setOrganizationsLoading] = useState(false);
  const [credentialTypesLoading, setCredentialTypesLoading] = useState(false);

  // Share form state
  const [verifierOrgId, setVerifierOrgId] = useState('');
  const [verificationRequestId, setVerificationRequestId] = useState('');

  const filteredCredentialTypes = useMemo(() => {
    if (credentialTypes.length === 0) {
      return [];
    }
    if (!selectedOrganizationType) {
      return credentialTypes;
    }
    // Filter credential types by selected organization type if provided
    return credentialTypes.filter(
      (type) => !type.allowed_organization_type || type.allowed_organization_type === selectedOrganizationType
    );
  }, [credentialTypes, selectedOrganizationType]);

  useEffect(() => {
    loadCredentials();
    loadPendingRequests();
    loadOrganizationTypes();
  }, []);

  // Load organizations when organization type changes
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
      // Defensive check: ensure data is an array before setting state
      const dataArray = Array.isArray(data) ? data : [];
      setCredentials(dataArray);
    } catch (error) {
      console.error('Failed to load credentials:', error);
      setCredentials([]); // Set empty array on error
    } finally {
      setIsLoading(false);
    }
  };

  const loadPendingRequests = async () => {
    try {
      const requests = await credentialRequestService.listRequests();
      // Defensive check: ensure requests is an array before setting state
      const requestsArray = Array.isArray(requests) ? requests : [];
      setPendingRequests(requestsArray);
    } catch (error) {
      console.error('Failed to load requests:', error);
      setPendingRequests([]); // Set empty array on error
    }
  };

  const loadOrganizationTypes = async () => {
    setOrganizationTypesLoading(true);
    try {
      const types = await credentialService.listOrganizationTypes();
      const typesArray = Array.isArray(types) ? types : [];
      const normalized = typesArray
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
      const orgsArray = Array.isArray(orgs) ? orgs : [];
      const normalized = orgsArray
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
      const typesArray = Array.isArray(types) ? types : [];
      const normalized = typesArray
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

  const getCredentialIcon = (type: string) => {
    const lowerType = type.toLowerCase();
    
    // Government credentials
    if (lowerType.includes('government') || lowerType.includes('national id')) {
      return 'shield-checkmark';
    }
    if (lowerType.includes('driver') || lowerType.includes('license')) {
      return 'car';
    }
    if (lowerType.includes('passport')) {
      return 'document';
    }
    if (lowerType.includes('birth')) {
      return 'person';
    }
    
    // Employment credentials
    if (lowerType.includes('employment') || lowerType.includes('employment proof')) {
      return 'briefcase';
    }
    if (lowerType.includes('salary')) {
      return 'cash';
    }
    if (lowerType.includes('experience')) {
      return 'star';
    }
    
    // Education credentials
    if (lowerType.includes('degree') || lowerType.includes('university')) {
      return 'school';
    }
    if (lowerType.includes('diploma')) {
      return 'ribbon';
    }
    if (lowerType.includes('certificate') || lowerType.includes('transcript')) {
      return 'checkmark-circle';
    }
    
    // Bank credentials
    if (lowerType.includes('bank') || lowerType.includes('account')) {
      return 'card';
    }
    if (lowerType.includes('credit')) {
      return 'wallet';
    }
    if (lowerType.includes('loan')) {
      return 'trending-up';
    }
    
    // Health credentials
    if (lowerType.includes('health') || lowerType.includes('insurance')) {
      return 'medical';
    }
    if (lowerType.includes('vaccination')) {
      return 'shield';
    }
    if (lowerType.includes('medical')) {
      return 'pulse';
    }
    
    // Professional credentials
    if (lowerType.includes('license') || lowerType.includes('professional')) {
      return 'ribbon';
    }
    if (lowerType.includes('membership')) {
      return 'people';
    }
    
    // Default
    return 'document-text';
  };

  const getOrganizationTypeIcon = (type: string) => {
    const lowerType = type.toLowerCase();
    
    if (lowerType.includes('government') || lowerType.includes('public')) {
      return 'shield-checkmark';
    }
    if (lowerType.includes('education') || lowerType.includes('university') || lowerType.includes('school')) {
      return 'school';
    }
    if (lowerType.includes('health') || lowerType.includes('hospital') || lowerType.includes('medical')) {
      return 'medical';
    }
    if (lowerType.includes('bank') || lowerType.includes('financial')) {
      return 'card';
    }
    if (lowerType.includes('employer') || lowerType.includes('company') || lowerType.includes('business')) {
      return 'briefcase';
    }
    if (lowerType.includes('professional') || lowerType.includes('association')) {
      return 'people';
    }
    
    return 'business';
  };

  const getOrganizationIcon = (name: string, type?: string) => {
    const lowerName = name.toLowerCase();
    const lowerType = type?.toLowerCase() || '';
    
    // Check type first
    if (lowerType.includes('government')) return 'shield-checkmark';
    if (lowerType.includes('education')) return 'school';
    if (lowerType.includes('health')) return 'medical';
    if (lowerType.includes('bank')) return 'card';
    if (lowerType.includes('employer')) return 'briefcase';
    
    // Check name
    if (lowerName.includes('government') || lowerName.includes('ministry')) {
      return 'shield-checkmark';
    }
    if (lowerName.includes('university') || lowerName.includes('college') || lowerName.includes('school')) {
      return 'school';
    }
    if (lowerName.includes('hospital') || lowerName.includes('clinic') || lowerName.includes('health')) {
      return 'medical';
    }
    if (lowerName.includes('bank')) {
      return 'card';
    }
    if (lowerName.includes('company') || lowerName.includes('corp') || lowerName.includes('inc')) {
      return 'briefcase';
    }
    
    return 'business';
  };

  const formatCredentialTypeName = (name: string) => {
    // If name is already formatted (has spaces and capital letters), return as is
    if (name.includes(' ') && /[A-Z]/.test(name)) {
      return name;
    }

    // Convert snake_case or kebab-case to Title Case
    return name
      .replace(/[_-]/g, ' ') // Replace underscores and hyphens with spaces
      .split(' ')
      .map(word => {
        // Handle common abbreviations
        const upper = word.toUpperCase();
        if (['ID', 'DID', 'SSN', 'NID', 'QR', 'PIN', 'OTP', 'KYC', 'AML'].includes(upper)) {
          return upper;
        }
        // Capitalize first letter of each word
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      })
      .join(' ');
  };

  const handleViewDetails = (credential: Credential) => {
    const typeLabel = credential.credential_type_name ?? credential.credential_type;
    setSelectedCredential(credential);
    setShowDetailModal(true);
    // Record activity
    activityService.recordActivity(
      'credential_viewed',
      `Viewed ${typeLabel}`,
      `Opened details for ${typeLabel}`,
      credential.id,
      typeLabel
    );
  };

  const handleShare = (credential: Credential) => {
    setSelectedCredential(credential);
    setVerifierOrgId('');
    setVerificationRequestId('');
    
    // Default: select all claims
    if (credential.credential_data) {
      setSelectedClaims(Object.keys(credential.credential_data));
    } else {
      setSelectedClaims([]);
    }
    
    setShowShareModal(true);
  };

  const toggleClaim = (claim: string) => {
    setSelectedClaims(prev => 
      prev.includes(claim) 
        ? prev.filter(c => c !== claim) 
        : [...prev, claim]
    );
  };

  const handleSelectAllClaims = () => {
    if (selectedCredential?.credential_data) {
      setSelectedClaims(Object.keys(selectedCredential.credential_data));
    }
  };

  const handleDeselectAllClaims = () => {
    setSelectedClaims([]);
  };

  const handleOpenRequestModal = async () => {
    // Check if user has a wallet first (following the workflow)
    try {
      const wallets = await walletService.listWallets();
      if (!wallets || wallets.length === 0) {
        alert('You need to create a wallet first before requesting credentials. Please create a wallet in Settings.');
        return;
      }
    } catch (error) {
      console.error('Failed to check wallet:', error);
      alert('Unable to verify wallet. Please ensure you have created a wallet in Settings.');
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
      alert('Please select organization and credential type');
      return;
    }

    setIsSubmittingRequest(true);
    try {
      const requestData: Record<string, unknown> = {
        note: requestNote,
        requested_at: new Date().toISOString(),
      };

      await credentialRequestService.createRequest(
        selectedOrganization,
        selectedCredentialType,
        requestData
      );

      alert('Credential request submitted successfully!');
      setShowRequestModal(false);
      setSelectedOrganization('');
      setSelectedCredentialType('');
      setRequestNote('');
      loadPendingRequests(); // Reload requests
      
      // Record activity
      const typeLabel =
        credentialTypes.find((type) => type.id === selectedCredentialType)?.name ??
        selectedCredentialType;
      activityService.recordActivity(
        'request',
        `Requested ${typeLabel}`,
        `Sent credential request to ${selectedOrganization}`,
        undefined,
        typeLabel
      );
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Failed to submit request';
      alert(errorMsg);
    } finally {
      setIsSubmittingRequest(false);
    }
  };

  // Share modal inline validation error
  const [shareValidationError, setShareValidationError] = useState<string | null>(null);

  const handleGenerateQR = async () => {
    if (!selectedCredential) return;

    if (selectedClaims.length === 0) {
      setShareValidationError('Please select at least one field to disclose.');
      return;
    }
    setShareValidationError(null);

    try {
      const presentation = await presentationService.createPresentation(
        [selectedCredential.id],
        verifierOrgId.trim() || null,
        verificationRequestId.trim() || null,
        selectedClaims
      );

      const payload = presentation.presentation_jwt ?? presentation.id;
      const qrCode = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(payload)}`;
      
      const shareLink = presentationService.generateShareLink(presentation.id);
      const shareCode = presentationService.generateShareCode(presentation.id);

      setShareData({ 
        qrCode, 
        value: payload,
        shareLink,
        shareCode
      });
      setShowShareModal(false);
      
      // Record activity
      const typeLabel = selectedCredential.credential_type_name ?? selectedCredential.credential_type;
      activityService.recordActivity(
        'share',
        `Shared ${typeLabel}`,
        `Generated QR code for ${typeLabel} with ${selectedClaims.length} disclosed claims`,
        selectedCredential.id,
        typeLabel
      );
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Failed to generate QR code';
      alert(errorMsg);
    }
  };

  // Filter credentials based on active filter
  const getFilteredData = () => {
    if (activeFilter === 'requests') {
      return { type: 'requests', data: pendingRequests };
    }
    
    let filtered = credentials;
    if (activeFilter === 'active') {
      filtered = credentials.filter(c => c.status === 'active');
    } else if (activeFilter === 'revoked') {
      filtered = credentials.filter(c => c.status === 'revoked' || c.status === 'expired');
    }
    
    return { type: 'credentials', data: filtered };
  };

  const filteredData = getFilteredData();
  const activeCount = credentials.filter(c => c.status === 'active').length;
  const revokedCount = credentials.filter(c => c.status === 'revoked' || c.status === 'expired').length;
  const requestsCount = pendingRequests.length;
  
  const selectedCredentialData =
    selectedCredential && 'credential_data' in selectedCredential
      ? (selectedCredential as { credential_data?: Record<string, unknown> }).credential_data
      : undefined;

  return (
    <View style={{ flex: 1, backgroundColor: appTheme.colors.background }}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <FadeInSection>
          <Text style={styles.title}>My Credentials</Text>
          <Text style={styles.subtitle}>Manage your verifiable credentials</Text>
        </FadeInSection>

        {/* Filter Buttons */}
        <FadeInSection delay={20}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
            <TouchableOpacity
              style={[styles.filterButton, activeFilter === 'all' && styles.filterButtonActive]}
              onPress={() => setActiveFilter('all')}>
              <Text style={[styles.filterText, activeFilter === 'all' && styles.filterTextActive]}>
                All ({credentials.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.filterButton, activeFilter === 'active' && styles.filterButtonActive]}
              onPress={() => setActiveFilter('active')}>
              <Ionicons
                name="checkmark-circle"
                size={16}
                color={activeFilter === 'active' ? '#fff' : appTheme.colors.success}
                style={{ marginRight: 4 }}
              />
              <Text style={[styles.filterText, activeFilter === 'active' && styles.filterTextActive]}>
                Valid ({activeCount})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.filterButton, activeFilter === 'revoked' && styles.filterButtonActive]}
              onPress={() => setActiveFilter('revoked')}>
              <Ionicons
                name="close-circle"
                size={16}
                color={activeFilter === 'revoked' ? '#fff' : appTheme.colors.danger}
                style={{ marginRight: 4 }}
              />
              <Text style={[styles.filterText, activeFilter === 'revoked' && styles.filterTextActive]}>
                Invalid ({revokedCount})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.filterButton, activeFilter === 'requests' && styles.filterButtonActive]}
              onPress={() => setActiveFilter('requests')}>
              <Ionicons
                name="time"
                size={16}
                color={activeFilter === 'requests' ? '#fff' : appTheme.colors.warning}
                style={{ marginRight: 4 }}
              />
              <Text style={[styles.filterText, activeFilter === 'requests' && styles.filterTextActive]}>
                My Requests ({requestsCount})
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </FadeInSection>

        <FadeInSection delay={40}>
          <Button
            title="Request New Credential"
            onPress={handleOpenRequestModal}
            fullWidth
          />
        </FadeInSection>

        {isLoading ? (
          <View style={styles.skeletonList}>
            {[0, 1, 2, 3].map((i) => (
              <SkeletonLoader key={i} width="100%" height={120} borderRadius={appTheme.radius.lg} />
            ))}
          </View>
        ) : filteredData.type === 'requests' ? (
          // Show pending requests
          pendingRequests.length === 0 ? (
            <EmptyState
              icon="time-outline"
              title="No pending requests"
              subtitle="Your credential requests will appear here"
            />
          ) : (
            pendingRequests.map((request, index) => (
              <FadeInSection key={request.id} delay={80 + index * 40}>
                <View style={styles.card}>
                  <View style={styles.header}>
                    <View style={styles.headerLeft}>
                      <Ionicons name="hourglass" size={24} color={appTheme.colors.warning} />
                      <Text style={styles.cardTitle}>
                        {formatCredentialTypeName(request.credential_type_name ?? request.credential_type)}
                      </Text>
                    </View>
                    <Badge
                      label={request.status.toUpperCase()}
                      tone={request.status === 'approved' || request.status === 'issued' ? 'success' : 'warning'}
                    />
                  </View>
                  <Text style={styles.issuer}>
                    Organization: {request.organization_name ?? request.organization}
                  </Text>
                  <Text style={styles.date}>
                    Requested: {new Date(request.created_at).toLocaleDateString()}
                  </Text>
                  {'note' in (request.request_data ?? {}) && typeof (request.request_data as any).note === 'string' && (
                    <View style={styles.noteContainer}>
                      <Text style={styles.noteLabel}>Note:</Text>
                      <Text style={styles.noteText}>{(request.request_data as { note: string }).note}</Text>
                    </View>
                  )}
                </View>
              </FadeInSection>
            ))
          )
        ) : filteredData.data.length === 0 ? (
          <EmptyState
            icon={activeFilter === 'active' ? 'checkmark-circle-outline' : activeFilter === 'revoked' ? 'ban-outline' : 'id-card-outline'}
            title={activeFilter === 'active' ? 'No valid credentials' : activeFilter === 'revoked' ? 'No invalid credentials' : 'No credentials found'}
            subtitle="Your credentials will appear here once issued"
          />
        ) : (
          // Show credentials with accent strip + conditional share button
          filteredData.data.map((credential, index) => {
            const typeName = credential.credential_type_name ?? credential.credential_type;
            const accentColor = getStatusAccentColor(credential.status);
            const shareable = isShareable(credential.status);
            return (
              <FadeInSection key={credential.id} delay={80 + index * 40}>
                <View style={[styles.card, styles.cardWithAccent]}>
                  {/* Status accent strip */}
                  <View style={[styles.accentStrip, { backgroundColor: accentColor }]} />
                  <View style={styles.cardBody}>
                    <View style={styles.header}>
                      <View style={styles.headerLeft}>
                        <Ionicons
                          name={getCredentialIcon(typeName)}
                          size={24}
                          color={appTheme.colors.primary}
                        />
                        <Text style={styles.cardTitle}>
                          {formatCredentialTypeName(typeName)}
                        </Text>
                      </View>
                      <Badge
                        label={credential.status.toUpperCase()}
                        tone={credential.status === 'active' ? 'success' : 'error'}
                      />
                    </View>
                    <Text style={styles.issuer}>
                      Issued by: {credential.organization_name ?? credential.organization}
                    </Text>
                    {'issued_at' in credential && (
                      <Text style={styles.date}>
                        Issued: {new Date(credential.issued_at).toLocaleDateString()}
                      </Text>
                    )}
                    {'expires_at' in credential && credential.expires_at && (
                      <Text style={styles.date}>
                        Expires: {new Date(credential.expires_at).toLocaleDateString()}
                      </Text>
                    )}
                    <View style={styles.actions}>
                      <Button
                        title="View Details"
                        variant="outline"
                        style={styles.actionButton}
                        onPress={() => {
                          if ('credential_jwt' in credential) {
                            handleViewDetails(credential as Credential);
                          }
                        }}
                      />
                      {shareable ? (
                        <Button
                          title="Share"
                          variant="secondary"
                          style={styles.actionButton}
                          onPress={() => {
                            if ('credential_jwt' in credential) {
                              handleShare(credential as Credential);
                            }
                          }}
                        />
                      ) : (
                        <View style={styles.notShareable}>
                          <Ionicons name="ban-outline" size={14} color={appTheme.colors.textSubtle} />
                          <Text style={styles.notShareableText}>Not Shareable</Text>
                        </View>
                      )}
                    </View>
                  </View>
                </View>
              </FadeInSection>
            );
          })
        )}
      </ScrollView>

      {/* Detail Modal */}
      <Modal visible={showDetailModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.detailModalSheet}>
            {/* Sheet handle */}
            <View style={styles.sheetHandle} />

            {/* Header */}
            <View style={styles.detailModalHeader}>
              <View style={styles.detailModalHeaderLeft}>
                {selectedCredential && (
                  <View style={styles.detailModalIconWrap}>
                    <Ionicons
                      name={getCredentialIcon(selectedCredential.credential_type_name ?? selectedCredential.credential_type)}
                      size={26}
                      color={appTheme.colors.primary}
                    />
                  </View>
                )}
                <View>
                  <Text style={styles.detailModalTitle}>
                    {selectedCredential
                      ? formatCredentialTypeName(selectedCredential.credential_type_name ?? selectedCredential.credential_type)
                      : 'Credential Details'}
                  </Text>
                  <Text style={styles.detailModalSubtitle}>Credential Details</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.detailCloseBtn} onPress={() => setShowDetailModal(false)}>
                <Ionicons name="close" size={20} color={appTheme.colors.textMuted} />
              </TouchableOpacity>
            </View>

            {selectedCredential && (
              <ScrollView style={styles.detailScrollBody} showsVerticalScrollIndicator={false}>

                {/* Status + Issuer hero card */}
                <View style={styles.detailHeroCard}>
                  <View style={styles.detailHeroRow}>
                    <View style={styles.detailHeroItem}>
                      <Text style={styles.detailHeroLabel}>Status</Text>
                      <Badge
                        label={selectedCredential.status.toUpperCase()}
                        tone={selectedCredential.status === 'active' ? 'success' : 'error'}
                      />
                    </View>
                    <View style={styles.detailHeroDivider} />
                    <View style={styles.detailHeroItem}>
                      <Text style={styles.detailHeroLabel}>Issued By</Text>
                      <Text style={styles.detailHeroValue} numberOfLines={2}>
                        {selectedCredential.organization_name ?? selectedCredential.organization}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Dates section */}
                <View style={styles.detailSectionCard}>
                  <View style={styles.detailSectionHeader}>
                    <Ionicons name="calendar-outline" size={16} color={appTheme.colors.primary} />
                    <Text style={styles.detailSectionTitle}>Validity Period</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailRowLabel}>Issued At</Text>
                    <Text style={styles.detailRowValue}>
                      {new Date(selectedCredential.issued_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                    </Text>
                  </View>
                  {selectedCredential.expires_at && (
                    <View style={[styles.detailRow, { borderBottomWidth: 0 }]}>
                      <Text style={styles.detailRowLabel}>Expires At</Text>
                      <Text style={[styles.detailRowValue, selectedCredential.status !== 'active' && { color: appTheme.colors.danger }]}>
                        {new Date(selectedCredential.expires_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Identity section */}
                <View style={styles.detailSectionCard}>
                  <View style={styles.detailSectionHeader}>
                    <Ionicons name="finger-print-outline" size={16} color={appTheme.colors.primary} />
                    <Text style={styles.detailSectionTitle}>Identity</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailRowLabel}>Organization ID</Text>
                    <Text style={styles.detailRowValueMono} numberOfLines={1}>{selectedCredential.organization}</Text>
                  </View>
                  <View style={[styles.detailRow, { borderBottomWidth: 0 }]}>
                    <Text style={styles.detailRowLabel}>Holder DID</Text>
                    <Text style={styles.detailRowValueMono} numberOfLines={2}>{selectedCredential.holder_did}</Text>
                  </View>
                </View>

                {/* Credential data */}
                {selectedCredentialData && Object.keys(selectedCredentialData).length > 0 && (
                  <View style={styles.detailSectionCard}>
                    <View style={styles.detailSectionHeader}>
                      <Ionicons name="list-outline" size={16} color={appTheme.colors.primary} />
                      <Text style={styles.detailSectionTitle}>Credential Data</Text>
                    </View>
                    {Object.entries(selectedCredentialData).map(([key, value], idx, arr) => (
                      <View key={key} style={[styles.detailRow, idx === arr.length - 1 && { borderBottomWidth: 0 }]}>
                        <Text style={styles.detailRowLabel}>{humanizeKey(key)}</Text>
                        <Text style={styles.detailRowValue}>{String(value)}</Text>
                      </View>
                    ))}
                  </View>
                )}

                {/* JWT section */}
                {selectedCredential.credential_jwt && (
                  <View style={styles.detailSectionCard}>
                    <View style={styles.detailSectionHeader}>
                      <Ionicons name="code-slash-outline" size={16} color={appTheme.colors.primary} />
                      <Text style={styles.detailSectionTitle}>Credential JWT</Text>
                    </View>
                    <View style={styles.jwtBox}>
                      <Text style={styles.jwtText} numberOfLines={5}>{selectedCredential.credential_jwt}</Text>
                    </View>
                  </View>
                )}

                <View style={{ height: 8 }} />
              </ScrollView>
            )}

            <View style={styles.detailModalFooter}>
              <Button title="Close" variant="outline" onPress={() => setShowDetailModal(false)} fullWidth size="lg" />
            </View>
          </View>
        </View>
      </Modal>

      {/* Request Modal */}
      <Modal visible={showRequestModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Request Credential</Text>
              <TouchableOpacity onPress={() => setShowRequestModal(false)}>
                <Ionicons name="close" size={28} color={appTheme.colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {/* Step indicator */}
              {(() => {
                const currentStep = selectedOrganizationType
                  ? selectedOrganization
                    ? 3
                    : 2
                  : 1;
                const steps = ['Org Type', 'Organization', 'Credential Type'];
                return (
                  <View style={styles.stepIndicator}>
                    {steps.map((label, i) => {
                      const stepNum = i + 1;
                      const isCompleted = stepNum < currentStep;
                      const isActive = stepNum === currentStep;
                      return (
                        <React.Fragment key={label}>
                          <View style={styles.stepItem}>
                            <View
                              style={[
                                styles.stepCircle,
                                isCompleted && styles.stepCircleCompleted,
                                isActive && styles.stepCircleActive,
                              ]}
                            >
                              {isCompleted ? (
                                <Ionicons name="checkmark" size={14} color="#fff" />
                              ) : (
                                <Text style={[styles.stepNumber, isActive && styles.stepNumberActive]}>
                                  {stepNum}
                                </Text>
                              )}
                            </View>
                            <Text
                              style={[
                                styles.stepLabel,
                                isActive && styles.stepLabelActive,
                                isCompleted && styles.stepLabelCompleted,
                              ]}
                            >
                              {label}
                            </Text>
                          </View>
                          {i < steps.length - 1 && (
                            <View
                              style={[
                                styles.stepConnector,
                                isCompleted && styles.stepConnectorCompleted,
                              ]}
                            />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </View>
                );
              })()}

              <Text style={styles.infoText}>
                Select organization type, organization, and credential type to request
              </Text>

              <View style={styles.formSection}>
                <Text style={styles.formLabel}>1. Select Organization Type *</Text>
                {organizationTypesLoading ? (
                  <Text style={styles.emptyText}>Loading organization types...</Text>
                ) : organizationTypes.length > 0 ? (
                  <ScrollView style={styles.optionList} nestedScrollEnabled>
                    {organizationTypes.map(item => (
                      <TouchableOpacity
                        key={item.id}
                        style={[
                          styles.optionItem,
                          selectedOrganizationType === item.id && styles.optionItemSelected,
                        ]}
                        onPress={() => {
                          setSelectedOrganizationType(item.id);
                          setSelectedOrganization('');
                          setSelectedCredentialType('');
                        }}>
                        <View style={styles.optionIconContainer}>
                          <Ionicons 
                            name={getOrganizationTypeIcon(item.name)} 
                            size={28} 
                            color={selectedOrganizationType === item.id ? appTheme.colors.primary : appTheme.colors.textSubtle}
                          />
                        </View>
                        <Text
                          style={[
                            styles.optionItemText,
                            selectedOrganizationType === item.id && styles.optionItemTextSelected,
                          ]}>
                          {item.name}
                        </Text>
                        {selectedOrganizationType === item.id && (
                          <Ionicons name="checkmark-circle" size={24} color={appTheme.colors.primary} />
                        )}
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                ) : (
                  <Text style={styles.emptyText}>No organization types available</Text>
                )}
              </View>

              <View style={styles.formSection}>
                <Text style={styles.formLabel}>2. Select Organization *</Text>
                {organizationsLoading ? (
                  <Text style={styles.emptyText}>Loading organizations...</Text>
                ) : !selectedOrganizationType ? (
                  <Text style={styles.emptyText}>Please select organization type first</Text>
                ) : organizations.length > 0 ? (
                  <ScrollView style={styles.optionList} nestedScrollEnabled>
                    {organizations.map(item => (
                      <TouchableOpacity
                        key={item.id}
                        style={[
                          styles.optionItem,
                          selectedOrganization === item.id && styles.optionItemSelected,
                        ]}
                        onPress={() => {
                          setSelectedOrganization(item.id);
                          setSelectedCredentialType('');
                        }}>
                        <View style={styles.optionIconContainer}>
                          <Ionicons 
                            name={getOrganizationIcon(item.name, item.organization_type_name)} 
                            size={28} 
                            color={selectedOrganization === item.id ? appTheme.colors.primary : appTheme.colors.textSubtle}
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text
                            style={[
                              styles.optionItemText,
                              selectedOrganization === item.id && styles.optionItemTextSelected,
                            ]}>
                            {item.name}
                          </Text>
                          {item.organization_type_name && (
                            <Text style={styles.optionItemSubtext}>
                              {item.organization_type_name}
                            </Text>
                          )}
                        </View>
                        {selectedOrganization === item.id && (
                          <Ionicons name="checkmark-circle" size={24} color={appTheme.colors.primary} />
                        )}
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                ) : (
                  <Text style={styles.emptyText}>No organizations available for this type</Text>
                )}
              </View>

              <View style={styles.formSection}>
                <Text style={styles.formLabel}>3. Select Credential Type *</Text>
                {credentialTypesLoading ? (
                  <Text style={styles.emptyText}>Loading credential types...</Text>
                ) : !selectedOrganizationType ? (
                  <Text style={styles.emptyText}>Please select organization type first</Text>
                ) : !selectedOrganization ? (
                  <Text style={styles.emptyText}>Please select organization first</Text>
                ) : filteredCredentialTypes.length > 0 ? (
                  <ScrollView style={styles.optionList} nestedScrollEnabled>
                    {filteredCredentialTypes.map(item => (
                      <TouchableOpacity
                        key={item.id}
                        style={[
                          styles.optionItem,
                          selectedCredentialType === item.id && styles.optionItemSelected,
                        ]}
                        onPress={() => setSelectedCredentialType(item.id)}>
                        <View style={styles.optionIconContainer}>
                          <Ionicons 
                            name={getCredentialIcon(item.name)} 
                            size={28} 
                            color={selectedCredentialType === item.id ? appTheme.colors.primary : appTheme.colors.textSubtle}
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text
                            style={[
                              styles.optionItemText,
                              selectedCredentialType === item.id && styles.optionItemTextSelected,
                            ]}>
                            {formatCredentialTypeName(item.name)}
                          </Text>
                          {item.description ? (
                            <Text style={styles.optionItemSubtext}>{item.description}</Text>
                          ) : item.allowed_organization_type ? (
                            <Text style={styles.optionItemSubtext}>{item.allowed_organization_type}</Text>
                          ) : null}
                        </View>
                        {selectedCredentialType === item.id && (
                          <Ionicons name="checkmark-circle" size={24} color={appTheme.colors.primary} />
                        )}
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                ) : (
                  <Text style={styles.emptyText}>No credential types available for this organization type</Text>
                )}
              </View>

              {selectedCredentialType && (
                <View style={styles.formSection}>
                  <Text style={styles.formLabel}>Additional Notes (Optional)</Text>
                  <View style={styles.textAreaContainer}>
                    <TextInput
                      style={styles.textArea}
                      placeholder="Add any additional information or requirements..."
                      placeholderTextColor={appTheme.colors.textSubtle}
                      multiline
                      numberOfLines={4}
                      value={requestNote}
                      onChangeText={setRequestNote}
                      textAlignVertical="top"
                    />
                  </View>
                </View>
              )}
            </ScrollView>

            <View style={styles.modalFooter}>
              <Button
                title="Cancel"
                variant="secondary"
                style={styles.footerButton}
                onPress={() => setShowRequestModal(false)}
              />
              <Button
                title={isSubmittingRequest ? 'Submitting...' : 'Submit Request'}
                style={styles.footerButton}
                onPress={handleSubmitRequest}
                disabled={!selectedOrganization || !selectedCredentialType || isSubmittingRequest}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Share Modal - Selective Disclosure */}
      <Modal visible={showShareModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Share Credential</Text>
              <TouchableOpacity onPress={() => setShowShareModal(false)}>
                <Ionicons name="close" size={28} color={appTheme.colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={styles.infoText}>
                Select the data you want to share to generate a QR code and shareable link
              </Text>

              {selectedCredential && selectedCredential.credential_data && (
                <View style={[styles.formSection, { marginBottom: 100 }]}>
                  <View style={styles.disclosureHeader}>
                    <View>
                      <Text style={styles.formLabel}>Select Data to Disclose</Text>
                      <Text style={styles.infoTextSubtle}>
                        {selectedClaims.length} of {Object.keys(selectedCredential.credential_data).length} fields selected
                      </Text>
                    </View>
                    <View style={styles.selectionHelpers}>
                      <TouchableOpacity onPress={handleSelectAllClaims}>
                        <Text style={styles.helperText}>All</Text>
                      </TouchableOpacity>
                      <Text style={styles.helperSeparator}>|</Text>
                      <TouchableOpacity onPress={handleDeselectAllClaims}>
                        <Text style={styles.helperText}>None</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  {Object.entries(selectedCredential.credential_data).map(([claim, value]) => {
                    const checked = selectedClaims.includes(claim);
                    return (
                      <TouchableOpacity
                        key={claim}
                        style={[
                          styles.fieldOption,
                          checked
                            ? { backgroundColor: appTheme.colors.primarySoft, borderColor: appTheme.colors.primary }
                            : { backgroundColor: appTheme.colors.surface, borderColor: appTheme.colors.border },
                        ]}
                        activeOpacity={0.8}
                        onPress={() => toggleClaim(claim)}
                      >
                        <View style={[styles.checkbox, checked && { backgroundColor: appTheme.colors.primary, borderColor: appTheme.colors.primary }]}>
                          {checked && <Ionicons name="checkmark" size={14} color="#fff" />}
                        </View>
                        <Text style={styles.fieldLabel}>{humanizeKey(claim)}</Text>
                        <Text style={styles.fieldValuePreview} numberOfLines={1}>
                          {String(value)}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}

            </ScrollView>

            {shareValidationError && (
              <Text style={styles.validationError}>{shareValidationError}</Text>
            )}
            <Button
              title="Generate QR & Share Code"
              onPress={handleGenerateQR}
              fullWidth
            />
          </View>
        </View>
      </Modal>

      {/* QR Code Modal with Alternative Link */}
      <Modal visible={!!shareData} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Share Presentation</Text>
              <TouchableOpacity onPress={() => setShareData(null)}>
                <Ionicons name="close" size={28} color={appTheme.colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.qrContainer}>
                {shareData && (
                  <>
                    <Image source={{ uri: shareData.qrCode }} style={styles.qrImage} />
                    <Text style={styles.qrText}>Scan to verify credential</Text>
                  </>
                )}
              </View>

              {shareData?.shareCode && (
                <View style={styles.shareOptionContainer}>
                  <Text style={styles.shareLabel}>Alternative Share Code</Text>
                  <View style={styles.codeContainer}>
                    <Text style={styles.shareCodeText}>{shareData.shareCode}</Text>
                    <TouchableOpacity onPress={() => alert('Code copied!')}>
                      <Ionicons name="copy-outline" size={20} color={appTheme.colors.primary} />
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {shareData?.shareLink && (
                <View style={styles.shareOptionContainer}>
                  <Text style={styles.shareLabel}>Verification Link</Text>
                  <View style={styles.linkContainer}>
                    <Text style={styles.shareLinkText} numberOfLines={1}>{shareData.shareLink}</Text>
                    <TouchableOpacity onPress={() => alert('Link copied!')}>
                      <Ionicons name="link-outline" size={20} color={appTheme.colors.primary} />
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </ScrollView>

            <Button title="Close" onPress={() => setShareData(null)} fullWidth />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: appTheme.spacing.screenH,
    paddingTop: appTheme.spacing.screenTop,
    paddingBottom: 132,
    gap: 12,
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
    marginBottom: appTheme.spacing.sm,
  },
  filterContainer: {
    marginBottom: appTheme.spacing.md,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: appTheme.spacing.lg,
    paddingVertical: appTheme.spacing.sm,
    borderRadius: appTheme.radius.pill,
    backgroundColor: appTheme.colors.surface,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    marginRight: appTheme.spacing.sm,
  },
  filterButtonActive: {
    backgroundColor: appTheme.colors.primary,
    borderColor: appTheme.colors.primary,
  },
  filterText: {
    fontSize: appTheme.typography.size.body,
    fontWeight: appTheme.typography.weight.semibold,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyBody,
  },
  filterTextActive: {
    color: '#fff',
  },
  loadingText: {
    textAlign: 'center',
    color: appTheme.colors.textMuted,
    fontSize: appTheme.typography.size.body,
    marginTop: 20,
  },
  emptyText: {
    textAlign: 'center',
    color: appTheme.colors.textMuted,
    fontSize: appTheme.typography.size.body,
    marginTop: 20,
  },
  card: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.xl,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    padding: appTheme.spacing.lg,
    gap: 12,
    ...appTheme.shadow.soft,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  cardTitle: {
    flex: 1,
    fontSize: appTheme.typography.size.bodyLg,
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyHeading,
  },
  issuer: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
  },
  date: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
  },
  noteContainer: {
    marginTop: appTheme.spacing.sm,
    padding: appTheme.spacing.sm,
    backgroundColor: appTheme.colors.background,
    borderRadius: appTheme.radius.sm,
  },
  noteLabel: {
    fontSize: appTheme.typography.size.caption,
    fontWeight: appTheme.typography.weight.semibold,
    color: appTheme.colors.textMuted,
    fontFamily: appTheme.typography.familyBody,
    marginBottom: 4,
  },
  noteText: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyBody,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  actionButton: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(13, 27, 42, 0.55)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: appTheme.colors.background,
    borderRadius: appTheme.radius.xl,
    padding: appTheme.spacing.xl,
    width: '100%',
    maxHeight: '80%',
    ...appTheme.shadow.strong,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: appTheme.spacing.lg,
  },
  modalTitle: {
    fontSize: appTheme.typography.size.title,
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyHeading,
  },
  modalBody: {
    marginBottom: appTheme.spacing.lg,
  },
  detailSection: {
    marginBottom: appTheme.spacing.lg,
  },
  detailLabel: {
    fontSize: appTheme.typography.size.caption,
    fontWeight: appTheme.typography.weight.semibold,
    color: appTheme.colors.textMuted,
    fontFamily: appTheme.typography.familyBody,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  detailValue: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyBody,
  },
  dataRow: {
    flexDirection: 'row',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: appTheme.colors.border,
  },
  dataKey: {
    fontSize: appTheme.typography.size.body,
    fontWeight: appTheme.typography.weight.semibold,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyBody,
    width: 120,
  },
  dataValue: {
    flex: 1,
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.textMuted,
    fontFamily: appTheme.typography.familyBody,
  },
  infoText: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.textMuted,
    fontFamily: appTheme.typography.familyBody,
    marginBottom: appTheme.spacing.lg,
    textAlign: 'center',
  },
  formSection: {
    marginBottom: appTheme.spacing.xl,
  },
  formLabel: {
    fontSize: appTheme.typography.size.body,
    fontWeight: appTheme.typography.weight.semibold,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyBody,
    marginBottom: appTheme.spacing.sm,
  },
  selectionOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: appTheme.spacing.md,
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    marginBottom: appTheme.spacing.sm,
  },
  selectionOptionActive: {
    borderColor: appTheme.colors.primary,
    backgroundColor: appTheme.colors.primarySoft,
  },
  radioButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: appTheme.colors.primary,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioButtonInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: appTheme.colors.primary,
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: appTheme.typography.size.body,
    fontWeight: appTheme.typography.weight.semibold,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyBody,
  },
  optionSubtitle: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
    marginTop: 2,
  },
  textAreaContainer: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    padding: appTheme.spacing.md,
  },
  textArea: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyBody,
    minHeight: 80,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 10,
    marginTop: appTheme.spacing.md,
  },
  footerButton: {
    flex: 1,
  },
  requestOption: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    padding: appTheme.spacing.md,
    marginBottom: appTheme.spacing.md,
    gap: 8,
  },
  optionIssuer: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
  },
  fieldOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: appTheme.spacing.md,
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    marginBottom: appTheme.spacing.sm,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: appTheme.colors.primary,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldLabel: {
    fontSize: appTheme.typography.size.body,
    fontWeight: appTheme.typography.weight.semibold,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyBody,
    textTransform: 'capitalize',
    flex: 1,
  },
  fieldValuePreview: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textMuted,
    fontFamily: appTheme.typography.familyBody,
  },
  infoTextSubtle: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
    marginBottom: 8,
  },
  disclosureHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  selectionHelpers: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: appTheme.colors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  helperText: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.primary,
    fontWeight: appTheme.typography.weight.bold,
  },
  helperSeparator: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.primary,
    opacity: 0.3,
  },
  shareOptionContainer: {
    marginTop: 16,
    padding: 12,
    backgroundColor: appTheme.colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
  },
  shareLabel: {
    fontSize: appTheme.typography.size.caption,
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.textMuted,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  codeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: appTheme.colors.background,
    padding: 12,
    borderRadius: 6,
  },
  shareCodeText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: appTheme.colors.primary,
    letterSpacing: 2,
  },
  linkContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: appTheme.colors.background,
    padding: 12,
    borderRadius: 6,
  },
  shareLinkText: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.text,
    flex: 1,
    marginRight: 8,
  },
  qrContainer: {
    alignItems: 'center',
    paddingVertical: appTheme.spacing.xl,
  },
  qrImage: {
    width: 200,
    height: 200,
    marginBottom: appTheme.spacing.lg,
  },
  qrText: {
    fontSize: appTheme.typography.size.body,
    fontWeight: appTheme.typography.weight.semibold,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyBody,
    marginBottom: appTheme.spacing.sm,
  },
  qrUrl: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
    textAlign: 'center',
  },
  optionList: {
    maxHeight: 200,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    backgroundColor: appTheme.colors.surface,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: appTheme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: appTheme.colors.border,
    gap: appTheme.spacing.sm,
  },
  optionItemSelected: {
    backgroundColor: appTheme.colors.primarySoft,
  },
  optionItemDisabled: {
    opacity: 0.6,
  },
  optionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: appTheme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: appTheme.spacing.sm,
  },
  optionItemContent: {
    flex: 1,
  },
  optionItemText: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyBody,
    fontWeight: appTheme.typography.weight.medium,
  },
  optionItemTextSelected: {
    color: appTheme.colors.primary,
    fontWeight: appTheme.typography.weight.bold,
  },
  optionItemTextDisabled: {
    color: appTheme.colors.textSubtle,
  },
  optionItemSubtext: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
    marginTop: 2,
  },
  // Accent strip card layout
  cardWithAccent: {
    flexDirection: 'row',
    padding: 0,
    overflow: 'hidden',
  },
  accentStrip: {
    width: 4,
  },
  cardBody: {
    flex: 1,
    padding: appTheme.spacing.lg,
    gap: 8,
  },
  // Not shareable indicator
  notShareable: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    backgroundColor: appTheme.colors.surface,
  },
  notShareableText: {
    fontSize: appTheme.typography.size.caption,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textSubtle,
  },
  // Skeleton list
  skeletonList: {
    gap: appTheme.spacing.sm,
  },
  // Claim rows in Detail Modal
  claimRow: {
    flexDirection: 'row',
    paddingVertical: appTheme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: appTheme.colors.border,
    gap: appTheme.spacing.md,
  },
  claimKey: {
    fontSize: appTheme.typography.size.body,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textMuted,
    width: 120,
  },
  claimValue: {
    flex: 1,
    fontSize: appTheme.typography.size.body,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.text,
  },
  // Inline validation error
  validationError: {
    fontSize: appTheme.typography.size.caption,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.danger,
    textAlign: 'center',
    marginBottom: appTheme.spacing.sm,
  },
  // Step indicator
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: appTheme.spacing.lg,
  },
  stepItem: {
    alignItems: 'center',
    gap: 4,
  },
  stepCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: appTheme.colors.textSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCircleActive: {
    borderColor: appTheme.colors.primary,
    backgroundColor: appTheme.colors.primary,
  },
  stepCircleCompleted: {
    borderColor: appTheme.colors.success,
    backgroundColor: appTheme.colors.success,
  },
  stepNumber: {
    fontSize: appTheme.typography.size.caption,
    fontFamily: appTheme.typography.familyBody,
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.textSubtle,
  },
  stepNumberActive: {
    color: '#fff',
  },
  stepLabel: {
    fontSize: 10,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textSubtle,
  },
  stepLabelActive: {
    color: appTheme.colors.primary,
    fontWeight: appTheme.typography.weight.semibold,
  },
  stepLabelCompleted: {
    color: appTheme.colors.success,
  },
  stepConnector: {
    flex: 1,
    height: 2,
    backgroundColor: appTheme.colors.border,
    marginBottom: 16,
    marginHorizontal: 4,
  },
  stepConnectorCompleted: {
    backgroundColor: appTheme.colors.success,
  },

  // ── Detail Modal (document-style) ──────────────────────────────────────────
  detailModalSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: appTheme.colors.background,
    borderTopLeftRadius: appTheme.radius.xxl,
    borderTopRightRadius: appTheme.radius.xxl,
    maxHeight: '92%',
    paddingBottom: 32,
    ...appTheme.shadow.strong,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: appTheme.colors.border,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 4,
  },
  detailModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: appTheme.colors.border,
  },
  detailModalHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  detailModalIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: appTheme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailModalTitle: {
    fontSize: appTheme.typography.size.bodyLg,
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.text,
  },
  detailModalSubtitle: {
    fontSize: appTheme.typography.size.caption,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textSubtle,
    marginTop: 1,
  },
  detailCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: appTheme.colors.background,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailScrollBody: {
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  detailHeroCard: {
    backgroundColor: appTheme.colors.primary,
    borderRadius: appTheme.radius.xl,
    padding: 18,
    marginBottom: 12,
    ...appTheme.shadow.colored,
  },
  detailHeroRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailHeroItem: {
    flex: 1,
    gap: 6,
  },
  detailHeroDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.25)',
    marginHorizontal: 16,
  },
  detailHeroLabel: {
    fontSize: appTheme.typography.size.caption,
    fontFamily: appTheme.typography.familyBody,
    color: 'rgba(255,255,255,0.65)',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontWeight: appTheme.typography.weight.semibold,
  },
  detailHeroValue: {
    fontSize: appTheme.typography.size.bodyMd,
    fontFamily: appTheme.typography.familyBody,
    fontWeight: appTheme.typography.weight.semibold,
    color: '#fff',
  },
  detailSectionCard: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.xl,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    marginBottom: 12,
    overflow: 'hidden',
    ...appTheme.shadow.xs,
  },
  detailSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: appTheme.colors.primarySoft,
    borderBottomWidth: 1,
    borderBottomColor: appTheme.colors.border,
  },
  detailSectionTitle: {
    fontSize: appTheme.typography.size.captionMd,
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: appTheme.colors.border,
    gap: 12,
  },
  detailRowLabel: {
    fontSize: appTheme.typography.size.body,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textMuted,
    fontWeight: appTheme.typography.weight.medium,
    flex: 1,
  },
  detailRowValue: {
    fontSize: appTheme.typography.size.body,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.text,
    fontWeight: appTheme.typography.weight.semibold,
    flex: 1.4,
    textAlign: 'right',
  },
  detailRowValueMono: {
    fontSize: appTheme.typography.size.captionMd,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.text,
    flex: 1.4,
    textAlign: 'right',
  },
  jwtBox: {
    margin: 12,
    backgroundColor: appTheme.colors.background,
    borderRadius: appTheme.radius.lg,
    padding: 12,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
  },
  jwtText: {
    fontSize: 11,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textMuted,
    lineHeight: 17,
  },
  detailModalFooter: {
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: appTheme.colors.border,
  },
});
