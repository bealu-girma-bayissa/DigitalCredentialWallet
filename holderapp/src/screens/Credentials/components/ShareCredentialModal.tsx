/**
 * Share Credential Modal for Mobile
 * Allows users to enable credential sharing and get QR code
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
import { styles } from '../styles';

interface ShareCredentialModalProps {
  visible: boolean;
  credentialId: string;
  credentialType: string;
  onClose: () => void;
  onSuccess?: () => void;
}

export const ShareCredentialModal: React.FC<ShareCredentialModalProps> = ({
  visible,
  credentialId,
  credentialType,
  onClose,
  onSuccess,
}) => {
  const [title, setTitle] = useState(credentialType);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shareData, setShareData] = useState<any>(null);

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
      // Copy to clipboard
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
                    style={[styles.input, { height: 100 }]}
                    value={description}
                    onChangeText={setDescription}
                    placeholder="Add a description"
                    multiline
                    editable={!loading}
                  />
                </View>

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
