import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Badge, FadeInSection, ScreenBackground } from '../components/common';
import { appTheme } from '../constants/design';
import { useAuth } from '../contexts/AuthContext';
import { Activity, activityService } from '../services/activityService';
import { mockCredentialService } from '../services/mockCredentialService';

export default function HomeScreen() {
  const router = useRouter();
  const { authState } = useAuth();
  const [credentials, setCredentials] = useState<any[]>([]);
  const [recentActivities, setRecentActivities] = useState<Activity[]>([]);

  useFocusEffect(
    React.useCallback(() => {
      loadCredentials();
      loadActivities();
    }, [])
  );

  const loadCredentials = async () => {
    try {
      const creds = await mockCredentialService.getHolderCredentials('did:example:holder-001');
      setCredentials(creds.slice(0, 3)); // Show first 3 credentials
    } catch (error) {
      console.error('Failed to load credentials:', error);
    }
  };

  const loadActivities = async () => {
    try {
      const activities = await activityService.getRecentActivities(5);
      setRecentActivities(activities);
    } catch (error) {
      console.error('Failed to load activities:', error);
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

  return (
    <ScreenBackground>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <FadeInSection>
          <View style={styles.profileHeader}>
            <View style={styles.profileImageContainer}>
              {authState.user?.profilePicture ? (
                <Image 
                  source={{ uri: authState.user.profilePicture }} 
                  style={styles.profileImage}
                />
              ) : (
                <View style={styles.profileImagePlaceholder}>
                  <Ionicons name="person" size={40} color={appTheme.colors.primary} />
                </View>
              )}
              <View style={styles.verifiedBadge}>
                <Ionicons name="checkmark" size={16} color="#fff" />
              </View>
            </View>
            <Text style={styles.userName}>{authState.user?.fullName || 'User'}</Text>
          </View>
        </FadeInSection>

        {/* Wallet Status Card */}
        <FadeInSection delay={40} style={styles.statusCard}>
          <View style={styles.statusContent}>
            <Ionicons name="shield-checkmark" size={28} color={appTheme.colors.primary} />
            <View style={styles.statusText}>
              <Text style={styles.statusLabel}>ID Wallet:</Text>
              <Text style={styles.statusValue}>SECURE</Text>
            </View>
          </View>
        </FadeInSection>

        {/* Request New Credential Button */}
        <FadeInSection delay={80}>
          <TouchableOpacity 
            style={styles.requestButton}
            onPress={() => router.push('/(tabs)/credentials')}
          >
            <Ionicons name="add-circle" size={24} color="#fff" />
            <Text style={styles.requestButtonText}>REQUEST NEW CREDENTIAL</Text>
          </TouchableOpacity>
        </FadeInSection>

        {/* Credentials Grid */}
        <FadeInSection delay={120}>
          <View style={styles.credentialsGrid}>
            {credentials.map((credential) => (
              <TouchableOpacity
                key={credential.id}
                style={styles.credentialCard}
                onPress={() => router.push('/(tabs)/credentials')}
              >
                <View style={styles.credentialIconContainer}>
                  <Ionicons 
                    name={getCredentialIcon(credential.credential_type)} 
                    size={32} 
                    color={appTheme.colors.primary}
                  />
                </View>
                <Text style={styles.credentialType} numberOfLines={2}>
                  {credential.credential_type}
                </Text>
                <Badge 
                  label="VALID" 
                  tone={credential.status === 'ACTIVE' ? 'success' : 'warning'}
                />
                <Text style={styles.credentialIssuer} numberOfLines={1}>
                  Issuer: {credential.issuer_did.split(':').pop()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </FadeInSection>

        {/* Recent Activity */}
        <FadeInSection delay={160}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <View style={styles.activityList}>
            {recentActivities.length > 0 ? (
              recentActivities.map((activity) => (
                <View key={activity.id} style={styles.activityItem}>
                  <View style={styles.activityIcon}>
                    <Ionicons 
                      name={activityService.getActivityIcon(activity.type)} 
                      size={20} 
                      color={appTheme.colors.primary}
                    />
                  </View>
                  <View style={styles.activityContent}>
                    <Text style={styles.activityTitle}>{activity.title}</Text>
                    <Text style={styles.activityTime}>
                      {activityService.formatTimeAgo(activity.timestamp)}
                    </Text>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.emptyActivity}>
                <Ionicons name="information-circle" size={24} color={appTheme.colors.textSubtle} />
                <Text style={styles.emptyActivityText}>No recent activities</Text>
              </View>
            )}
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
    gap: appTheme.spacing.lg,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: appTheme.spacing.md,
  },
  profileImageContainer: {
    position: 'relative',
    marginBottom: appTheme.spacing.md,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: appTheme.colors.primary,
  },
  profileImagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: appTheme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: appTheme.colors.primary,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: appTheme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: appTheme.colors.background,
  },
  userName: {
    fontSize: 24,
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.text,
    textAlign: 'center',
  },
  statusCard: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    padding: appTheme.spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: appTheme.spacing.lg,
    ...appTheme.shadow.soft,
  },
  statusContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: appTheme.spacing.lg,
    flex: 1,
  },
  statusText: {
    flex: 1,
  },
  statusLabel: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statusValue: {
    fontSize: appTheme.typography.size.title,
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.primary,
    marginTop: 2,
  },
  requestButton: {
    backgroundColor: appTheme.colors.primary,
    borderRadius: appTheme.radius.lg,
    paddingVertical: appTheme.spacing.lg,
    paddingHorizontal: appTheme.spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: appTheme.spacing.md,
    ...appTheme.shadow.soft,
  },
  requestButtonText: {
    fontSize: appTheme.typography.size.bodyLg,
    fontWeight: appTheme.typography.weight.bold,
    color: '#fff',
    fontFamily: appTheme.typography.familyHeading,
    letterSpacing: 0.5,
  },
  credentialsGrid: {
    flexDirection: 'row',
    gap: appTheme.spacing.md,
    flexWrap: 'wrap',
  },
  credentialCard: {
    flex: 1,
    minWidth: '30%',
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    padding: appTheme.spacing.md,
    alignItems: 'center',
    gap: appTheme.spacing.sm,
    ...appTheme.shadow.soft,
  },
  credentialIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: appTheme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  credentialType: {
    fontSize: appTheme.typography.size.caption,
    fontWeight: appTheme.typography.weight.semibold,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyBody,
    textAlign: 'center',
  },
  credentialIssuer: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: appTheme.typography.size.title,
    fontWeight: appTheme.typography.weight.bold,
    fontFamily: appTheme.typography.familyHeading,
    color: appTheme.colors.text,
    marginBottom: appTheme.spacing.md,
  },
  activityList: {
    gap: appTheme.spacing.md,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: appTheme.spacing.md,
    paddingVertical: appTheme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: appTheme.colors.border,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: appTheme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: appTheme.typography.size.body,
    fontWeight: appTheme.typography.weight.semibold,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyBody,
  },
  activityTime: {
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
    marginTop: 2,
  },
  emptyActivity: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: appTheme.spacing.xl,
    gap: appTheme.spacing.md,
  },
  emptyActivityText: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
  },
});
