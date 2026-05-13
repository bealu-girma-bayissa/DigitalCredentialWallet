import { appTheme } from '@/src/constants/design';
import { DecentralizedCredential } from '@/src/types/credential';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { formatClaimValue, getCredentialClaimSections, humanizeKey } from '../../../utils/uiHelpers';

interface Props {
  credential: DecentralizedCredential;
}

export function ProfessionalCredentialCard({ credential }: Props) {
  const claimSections = getCredentialClaimSections(credential);
  const holderClaims = claimSections.find((section) => section.key === 'holder_info')?.claims || {};
  const credentialDataClaims = claimSections.find((section) => section.key === 'credential_data')?.claims
    || claimSections.find((section) => section.key === 'other')?.claims
    || {};
  const visual = credential.render_metadata.visual;
  const bgColor = visual.background_color || appTheme.colors.primary;

  const personalClaims = Object.entries(holderClaims);
  const otherClaims = Object.entries(credentialDataClaims);

  // Generate QR payload offline
  const qrPayload = credential.id || 'DID:DOCUMENT:123';

  return (
    <View style={styles.cardContainer}>
      {/* Top Banner */}
      <View style={[styles.topBanner, { backgroundColor: bgColor }]}>
         <View style={styles.holographicOverlay} />
         <Text style={styles.bannerText}>OFFICIAL VERIFIED CREDENTIAL</Text>
      </View>

      <View style={styles.cardContent}>
        {/* Top: Personal Information */}
        {personalClaims.length > 0 ? (
          <View style={styles.section}>
              <Text style={styles.sectionHeader}>HOLDER INFORMATION</Text>
              <View style={styles.claimsGrid}>
                  {personalClaims.map(([k, v]) => (
                      <View key={k} style={styles.claimItem}>
                          <Text style={styles.claimKey}>{humanizeKey(k)}</Text>
                          <Text style={styles.claimValue} numberOfLines={2}>{formatClaimValue(v)}</Text>
                      </View>
                  ))}
              </View>
          </View>
        ) : null}

        <View style={styles.divider} />

        {/* Middle: Document Details */}
        <View style={styles.section}>
            <Text style={styles.sectionHeader}>DOCUMENT DETAILS</Text>
            <Text style={styles.docTitle}>{credential.render_metadata.title}</Text>
            {credential.type && <Text style={styles.docSub}>{humanizeKey(credential.type)}</Text>}
            {otherClaims.length > 0 ? (
              <View style={styles.claimsGrid}>
                {otherClaims.map(([k, v]) => (
                  <View key={k} style={styles.claimItem}>
                    <Text style={styles.claimKey}>{humanizeKey(k)}</Text>
                    <Text style={styles.claimValue} numberOfLines={2}>{formatClaimValue(v)}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.docSub}>No credential-specific fields available.</Text>
            )}
        </View>

        <View style={styles.divider} />

        {/* Bottom Section */}
           <View style={styles.bottomSection}>
              <View style={styles.issuerInfo}>
                 <Text style={styles.issuerLabel}>ISSUED BY</Text>
                 <Text style={styles.issuerName}>{credential.render_metadata.issuer_name}</Text>
                 <View style={styles.authBadge}>
                    <Ionicons name="shield-checkmark" size={14} color={appTheme.colors.success} />
                    <Text style={styles.authText}>W3C Verifiable Credential</Text>
                 </View>
              </View>
              <View style={styles.sealWrapper}>
                  <View style={[styles.digitalSeal, { borderColor: bgColor + '40' }]}>
                      <Ionicons name="ribbon" size={20} color={bgColor} />
                      <Text style={[styles.sealText, { color: bgColor }]}>VALID</Text>
                  </View>
                  <View style={styles.qrWrapper}>
                      <QRCode value={qrPayload} size={50} color="#000" backgroundColor="#fff" quietZone={0} />
                  </View>
              </View>
           </View>
      </View>
      {/* Decoration bar at the bottom */}
      <View style={[styles.bottomDecoration, { backgroundColor: bgColor }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
     backgroundColor: '#fff',
     borderRadius: 16,
     borderWidth: 1,
     borderColor: appTheme.colors.border,
     overflow: 'hidden',
     ...appTheme.shadows.premium,
     marginTop: 10,
  },
  topBanner: {
     paddingVertical: 12,
     alignItems: 'center',
     justifyContent: 'center',
  },
  bannerText: {
     color: '#fff',
     fontSize: 10,
     fontWeight: '800',
     letterSpacing: 2,
  },
  cardContent: {
     padding: 24,
     backgroundColor: '#FFFAFA', // Slight off-white
  },
  section: {
    marginVertical: 4,
  },
  sectionHeader: {
    fontSize: 10,
    fontWeight: '800',
    color: appTheme.colors.textSubtle,
    letterSpacing: 1.5,
    marginBottom: 16,
  },
  claimsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  claimItem: {
    minWidth: '45%',
    flex: 1,
  },
  claimKey: {
    fontSize: 9,
    color: appTheme.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  claimValue: {
    fontSize: 14,
    color: appTheme.colors.text,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  docTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: appTheme.colors.text,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 4,
  },
  docSub: {
    fontSize: 12,
    color: appTheme.colors.textMuted,
    marginBottom: 16,
  },
  divider: {
    height: 1,
    backgroundColor: appTheme.colors.borderStrong,
    marginVertical: 20,
    opacity: 0.5,
  },
  bottomSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  issuerInfo: {
    flex: 1,
    paddingRight: 16,
  },
  issuerLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: appTheme.colors.textSubtle,
    letterSpacing: 1,
    marginBottom: 4,
  },
  issuerName: {
    fontSize: 16,
    fontWeight: '800',
    color: appTheme.colors.text,
    marginBottom: 10,
  },
  authBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  authText: {
    color: appTheme.colors.success,
    fontSize: 10,
    fontWeight: '800',
  },
  qrWrapper: {
    padding: 6,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: appTheme.colors.borderStrong,
    borderRadius: 8,
  },
  qrImage: {
    width: 64,
    height: 64,
  },
  bottomDecoration: {
      height: 4,
      width: '100%',
  },
  holographicOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.1)',
    opacity: 0.5,
  },
  sealWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  digitalSeal: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-15deg' }],
    backgroundColor: 'rgba(255,255,255,0.8)',
  },
  sealText: {
    fontSize: 7,
    fontWeight: '900',
    marginTop: -2,
  }
});
