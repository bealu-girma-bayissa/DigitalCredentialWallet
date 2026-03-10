import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Modal, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Badge, Button } from '../components/common';
import FadeInSection from '../components/common/FadeInSection';
import { appTheme } from '../constants/design';
import { mockCredentialService } from '../services/mockCredentialService';
import { activityService } from '../services/activityService';
import { Credential } from '../services/api/walletApi';

export default function CredentialsScreen() {
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCredential, setSelectedCredential] = useState<Credential | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareData, setShareData] = useState<{ shareUrl: string; qrCode: string } | null>(null);
  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  
  // Filter state
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'revoked' | 'requests'>('all');
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  
  // Request form state
  const [selectedOrganization, setSelectedOrganization] = useState('');
  const [selectedIssuer, setSelectedIssuer] = useState('');
  const [selectedCredentialType, setSelectedCredentialType] = useState('');
  const [requestNote, setRequestNote] = useState('');
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);

  // Available organization types
  const organizations = [
    { id: 'gov', name: 'Government Authority' },
    { id: 'health', name: 'Health Authority' },
    { id: 'edu', name: 'University' },
    { id: 'bank', name: 'Financial Institution' },
    { id: 'employer', name: 'Employer/Company' },
    { id: 'professional', name: 'Professional Board' },
  ];

  // Specific issuers by organization type - Ethiopian Institutions
  const issuersByOrg: Record<string, Array<{ id: string; name: string; did: string }>> = {
    gov: [
      { id: 'gov-1', name: 'Federal Ministry of Education', did: 'did:example:issuer-gov-moe' },
      { id: 'gov-2', name: 'Addis Ababa City Administration', did: 'did:example:issuer-gov-aa' },
      { id: 'gov-3', name: 'Oromia Regional Government', did: 'did:example:issuer-gov-oromia' },
      { id: 'gov-4', name: 'SNNPR Regional Government', did: 'did:example:issuer-gov-snnpr' },
      { id: 'gov-5', name: 'Amhara Regional Government', did: 'did:example:issuer-gov-amhara' },
    ],
    health: [
      { id: 'health-1', name: 'Federal Ministry of Health', did: 'did:example:issuer-health-federal' },
      { id: 'health-2', name: 'Addis Ababa Health Bureau', did: 'did:example:issuer-health-aa' },
      { id: 'health-3', name: 'Ethiopian Red Cross Society', did: 'did:example:issuer-health-redcross' },
      { id: 'health-4', name: 'Addis Ababa University Hospital', did: 'did:example:issuer-health-aau' },
    ],
    edu: [
      // First Generation Universities
      { id: 'edu-1', name: 'Addis Ababa University (4 Kilo Campus)', did: 'did:example:issuer-edu-aau-4kilo' },
      { id: 'edu-2', name: 'Addis Ababa University (5 Kilo Campus)', did: 'did:example:issuer-edu-aau-5kilo' },
      { id: 'edu-3', name: 'Addis Ababa University (6 Kilo Campus)', did: 'did:example:issuer-edu-aau-6kilo' },
      { id: 'edu-4', name: 'Haramaya University', did: 'did:example:issuer-edu-haramaya' },
      { id: 'edu-5', name: 'Hawassa University', did: 'did:example:issuer-edu-hawassa' },
      { id: 'edu-6', name: 'Bahir Dar University', did: 'did:example:issuer-edu-bahirdar' },
      // Second Generation Universities
      { id: 'edu-7', name: 'Wolkite University', did: 'did:example:issuer-edu-wolkite' },
      { id: 'edu-8', name: 'Dire Dawa University', did: 'did:example:issuer-edu-diredawa' },
      { id: 'edu-9', name: 'Wolaita Sodo University', did: 'did:example:issuer-edu-wolaita' },
      // Private Universities
      { id: 'edu-10', name: 'Rift Valley University', did: 'did:example:issuer-edu-rift' },
      { id: 'edu-11', name: 'Unity University', did: 'did:example:issuer-edu-unity' },
      { id: 'edu-12', name: 'Admas University', did: 'did:example:issuer-edu-admas' },
      { id: 'edu-13', name: 'Addis Ababa Science and Technology University', did: 'did:example:issuer-edu-aastec' },
    ],
    bank: [
      { id: 'bank-1', name: 'National Bank of Ethiopia', did: 'did:example:issuer-bank-nbe' },
      { id: 'bank-2', name: 'Commercial Bank of Ethiopia', did: 'did:example:issuer-bank-cbe' },
      { id: 'bank-3', name: 'Dashen Bank', did: 'did:example:issuer-bank-dashen' },
      { id: 'bank-4', name: 'Awash International Bank', did: 'did:example:issuer-bank-awash' },
      { id: 'bank-5', name: 'United Bank', did: 'did:example:issuer-bank-united' },
      { id: 'bank-6', name: 'Abyssinia Bank', did: 'did:example:issuer-bank-abyssinia' },
    ],
    employer: [
      { id: 'emp-1', name: 'Ethiopian Airlines', did: 'did:example:issuer-emp-ethiopian-airlines' },
      { id: 'emp-2', name: 'Ethio Telecom', did: 'did:example:issuer-emp-ethio-telecom' },
      { id: 'emp-3', name: 'Ethiopian Electric Utility', did: 'did:example:issuer-emp-eeu' },
      { id: 'emp-4', name: 'Ethiopian Shipping and Logistics Services', did: 'did:example:issuer-emp-eslse' },
      { id: 'emp-5', name: 'Ministry of Finance', did: 'did:example:issuer-emp-mof' },
      { id: 'emp-6', name: 'Ethiopian Revenue and Customs Authority', did: 'did:example:issuer-emp-erca' },
    ],
    professional: [
      { id: 'prof-1', name: 'Ethiopian Bar Association', did: 'did:example:issuer-prof-bar' },
      { id: 'prof-2', name: 'Ethiopian Medical Association', did: 'did:example:issuer-prof-medical' },
      { id: 'prof-3', name: 'Ethiopian Engineers Association', did: 'did:example:issuer-prof-engineering' },
      { id: 'prof-4', name: 'Ethiopian Accountants Association', did: 'did:example:issuer-prof-accounting' },
      { id: 'prof-5', name: 'Ethiopian Architects Association', did: 'did:example:issuer-prof-architects' },
    ],
  };

  // Credential types by organization
  const credentialTypesByOrg: Record<string, string[]> = {
    gov: ['National ID', 'Passport', 'Driver License', 'Birth Certificate'],
    health: ['Health Insurance', 'Vaccination Certificate', 'Medical Record'],
    edu: ['University Degree', 'Diploma', 'Certificate', 'Transcript'],
    bank: ['Bank Account Verification', 'Credit Score', 'Loan Approval'],
    employer: ['Employment Proof', 'Salary Certificate', 'Experience Letter'],
    professional: ['Professional License', 'Certification', 'Membership Card'],
  };

  useEffect(() => {
    loadCredentials();
    loadPendingRequests();
  }, []);

  const loadCredentials = async () => {
    setIsLoading(true);
    try {
      const data = await mockCredentialService.getHolderCredentials('did:example:holder-001');
      setCredentials(data);
    } catch (error) {
      console.error('Failed to load credentials:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadPendingRequests = async () => {
    try {
      const requests = await mockCredentialService.getPendingRequests('did:example:holder-001');
      setPendingRequests(requests);
    } catch (error) {
      console.error('Failed to load requests:', error);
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

  const getIssuerName = (issuerDid: string, credentialData: Record<string, unknown>): string => {
    // Check if issuer name is in credential data
    if (credentialData.issuing_authority) {
      return credentialData.issuing_authority as string;
    }
    if (credentialData.employer) {
      return credentialData.employer as string;
    }
    if (credentialData.university) {
      return credentialData.university as string;
    }
    if (credentialData.bank_name) {
      return credentialData.bank_name as string;
    }
    
    // Fallback to DID parsing
    const didParts = issuerDid.split('-');
    if (didParts.length > 0) {
      const lastPart = didParts[didParts.length - 1];
      return lastPart.charAt(0).toUpperCase() + lastPart.slice(1);
    }
    
    return issuerDid;
  };

  const handleViewDetails = (credential: Credential) => {
    setSelectedCredential(credential);
    setShowDetailModal(true);
    // Record activity
    activityService.recordActivity(
      'credential_viewed',
      `Viewed ${credential.credential_type}`,
      `Opened details for ${credential.credential_type}`,
      credential.id,
      credential.credential_type
    );
  };

  const handleShare = (credential: Credential) => {
    setSelectedCredential(credential);
    setSelectedFields(Object.keys(credential.credential_data));
    setShowShareModal(true);
  };

  const handleOpenRequestModal = () => {
    setSelectedOrganization('');
    setSelectedIssuer('');
    setSelectedCredentialType('');
    setRequestNote('');
    setShowRequestModal(true);
  };

  const handleSubmitRequest = async () => {
    if (!selectedOrganization || !selectedIssuer || !selectedCredentialType) {
      alert('Please select organization, issuer, and credential type');
      return;
    }

    setIsSubmittingRequest(true);
    try {
      const issuer = issuersByOrg[selectedOrganization]?.find(i => i.id === selectedIssuer);
      if (!issuer) return;

      await mockCredentialService.requestCredential({
        holder_did: 'did:example:holder-001',
        issuer_did: issuer.did,
        credential_type: selectedCredentialType,
        request_data: {
          note: requestNote,
          requested_at: new Date().toISOString(),
        },
      });

      alert('Credential request submitted successfully!');
      setShowRequestModal(false);
      setSelectedOrganization('');
      setSelectedIssuer('');
      setSelectedCredentialType('');
      setRequestNote('');
      loadPendingRequests(); // Reload requests
      
      // Record activity
      activityService.recordActivity(
        'request',
        `Requested ${selectedCredentialType}`,
        `Sent credential request to ${issuer.name}`,
        undefined,
        selectedCredentialType
      );
    } catch (error) {
      alert('Failed to submit request');
    } finally {
      setIsSubmittingRequest(false);
    }
  };

  const handleGenerateQR = async () => {
    if (!selectedCredential) return;
    
    try {
      const data = await mockCredentialService.shareCredential(selectedCredential.id);
      setShareData(data);
      setShowShareModal(false);
      
      // Record activity
      activityService.recordActivity(
        'share',
        `Shared ${selectedCredential.credential_type}`,
        `Generated QR code for ${selectedCredential.credential_type}`,
        selectedCredential.id,
        selectedCredential.credential_type
      );
    } catch (error) {
      alert('Failed to generate QR code');
    }
  };

  const toggleFieldSelection = (field: string) => {
    setSelectedFields(prev =>
      prev.includes(field) ? prev.filter(f => f !== field) : [...prev, field]
    );
  };

  // Filter credentials based on active filter
  const getFilteredData = () => {
    if (activeFilter === 'requests') {
      return { type: 'requests', data: pendingRequests };
    }
    
    let filtered = credentials;
    if (activeFilter === 'active') {
      filtered = credentials.filter(c => c.status === 'ACTIVE');
    } else if (activeFilter === 'revoked') {
      filtered = credentials.filter(c => c.status === 'REVOKED');
    }
    
    return { type: 'credentials', data: filtered };
  };

  const filteredData = getFilteredData();
  const activeCount = credentials.filter(c => c.status === 'ACTIVE').length;
  const revokedCount = credentials.filter(c => c.status === 'REVOKED').length;
  const requestsCount = pendingRequests.length;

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
          <Text style={styles.loadingText}>Loading...</Text>
        ) : filteredData.type === 'requests' ? (
          // Show pending requests
          pendingRequests.length === 0 ? (
            <Text style={styles.emptyText}>No pending requests</Text>
          ) : (
            pendingRequests.map((request, index) => (
              <FadeInSection key={request.id} delay={80 + index * 40}>
                <View style={styles.card}>
                  <View style={styles.header}>
                    <View style={styles.headerLeft}>
                      <Ionicons name="hourglass" size={24} color={appTheme.colors.warning} />
                      <Text style={styles.cardTitle}>{request.credential_type}</Text>
                    </View>
                    <Badge label={request.status} tone="warning" />
                  </View>
                  <Text style={styles.issuer}>
                    Requested from: {request.issuer_did.split(':').pop()}
                  </Text>
                  <Text style={styles.date}>
                    Requested: {new Date(request.created_at).toLocaleDateString()}
                  </Text>
                  {request.request_data?.note && (
                    <View style={styles.noteContainer}>
                      <Text style={styles.noteLabel}>Note:</Text>
                      <Text style={styles.noteText}>{request.request_data.note}</Text>
                    </View>
                  )}
                </View>
              </FadeInSection>
            ))
          )
        ) : filteredData.data.length === 0 ? (
          // Show empty state
          <Text style={styles.emptyText}>
            {activeFilter === 'active' ? 'No valid credentials' : 
             activeFilter === 'revoked' ? 'No invalid credentials' : 
             'No credentials found'}
          </Text>
        ) : (
          // Show credentials
          filteredData.data.map((credential, index) => (
            <FadeInSection key={credential.id} delay={80 + index * 40}>
              <View style={styles.card}>
                <View style={styles.header}>
                  <View style={styles.headerLeft}>
                    <Ionicons name={getCredentialIcon(credential.credential_type)} size={24} color={appTheme.colors.primary} />
                    <Text style={styles.cardTitle}>{credential.credential_type}</Text>
                  </View>
                  <Badge
                    label={credential.status}
                    tone={credential.status === 'ACTIVE' ? 'success' : 'warning'}
                  />
                </View>
                <Text style={styles.issuer}>Issued by: {getIssuerName(credential.issuer_did, credential.credential_data)}</Text>
                <Text style={styles.date}>
                  Issued: {new Date(credential.issued_at).toLocaleDateString()}
                </Text>
                {credential.expires_at && (
                  <Text style={styles.date}>
                    Expires: {new Date(credential.expires_at).toLocaleDateString()}
                  </Text>
                )}
                <View style={styles.actions}>
                  <Button
                    title="View Details"
                    variant="outline"
                    style={styles.actionButton}
                    onPress={() => handleViewDetails(credential)}
                  />
                  <Button
                    title="Share"
                    variant="secondary"
                    style={styles.actionButton}
                    onPress={() => handleShare(credential)}
                  />
                </View>
              </View>
            </FadeInSection>
          ))
        )}
      </ScrollView>

      {/* Detail Modal */}
      <Modal visible={showDetailModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Credential Details</Text>
              <TouchableOpacity onPress={() => setShowDetailModal(false)}>
                <Ionicons name="close" size={28} color={appTheme.colors.text} />
              </TouchableOpacity>
            </View>

            {selectedCredential && (
              <ScrollView style={styles.modalBody}>
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Type</Text>
                  <Text style={styles.detailValue}>{selectedCredential.credential_type}</Text>
                </View>

                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Status</Text>
                  <Badge
                    label={selectedCredential.status}
                    tone={selectedCredential.status === 'ACTIVE' ? 'success' : 'warning'}
                  />
                </View>

                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Issuer</Text>
                  <Text style={styles.detailValue}>{getIssuerName(selectedCredential.issuer_did, selectedCredential.credential_data)}</Text>
                </View>

                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Issuer DID</Text>
                  <Text style={styles.detailValue}>{selectedCredential.issuer_did}</Text>
                </View>

                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Holder DID</Text>
                  <Text style={styles.detailValue}>{selectedCredential.holder_did}</Text>
                </View>

                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Issued At</Text>
                  <Text style={styles.detailValue}>
                    {new Date(selectedCredential.issued_at).toLocaleString()}
                  </Text>
                </View>

                {selectedCredential.expires_at && (
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Expires At</Text>
                    <Text style={styles.detailValue}>
                      {new Date(selectedCredential.expires_at).toLocaleString()}
                    </Text>
                  </View>
                )}

                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Credential Data</Text>
                  {Object.entries(selectedCredential.credential_data).map(([key, value]) => (
                    <View key={key} style={styles.dataRow}>
                      <Text style={styles.dataKey}>{key}:</Text>
                      <Text style={styles.dataValue}>{String(value)}</Text>
                    </View>
                  ))}
                </View>
              </ScrollView>
            )}

            <Button title="Close" onPress={() => setShowDetailModal(false)} fullWidth />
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
              <Text style={styles.infoText}>
                Select an organization, issuer, and credential type to request
              </Text>

              {/* Organization Selection */}
              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Select Organization Type *</Text>
                {organizations.map(org => (
                  <TouchableOpacity
                    key={org.id}
                    style={[
                      styles.selectionOption,
                      selectedOrganization === org.id && styles.selectionOptionActive,
                    ]}
                    onPress={() => {
                      setSelectedOrganization(org.id);
                      setSelectedIssuer(''); // Reset issuer when org changes
                      setSelectedCredentialType(''); // Reset credential type when org changes
                    }}>
                    <View style={styles.radioButton}>
                      {selectedOrganization === org.id && (
                        <View style={styles.radioButtonInner} />
                      )}
                    </View>
                    <Text style={styles.optionTitle}>{org.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Issuer Selection */}
              {selectedOrganization && (
                <View style={styles.formSection}>
                  <Text style={styles.formLabel}>Select Specific Issuer *</Text>
                  {issuersByOrg[selectedOrganization]?.map(issuer => (
                    <TouchableOpacity
                      key={issuer.id}
                      style={[
                        styles.selectionOption,
                        selectedIssuer === issuer.id && styles.selectionOptionActive,
                      ]}
                      onPress={() => {
                        setSelectedIssuer(issuer.id);
                        setSelectedCredentialType(''); // Reset credential type when issuer changes
                      }}>
                      <View style={styles.radioButton}>
                        {selectedIssuer === issuer.id && (
                          <View style={styles.radioButtonInner} />
                        )}
                      </View>
                      <View style={styles.optionContent}>
                        <Text style={styles.optionTitle}>{issuer.name}</Text>
                        <Text style={styles.optionSubtitle}>{issuer.did}</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Credential Type Selection */}
              {selectedIssuer && (
                <View style={styles.formSection}>
                  <Text style={styles.formLabel}>Select Credential Type *</Text>
                  {credentialTypesByOrg[selectedOrganization]?.map(type => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.selectionOption,
                        selectedCredentialType === type && styles.selectionOptionActive,
                      ]}
                      onPress={() => setSelectedCredentialType(type)}>
                      <View style={styles.radioButton}>
                        {selectedCredentialType === type && (
                          <View style={styles.radioButtonInner} />
                        )}
                      </View>
                      <Text style={styles.optionTitle}>{type}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Additional Notes */}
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
                disabled={!selectedOrganization || !selectedIssuer || !selectedCredentialType || isSubmittingRequest}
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
                Select which fields to share (Selective Disclosure)
              </Text>

              {selectedCredential &&
                Object.keys(selectedCredential.credential_data).map(field => (
                  <TouchableOpacity
                    key={field}
                    style={styles.fieldOption}
                    onPress={() => toggleFieldSelection(field)}>
                    <View style={styles.checkbox}>
                      {selectedFields.includes(field) && (
                        <Ionicons name="checkmark" size={18} color={appTheme.colors.primary} />
                      )}
                    </View>
                    <Text style={styles.fieldLabel}>{field}</Text>
                  </TouchableOpacity>
                ))}
            </ScrollView>

            <Button
              title="Generate QR Code"
              onPress={handleGenerateQR}
              disabled={selectedFields.length === 0}
              fullWidth
            />
          </View>
        </View>
      </Modal>

      {/* QR Code Modal */}
      <Modal visible={!!shareData} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Share QR Code</Text>
              <TouchableOpacity onPress={() => setShareData(null)}>
                <Ionicons name="close" size={28} color={appTheme.colors.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.qrContainer}>
              {shareData && (
                <>
                  <Image source={{ uri: shareData.qrCode }} style={styles.qrImage} />
                  <Text style={styles.qrText}>Scan to verify credential</Text>
                  <Text style={styles.qrUrl}>{shareData.shareUrl}</Text>
                </>
              )}
            </View>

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
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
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
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyBody,
    textTransform: 'capitalize',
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
});
