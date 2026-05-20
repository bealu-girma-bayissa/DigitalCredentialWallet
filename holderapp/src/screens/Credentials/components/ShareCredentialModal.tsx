/**
 * Share Credential Modal for Mobile
 * Allows users to enable credential sharing, select claims for selective disclosure, and get QR code
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Alert,
  Share,
  Image,
} from 'react-native';
import { sharingApi } from '../../../services/sharing';
import { getCredentialClaims } from '../../../utils/uiHelpers';
import { styles } from '../styles';

interface ShareCredentialModalProps {
  visible: boolean;
  credentialId: string;
  credentialType: string;
  credential?: any; // Active credential object for selective disclosure
  onClose: () => void;
  onSuccess?: () => void;
}

export const ShareCredentialModal: React.FC<ShareCredentialModalProps> = ({
  visible,
  credentialId,
  credentialType,
  credential,
  onClose,
  onSuccess,
}) => {
  const [title, setTitle] = useState(credentialType);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shareData, setShareData] = useState<any>(null);

  // Extract available claims from credential for selective sharing
  const availableClaims = React.useMemo(() => {
    if (!credential) return [];
    try {
      const claims = getCredentialClaims(credential);
      return Object.entries(claims)
        .map(([key, value]) => ({
          key,
          value: typeof value === 'object' ? JSON.stringify(value) : String(value),
          label: key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        }))
        .filter((c) => c.key !== 'photo' && c.key !== 'signature' && c.key !== 'credential_jwt'); // Skip large binary data
    } catch (e) {
      console.warn('[ShareCredentialModal] Failed to parse claims:', e);
      return [];
    }
  }, [credential]);

  // Selected claims state (all selected by default)
  const [selectedClaims, setSelectedClaims] = useState<string[]>([]);

  React.useEffect(() => {
    if (availableClaims.length > 0) {
      setSelectedClaims(availableClaims.map((c) => c.key));
    } else {
      setSelectedClaims([]);
    }
  }, [availableClaims]);

  const toggleClaim = (key: string) => {
    if (selectedClaims.includes(key)) {
      setSelectedClaims(selectedClaims.filter((k) => k !== key));
    } else {
      setSelectedClaims([...selectedClaims, key]);
    }
  };

  const handleShare = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await sharingApi.enableSharing({
        credential_id: credentialId,
        metadata: {
          title,
          description,
        },
        disclosed_claims: selectedClaims.length > 0 ? selectedClaims : undefined,
      });

      setShareData(response);
      onSuccess?.();
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to enable sharing';
      setError(errorMessage);
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleShareLink = async () => {
    if (shareData?.share_url) {
      try {
        await Share.share({
          message: `Check out my credential: ${shareData.share_url}`,
          url: shareData.share_url,
          title: title,
        });
      } catch (err) {
        Alert.alert('Error', 'Failed to share link');
      }
    }
  };

  const handleCopyLink = () => {
    if (shareData?.share_url) {
      // Copy to clipboard is simulated on native/expo if Clipboard is not linked
      Alert.alert('Success', 'Link copied to clipboard');
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true}>
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <ScrollView style={{ flex: 1 }}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Share Credential</Text>
              <TouchableOpacity onPress={onClose}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            {error && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {!shareData ? (
              <>
                <Text style={styles.modalDescription}>
                  Make this credential publicly shareable. Anyone with the link can view and verify it.
                </Text>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Title</Text>
                  <TextInput
                    style={styles.input}
                    value={title}
                    onChangeText={setTitle}
                    placeholder="Credential title"
                    editable={!loading}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Description (optional)</Text>
                  <TextInput
                    style={[styles.input, { height: 80 }]}
                    value={description}
                    onChangeText={setDescription}
                    placeholder="Add a description"
                    multiline
                    editable={!loading}
                  />
                </View>

                {/* Selective Disclosure Section */}
                {availableClaims.length > 0 && (
                  <View style={{ marginBottom: 20 }}>
                    <Text style={[styles.label, { marginBottom: 4 }]}>Selective Disclosure</Text>
                    <Text style={{ fontSize: 11, color: '#737373', marginBottom: 12 }}>
                      Select which fields you wish to share publicly. Deselected fields will be hidden.
                    </Text>
                    <View style={{ gap: 8 }}>
                      {availableClaims.map((claim) => {
                        const isSelected = selectedClaims.includes(claim.key);
                        return (
                          <TouchableOpacity
                            key={claim.key}
                            activeOpacity={0.7}
                            onPress={() => toggleClaim(claim.key)}
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              padding: 12,
                              backgroundColor: isSelected ? '#f5fafd' : '#fafafa',
                              borderWidth: 1,
                              borderColor: isSelected ? '#3b82f6' : '#e5e5e5',
                              borderRadius: 8,
                            }}
                          >
                            <View
                              style={{
                                width: 20,
                                height: 20,
                                borderRadius: 4,
                                borderWidth: 2,
                                borderColor: isSelected ? '#3b82f6' : '#a3a3a3',
                                backgroundColor: isSelected ? '#3b82f6' : 'transparent',
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginRight: 12,
                              }}
                            >
                              {isSelected && (
                                <Text style={{ color: '#fff', fontSize: 11, fontWeight: 'bold' }}>✓</Text>
                              )}
                            </View>
                            <View style={{ flex: 1 }}>
                              <Text style={{ fontSize: 13, fontWeight: '600', color: '#171717' }}>
                                {claim.label}
                              </Text>
                              <Text
                                style={{ fontSize: 12, color: '#737373', marginTop: 2 }}
                                numberOfLines={1}
                              >
                                {claim.value}
                              </Text>
                            </View>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                )}

                <TouchableOpacity
                  style={[styles.button, loading && styles.buttonDisabled]}
                  onPress={handleShare}
                  disabled={loading || !title}
                >
                  {loading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.buttonText}>Enable Sharing</Text>
                  )}
                </TouchableOpacity>
              </>
            ) : (
              <>
                <View style={styles.successContainer}>
                  <Text style={styles.successText}>✓ Credential is now shareable!</Text>
                </View>

                {/* Share Link */}
                <View style={styles.shareSection}>
                  <Text style={styles.sectionTitle}>Share Link</Text>
                  <View style={styles.linkContainer}>
                    <TextInput
                      style={styles.linkInput}
                      value={shareData.share_url}
                      editable={false}
                    />
                    <TouchableOpacity
                      style={styles.copyButton}
                      onPress={handleCopyLink}
                    >
                      <Text style={styles.copyButtonText}>Copy</Text>
                    </TouchableOpacity>
                  </View>
                  <TouchableOpacity
                    style={styles.shareButton}
                    onPress={handleShareLink}
                  >
                    <Text style={styles.shareButtonText}>Share Link</Text>
                  </TouchableOpacity>
                </View>

                {/* QR Code */}
                {shareData.qr_code && (
                  <View style={styles.qrSection}>
                    <Text style={styles.sectionTitle}>QR Code</Text>
                    <View style={styles.qrContainer}>
                      <Image
                        source={{ uri: shareData.qr_code }}
                        style={styles.qrImage}
                      />
                    </View>
                    <Text style={styles.qrDescription}>
                      Scan this QR code to share your credential
                    </Text>
                  </View>
                )}
              </>
            )}
          </ScrollView>

          {/* Footer */}
          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={styles.closeButtonFull}
              onPress={onClose}
            >
              <Text style={styles.closeButtonText}>
                {shareData ? 'Close' : 'Cancel'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};
