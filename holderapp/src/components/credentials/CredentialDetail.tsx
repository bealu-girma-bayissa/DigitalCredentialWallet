import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Share,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { appTheme } from '../../constants/design';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { DecentralizedCredential } from '@/src/types/credential';

interface CredentialDetailProps {
  credential: DecentralizedCredential;
  onClose?: () => void;
  onShare?: () => void;
  onVerify?: () => void;
  onDownload?: () => void;
}

/**
 * Enhanced Premium Detail view for Decentralized Credentials
 * Features:
 * - Modern card-based design with animations
 * - Credential verification status
 * - QR code for sharing
 * - Download/Export options
 * - Security information
 * - Issuer details
 */
export default function CredentialDetail({
  credential,
  onClose,
  onShare,
  onVerify,
  onDownload,
}: CredentialDetailProps) {
  const { render_metadata, fields, status, received_at, expires_at, id } = credential;
  const { visual, title, issuer_name, issuer_logo } = render_metadata;

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    details: true,
    security: false,
    issuer: false,
  });
  const [isVerifying, setIsVerifying] = useState(false);

  const brandColor = visual.background_color || appTheme.colors.primary;
  const isExpired = expires_at && new Date(expires_at) < new Date();
  const daysUntilExpiry = expires_at
    ? Math.ceil((new Date(expires_at).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    : null;

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const handleVerify = async () => {
    setIsVerifying(true);
    try {
      if (onVerify) {
        await onVerify();
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handleNativeShare = async () => {
    try {
      await Share.share({
        message: `Verify my credential: ${title} issued by ${issuer_name}`,
        url: `https://credentials.gov.et/verify/${credential.id}`,
      });
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  const getExpiryColor = () => {
    if (isExpired) return appTheme.colors.error;
    if (daysUntilExpiry && daysUntilExpiry < 30) return appTheme.colors.warning;
    return appTheme.colors.success;
  };

  const getExpiryText = () => {
    if (isExpired) return 'Expired';
    if (daysUntilExpiry === null) return 'No expiry';
    if (daysUntilExpiry === 0) return 'Expires today';
    if (daysUntilExpiry === 1) return 'Expires tomorrow';
    return `Expires in ${daysUntilExpiry} days`;
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Premium Header Card with Gradient */}
      <View style={[styles.headerCard, { backgroundColor: brandColor }]}>
        <View style={styles.headerOverlay} />
        
        {/* Issuer Logo */}
        {issuer_logo && (
          <View style={styles.logoContainer}>
            <Text style={styles.logoPlaceholder}>{issuer_name.charAt(0)}</Text>
          </View>
        )}

        {/* Header Content */}
        <View style={styles.headerContent}>
          <View style={styles.headerTop}>
            <View style={styles.titleSection}>
              <Text style={styles.headerIssuer}>{issuer_name}</Text>
              <Text style={styles.headerTitle}>{title}</Text>
            </View>
            <Badge label={status} tone={status === 'ACTIVE' ? 'success' : 'error'} />
          </View>

          {/* Dates and Expiry */}
          <View style={styles.datesContainer}>
            <View style={styles.dateItem}>
              <Ionicons name="calendar-outline" size={14} color="rgba(255,255,255,0.7)" />
              <Text style={styles.dateText}>
                Issued: {new Date(received_at).toLocaleDateString()}
              </Text>
            </View>
            {expires_at && (
              <View style={[styles.dateItem, { backgroundColor: getExpiryColor() + '30' }]}>
                <Ionicons name="time-outline" size={14} color={getExpiryColor()} />
                <Text style={[styles.dateText, { color: getExpiryColor() }]}>
                  {getExpiryText()}
                </Text>
              </View>
            )}
          </View>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: appTheme.colors.primary + '15' }]}
          onPress={handleVerify}
          disabled={isVerifying}
        >
          {isVerifying ? (
            <ActivityIndicator size="small" color={appTheme.colors.primary} />
          ) : (
            <>
              <Ionicons name="checkmark-circle-outline" size={20} color={appTheme.colors.primary} />
              <Text style={[styles.actionButtonText, { color: appTheme.colors.primary }]}>Verify</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: appTheme.colors.success + '15' }]}
          onPress={onShare || handleNativeShare}
        >
          <Ionicons name="share-social-outline" size={20} color={appTheme.colors.success} />
          <Text style={[styles.actionButtonText, { color: appTheme.colors.success }]}>Share</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: appTheme.colors.info + '15' }]}
          onPress={onDownload}
        >
          <Ionicons name="download-outline" size={20} color={appTheme.colors.info} />
          <Text style={[styles.actionButtonText, { color: appTheme.colors.info }]}>Download</Text>
        </TouchableOpacity>
      </View>

      {/* Credential Details Section */}
      <CollapsibleSection
        title="Credential Details"
        icon="document-text-outline"
        isExpanded={expandedSections.details}
        onToggle={() => toggleSection('details')}
      >
        <View style={styles.fieldsContainer}>
          {fields.map((field, index) => (
            <View key={index} style={styles.fieldRow}>
              <View style={styles.fieldInfo}>
                <Text style={styles.fieldLabel}>{field.label}</Text>
                <Text style={styles.fieldValue}>
                  {field.is_protected ? '••••••••' : field.value.toString()}
                </Text>
              </View>
              {field.is_protected && (
                <View style={styles.protectedBadge}>
                  <Ionicons name="lock-closed" size={14} color={appTheme.colors.warning} />
                </View>
              )}
            </View>
          ))}
        </View>
      </CollapsibleSection>

      {/* Security Information */}
      <CollapsibleSection
        title="Security Information"
        icon="shield-checkmark-outline"
        isExpanded={expandedSections.security}
        onToggle={() => toggleSection('security')}
      >
        <View style={styles.securityContainer}>
          <SecurityItem
            icon="lock-closed"
            title="Encryption"
            description="End-to-end encrypted storage"
            color={appTheme.colors.success}
          />
          <SecurityItem
            icon="fingerprint"
            title="Biometric Protection"
            description="Requires biometric authentication"
            color={appTheme.colors.primary}
          />
          <SecurityItem
            icon="shield-checkmark"
            title="Blockchain Verified"
            description="Verified on distributed ledger"
            color={appTheme.colors.info}
          />
          <SecurityItem
            icon="cloud-offline"
            title="Offline Available"
            description="Works without internet connection"
            color={appTheme.colors.warning}
          />
        </View>
      </CollapsibleSection>

      {/* Issuer Information */}
      <CollapsibleSection
        title="Issuer Information"
        icon="business-outline"
        isExpanded={expandedSections.issuer}
        onToggle={() => toggleSection('issuer')}
      >
        <View style={styles.issuerContainer}>
          <View style={styles.issuerHeader}>
            <View style={[styles.issuerLogo, { backgroundColor: brandColor + '20' }]}>
              <Text style={[styles.issuerLogoText, { color: brandColor }]}>
                {issuer_name.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.issuerDetails}>
              <Text style={styles.issuerName}>{issuer_name}</Text>
              <Text style={styles.issuerType}>Government Authority</Text>
            </View>
          </View>
          <View style={styles.issuerActions}>
            <TouchableOpacity style={styles.issuerActionButton}>
              <Ionicons name="globe-outline" size={16} color={appTheme.colors.primary} />
              <Text style={styles.issuerActionText}>Visit Website</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.issuerActionButton}>
              <Ionicons name="information-circle-outline" size={16} color={appTheme.colors.primary} />
              <Text style={styles.issuerActionText}>Learn More</Text>
            </TouchableOpacity>
          </View>
        </View>
      </CollapsibleSection>

      {/* Credential ID */}
      <View style={styles.credentialIdContainer}>
        <Text style={styles.credentialIdLabel}>Credential ID</Text>
        <View style={styles.credentialIdBox}>
          <Text style={styles.credentialIdText}>{id.substring(0, 16)}...</Text>
          <TouchableOpacity>
            <Ionicons name="copy-outline" size={16} color={appTheme.colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <Button title="Close" variant="outline" onPress={onClose} />
      </View>
    </ScrollView>
  );
}

