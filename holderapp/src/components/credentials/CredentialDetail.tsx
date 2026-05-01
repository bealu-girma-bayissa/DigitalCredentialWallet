import React from 'react';
import { StyleSheet, Text, View, ScrollView, Share } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { appTheme } from '../../constants/design';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { DecentralizedCredential } from '@/holderapp/src/types/credential';

interface CredentialDetailProps {
  credential: DecentralizedCredential;
  onClose?: () => void;
  onShare?: () => void;
}

/**
 * Premium Detail view for a Decentralized Credential.
 * Displays all fields extracted from the JWT with brand styling.
 */
export default function CredentialDetail({ credential, onClose, onShare }: CredentialDetailProps) {
  const { render_metadata, fields, status, received_at, expires_at } = credential;
  const { visual, title, issuer_name } = render_metadata;

  const brandColor = visual.background_color || appTheme.colors.primary;

  const handleNativeShare = async () => {
    try {
      await Share.share({
        message: `Verify my identity: ${title} issued by ${issuer_name}`,
        url: 'https://credentials.gov.et/verify/' + credential.id, // Placeholder
      });
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Premium Header Card */}
      <View style={[styles.headerCard, { backgroundColor: brandColor }]}>
        <View style={styles.headerTop}>
          <Text style={styles.headerIssuer}>{issuer_name}</Text>
          <Badge label={status} tone={status === 'ACTIVE' ? 'success' : 'error'} />
        </View>
        <Text style={styles.headerTitle}>{title}</Text>
        <View style={styles.headerFooter}>
          <Text style={styles.dateLabel}>Issued: {new Date(received_at).toLocaleDateString()}</Text>
          {expires_at && <Text style={styles.dateLabel}>Expires: {new Date(expires_at).toLocaleDateString()}</Text>}
        </View>
      </View>

      {/* Fields List */}
      <View style={styles.fieldsContainer}>
        <Text style={styles.sectionTitle}>Credential Information</Text>
        {fields.map((field, index) => (
          <View key={index} style={styles.fieldRow}>
            <View style={styles.fieldInfo}>
              <Text style={styles.fieldLabel}>{field.label}</Text>
              <Text style={styles.fieldValue}>
                {field.is_protected ? '••••••••' : field.value.toString()}
              </Text>
            </View>
            {field.is_protected && (
              <Ionicons name="lock-closed" size={16} color={appTheme.colors.textSubtle} />
            )}
          </View>
        ))}
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <Button 
          title="Share Presentation" 
          icon="share-social-outline" 
          onPress={onShare || handleNativeShare} 
        />
        <Button 
          title="Close" 
          variant="outline" 
          onPress={onClose} 
        />
      </View>
      
      <View style={styles.securityNote}>
        <Ionicons name="shield-checkmark" size={14} color={appTheme.colors.success} />
        <Text style={styles.securityText}>This credential is stored locally and encrypted.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appTheme.colors.background,
  },
  content: {
    padding: appTheme.spacing.lg,
  },
  headerCard: {
    height: 200,
    borderRadius: appTheme.radius.xl,
    padding: appTheme.spacing.xl,
    justifyContent: 'space-between',
    marginBottom: appTheme.spacing.xl,
    ...appTheme.shadows.premium,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerIssuer: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: appTheme.typography.size.caption,
    fontFamily: appTheme.typography.familyBody,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: appTheme.typography.size.titleLg,
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyBody,
  },
  headerFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dateLabel: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 10,
    fontFamily: appTheme.typography.familyBody,
  },
  fieldsContainer: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.lg,
    padding: appTheme.spacing.lg,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    marginBottom: appTheme.spacing.xl,
  },
  sectionTitle: {
    fontSize: appTheme.typography.size.caption,
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.textSubtle,
    textTransform: 'uppercase',
    marginBottom: appTheme.spacing.lg,
    letterSpacing: 0.5,
  },
  fieldRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: appTheme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: appTheme.colors.border + '50',
  },
  fieldInfo: {
    flex: 1,
  },
  fieldLabel: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textSubtle,
    marginBottom: 2,
  },
  fieldValue: {
    fontSize: appTheme.typography.size.bodyMd,
    color: appTheme.colors.text,
    fontWeight: appTheme.typography.weight.semibold,
  },
  actions: {
    gap: appTheme.spacing.md,
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: appTheme.spacing.xl,
    opacity: 0.7,
  },
  securityText: {
    fontSize: 10,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
  },
});
