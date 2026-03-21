import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, FadeInSection, ScreenBackground } from '../components/common';
import { appTheme } from '../constants/design';

export default function ScanScreen() {
  return (
    <ScreenBackground>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <FadeInSection>
          <View style={styles.headerRow}>
            <Image 
              source={require('../../assets/images/icon.png')} 
              style={styles.headerLogo} 
              resizeMode="contain"
            />
            <View>
              <Text style={styles.title}>Scan to Verify</Text>
              <Text style={styles.subtitle}>Present or scan credentials</Text>
            </View>
          </View>
        </FadeInSection>

        <FadeInSection delay={40}>
          <View style={styles.scannerContainer}>
            <View style={styles.scannerBox}>
              <View style={styles.scannerCornerTopLeft} />
              <View style={styles.scannerCornerTopRight} />
              <View style={styles.scannerCornerBottomLeft} />
              <View style={styles.scannerCornerBottomRight} />
              
              <Ionicons name="qr-code-outline" size={80} color={appTheme.colors.primary + '40'} />
              <Text style={styles.scannerText}>Align QR Code</Text>
            </View>
          </View>
        </FadeInSection>

        <FadeInSection delay={80}>
          <View style={styles.actions}>
            <Button title="Open Camera" icon="camera-outline" fullWidth />
            <Button title="Import from Gallery" variant="outline" icon="image-outline" fullWidth />
          </View>
        </FadeInSection>

        <FadeInSection delay={120}>
          <View style={styles.helpCard}>
            <Ionicons name="information-circle-outline" size={20} color={appTheme.colors.primary} />
            <Text style={styles.helpText}>
              Point your camera at a National Credentials Wallet QR code to verify or import digital identity.
            </Text>
          </View>
        </FadeInSection>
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerLogo: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: appTheme.colors.primarySoft,
  },
  title: {
    fontSize: appTheme.typography.size.hero,
    fontWeight: appTheme.typography.weight.heavy,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: 4,
    fontSize: appTheme.typography.size.body,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.textMuted,
  },
  scannerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  scannerBox: {
    width: 280,
    height: 280,
    backgroundColor: appTheme.colors.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    ...appTheme.shadow.medium,
  },
  scannerText: {
    marginTop: 16,
    fontSize: appTheme.typography.size.body,
    fontWeight: appTheme.typography.weight.semibold,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
  },
  scannerCornerTopLeft: {
    position: 'absolute', top: 20, left: 20, width: 30, height: 30,
    borderTopWidth: 4, borderLeftWidth: 4, borderColor: appTheme.colors.primary,
    borderTopLeftRadius: 8,
  },
  scannerCornerTopRight: {
    position: 'absolute', top: 20, right: 20, width: 30, height: 30,
    borderTopWidth: 4, borderRightWidth: 4, borderColor: appTheme.colors.primary,
    borderTopRightRadius: 8,
  },
  scannerCornerBottomLeft: {
    position: 'absolute', bottom: 20, left: 20, width: 30, height: 30,
    borderBottomWidth: 4, borderLeftWidth: 4, borderColor: appTheme.colors.primary,
    borderBottomLeftRadius: 8,
  },
  scannerCornerBottomRight: {
    position: 'absolute', bottom: 20, right: 20, width: 30, height: 30,
    borderBottomWidth: 4, borderRightWidth: 4, borderColor: appTheme.colors.primary,
    borderBottomRightRadius: 8,
  },
  actions: {
    gap: 12,
  },
  helpCard: {
    flexDirection: 'row',
    backgroundColor: appTheme.colors.primarySoft,
    padding: 16,
    borderRadius: 16,
    gap: 12,
    alignItems: 'center',
  },
  helpText: {
    flex: 1,
    fontSize: appTheme.typography.size.captionMd,
    color: appTheme.colors.primary,
    fontFamily: appTheme.typography.familyBody,
    lineHeight: 18,
  },
});