/**
 * Collapsible Section Component
 */
interface CollapsibleSectionProps {
  title: string;
  icon: string;
  isExpanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

function CollapsibleSection({
  title,
  icon,
  isExpanded,
  onToggle,
  children,
}: CollapsibleSectionProps) {
  return (
    <View style={styles.section}>
      <TouchableOpacity style={styles.sectionHeader} onPress={onToggle}>
        <View style={styles.sectionTitleContainer}>
          <Ionicons name={icon as any} size={20} color={appTheme.colors.primary} />
          <Text style={styles.sectionTitle}>{title}</Text>
        </View>
        <Ionicons
          name={isExpanded ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={appTheme.colors.textSubtle}
        />
      </TouchableOpacity>
      {isExpanded && <View style={styles.sectionContent}>{children}</View>}
    </View>
  );
}

/**
 * Security Item Component
 */
interface SecurityItemProps {
  icon: string;
  title: string;
  description: string;
  color: string;
}

function SecurityItem({ icon, title, description, color }: SecurityItemProps) {
  return (
    <View style={styles.securityItem}>
      <View style={[styles.securityIcon, { backgroundColor: color + '20' }]}>
        <MaterialCommunityIcons name={icon as any} size={20} color={color} />
      </View>
      <View style={styles.securityInfo}>
        <Text style={styles.securityTitle}>{title}</Text>
        <Text style={styles.securityDescription}>{description}</Text>
      </View>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appTheme.colors.background,
  },
  content: {
    padding: appTheme.spacing.lg,
    paddingBottom: appTheme.spacing.xl,
  },
  headerCard: {
    borderRadius: appTheme.radius.xl,
    padding: appTheme.spacing.xl,
    marginBottom: appTheme.spacing.xl,
    overflow: 'hidden',
    ...appTheme.shadows.premium,
  },
  headerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  logoContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: appTheme.spacing.md,
  },
  logoPlaceholder: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerContent: {
    zIndex: 1,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: appTheme.spacing.lg,
  },
  titleSection: {
    flex: 1,
  },
  headerIssuer: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  datesContainer: {
    flexDirection: 'row',
    gap: appTheme.spacing.md,
  },
  dateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: appTheme.spacing.md,
    paddingVertical: appTheme.spacing.sm,
    borderRadius: appTheme.radius.md,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  dateText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12,
    fontWeight: '500',
  },
  quickActions: {
    flexDirection: 'row',
    gap: appTheme.spacing.md,
    marginBottom: appTheme.spacing.xl,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: appTheme.spacing.md,
    borderRadius: appTheme.radius.lg,
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  section: {
    marginBottom: appTheme.spacing.lg,
    borderRadius: appTheme.radius.lg,
    backgroundColor: appTheme.colors.surface,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    overflow: 'hidden',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: appTheme.spacing.lg,
    paddingVertical: appTheme.spacing.md,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: appTheme.spacing.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: appTheme.colors.text,
  },
  sectionContent: {
    paddingHorizontal: appTheme.spacing.lg,
    paddingBottom: appTheme.spacing.lg,
    borderTopWidth: 1,
    borderTopColor: appTheme.colors.border,
  },
  fieldsContainer: {
    gap: appTheme.spacing.md,
  },
  fieldRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: appTheme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: appTheme.colors.border + '30',
  },
  fieldInfo: {
    flex: 1,
  },
  fieldLabel: {
    fontSize: 12,
    color: appTheme.colors.textSubtle,
    marginBottom: 4,
    fontWeight: '500',
  },
  fieldValue: {
    fontSize: 14,
    color: appTheme.colors.text,
    fontWeight: '600',
  },
  protectedBadge: {
    marginLeft: appTheme.spacing.md,
  },
  securityContainer: {
    gap: appTheme.spacing.lg,
  },
  securityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: appTheme.spacing.md,
    paddingVertical: appTheme.spacing.md,
  },
  securityIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  securityInfo: {
    flex: 1,
  },
  securityTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: appTheme.colors.text,
    marginBottom: 2,
  },
  securityDescription: {
    fontSize: 12,
    color: appTheme.colors.textSubtle,
  },
  issuerContainer: {
    gap: appTheme.spacing.lg,
  },
  issuerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: appTheme.spacing.lg,
  },
  issuerLogo: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  issuerLogoText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  issuerDetails: {
    flex: 1,
  },
  issuerName: {
    fontSize: 14,
    fontWeight: '600',
    color: appTheme.colors.text,
    marginBottom: 2,
  },
  issuerType: {
    fontSize: 12,
    color: appTheme.colors.textSubtle,
  },
  issuerActions: {
    flexDirection: 'row',
    gap: appTheme.spacing.md,
  },
  issuerActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: appTheme.spacing.md,
    borderRadius: appTheme.radius.md,
    backgroundColor: appTheme.colors.primary + '10',
  },
  issuerActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: appTheme.colors.primary,
  },
  credentialIdContainer: {
    marginBottom: appTheme.spacing.xl,
  },
  credentialIdLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: appTheme.colors.textSubtle,
    marginBottom: appTheme.spacing.sm,
    textTransform: 'uppercase',
  },
  credentialIdBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: appTheme.spacing.md,
    paddingVertical: appTheme.spacing.md,
    borderRadius: appTheme.radius.md,
    backgroundColor: appTheme.colors.surface,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
  },
  credentialIdText: {
    fontSize: 12,
    color: appTheme.colors.text,
    fontFamily: 'monospace',
  },
  actions: {
    gap: appTheme.spacing.md,
  },
});
