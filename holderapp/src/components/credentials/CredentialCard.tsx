import React from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { appTheme } from '../../constants/design';
import { Badge } from '../common/Badge';
import { DecentralizedCredential } from '@/holderapp/src/types/credential';

interface CredentialCardProps {
  credential: DecentralizedCredential;
  onPress?: () => void;
}

export default function CredentialCard({ credential, onPress }: CredentialCardProps) {
  const { render_metadata, status } = credential;
  const { visual, title, issuer_name } = render_metadata;

  const isNationalId = title.toLowerCase().includes('national id') || title.toLowerCase().includes('fayda');
  const brandColor = visual.background_color || appTheme.colors.primary;
  const textColor = visual.text_color || '#FFFFFF';

  return (
    <Pressable 
      style={({ pressed }) => [
        styles.card,
        { borderColor: brandColor + '40' }, // 25% opacity border
        pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] }
      ]} 
      onPress={onPress}
    >
      <View style={[styles.brandAccent, { backgroundColor: brandColor }]} />
      
      {isNationalId && (
        <View style={styles.flagStripes}>
          <View style={[styles.flagStripe, { backgroundColor: '#009A44' }]} />
          <View style={[styles.flagStripe, { backgroundColor: '#FEDD00' }]} />
          <View style={[styles.flagStripe, { backgroundColor: '#EF3340' }]} />
        </View>
      )}

      <View style={styles.cardContent}>
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Text style={styles.title} numberOfLines={1}>{title}</Text>
            <Text style={styles.issuer}>{issuer_name}</Text>
          </View>
          <Badge 
            label={status} 
            tone={status === 'ACTIVE' ? 'success' : 'error'} 
          />
        </View>

        <View style={styles.footer}>
          <View style={styles.offlineIndicator}>
            <Ionicons name="cloud-offline-outline" size={14} color={appTheme.colors.textSubtle} />
            <Text style={styles.offlineText}>Offline Ready</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={appTheme.colors.textSubtle} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.xl,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    overflow: 'hidden',
    marginBottom: appTheme.spacing.md,
    ...appTheme.shadows.soft,
  },
  brandAccent: {
    height: 4,
    width: '100%',
  },
  flagStripes: {
    height: 3,
    flexDirection: 'row',
  },
  flagStripe: {
    flex: 1,
  },
  cardContent: {
    padding: appTheme.spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  titleContainer: {
    flex: 1,
    marginRight: 10,
  },
  title: {
    fontSize: appTheme.typography.size.bodyLg,
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.text,
    marginBottom: 2,
  },
  issuer: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  offlineIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  offlineText: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
  },
});

