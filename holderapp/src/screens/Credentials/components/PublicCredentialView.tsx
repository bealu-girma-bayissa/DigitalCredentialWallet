/**
 * Public Credential View for Mobile
 * Displays shared credentials without authentication
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Alert,
  Image,
  TouchableOpacity,
} from 'react-native';
import { sharingApi } from '../../../services/sharing';
import { styles } from '../styles';

interface PublicCredentialViewProps {
  shareToken: string;
}

export const PublicCredentialView: React.FC<PublicCredentialViewProps> = ({ shareToken }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [credential, setCredential] = useState<any>(null);
  const [verification, setVerification] = useState<any>(null);

  useEffect(() => {
    loadCredential();
  }, [shareToken]);

  const loadCredential = async () => {
    setLoading(true);
    setError(null);

    try {
      const [credentialData, verificationData] = await Promise.all([
        sharingApi.getSharedCredential(shareToken),
        sharingApi.verifySharedCredential(shareToken),
      ]);

      setCredential(credentialData);
      setVerification(verificationData);
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || 'Credential not found';
      setError(errorMessage);
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'active':
        return '#10b981';
      case 'revoked':
        return '#ef4444';
      case 'expired':
        return '#f59e0b';
      default:
        return '#6b7280';
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  if (error || !credential) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>{error || 'Credential not found'}</Text>
        <TouchableOpacity
          style={[styles.button, { marginTop: 20 }]}
          onPress={loadCredential}
        >
          <Text style={styles.buttonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>
          {credential.metadata?.title || credential.type}
        </Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(credential.status) },
          ]}
        >
          <Text style={styles.statusText}>{credential.status.toUpperCase()}</Text>
        </View>
      </View>

      {credential.metadata?.description && (
        <Text style={styles.description}>{credential.metadata.description}</Text>
      )}

      {/* Verification Status */}
      {verification && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Verification Status</Text>

          <View style={styles.verificationCard}>
            <View style={styles.verificationRow}>
              <Text style={styles.verificationLabel}>Valid Credential</Text>
              <Text
                style={[
                  styles.verificationValue,
                  { color: verification.is_valid ? '#10b981' : '#ef4444' },
                ]}
              >
                {verification.is_valid ? '✓' : '✗'}
              </Text>
            </View>

            <View style={styles.verificationRow}>
              <Text style={styles.verificationLabel}>Issuer Accredited</Text>
              <Text
                style={[
                  styles.verificationValue,
                  { color: verification.issuer_accredited ? '#10b981' : '#ef4444' },
                ]}
              >
                {verification.issuer_accredited ? '✓' : '✗'}
              </Text>
            </View>

            <View style={styles.verificationRow}>
              <Text style={styles.verificationLabel}>Not Revoked</Text>
              <Text
                style={[
                  styles.verificationValue,
                  { color: verification.not_revoked ? '#10b981' : '#ef4444' },
                ]}
              >
                {verification.not_revoked ? '✓' : '✗'}
              </Text>
            </View>

            <View style={styles.verificationRow}>
              <Text style={styles.verificationLabel}>Not Expired</Text>
              <Text
                style={[
                  styles.verificationValue,
                  { color: verification.not_expired ? '#10b981' : '#ef4444' },
                ]}
              >
                {verification.not_expired ? '✓' : '✗'}
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Credential Details */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Credential Details</Text>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Issuer</Text>
          <Text style={styles.detailValue}>{credential.issuer.name}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Issued Date</Text>
          <Text style={styles.detailValue}>
            {new Date(credential.issued_at).toLocaleDateString()}
          </Text>
        </View>

        {credential.expires_at && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Expiration Date</Text>
            <Text style={styles.detailValue}>
              {new Date(credential.expires_at).toLocaleDateString()}
            </Text>
          </View>
        )}
      </View>

      {/* Claims */}
      {Object.keys(credential.claims).length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Claims</Text>

          {Object.entries(credential.claims).map(([key, value]) => (
            <View key={key} style={styles.claimRow}>
              <Text style={styles.claimLabel}>{key}</Text>
              <Text style={styles.claimValue}>
                {typeof value === 'object' ? JSON.stringify(value) : String(value)}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* QR Code */}
      {credential.qr_code && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>QR Code</Text>
          <View style={styles.qrContainer}>
            <Image
              source={{ uri: credential.qr_code }}
              style={styles.qrImage}
            />
          </View>
        </View>
      )}

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Verified on {new Date(verification?.verification_timestamp || Date.now()).toLocaleString()}
        </Text>
      </View>
    </ScrollView>
  );
};
