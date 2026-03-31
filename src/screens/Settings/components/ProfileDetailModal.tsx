import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { appTheme, normalize } from '@/src/constants/design';
import type { User } from '../../../services/auth/types';

interface ProfileDetailModalProps {
  visible: boolean;
  user: User | null;
  onClose: () => void;
}

export function ProfileDetailModal({ visible, user, onClose }: ProfileDetailModalProps) {
  if (!user) return null;

  const DetailRow = ({ icon, label, value }: { icon: any; label: string; value: string }) => (
    <View style={styles.detailRow}>
      <View style={styles.iconContainer}>
        <Ionicons name={icon} size={20} color={appTheme.colors.primary} />
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
    </View>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Account Details</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color={appTheme.colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            <View style={styles.imageSection}>
              {user.profilePicture ? (
                <Image source={{ uri: user.profilePicture }} style={styles.profileImage} />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Text style={styles.imageInitial}>{(user.identity?.full_name || 'H').charAt(0).toUpperCase()}</Text>
                </View>
              )}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Identity Overview</Text>
              <DetailRow icon="person-outline" label="Full Name" value={user.identity?.full_name || 'Not available'} />
              <DetailRow icon="calendar-outline" label="Date of Birth" value={user.identity?.dob || 'Not available'} />
              <DetailRow icon="male-female-outline" label="Gender" value={user.identity?.gender || 'Not specified'} />
              <DetailRow icon="location-outline" label="Residential Address" value={user.identity?.address || 'Not available'} />
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Account Information</Text>
              <DetailRow icon="finger-print-outline" label="National FIN" value={user.fin || 'Not available'} />
              <DetailRow icon="id-card-outline" label="Fayda Identifier" value={user.identity?.fayda_sub || 'Not linked'} />
              <DetailRow icon="mail-outline" label="Email Address" value={user.email} />
              <DetailRow icon="time-outline" label="E-KYC Verified At" value={user.identity?.ekyc_timestamp ? new Date(user.identity.ekyc_timestamp).toLocaleString() : 'N/A'} />
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Security & Roles</Text>
              <DetailRow icon="shield-checkmark-outline" label="DID Identifier" value={user.did || 'Not generated'} />
              <DetailRow icon="ribbon-outline" label="User Role" value={user.role?.toUpperCase() || 'HOLDER'} />
              <DetailRow icon="radioButtonOn" label="Account Status" value={user.is_active ? 'ACTIVE' : 'INACTIVE'} />
              <DetailRow icon="checkmark-circle-outline" label="NID Verification" value={user.national_id_verified ? 'VERIFIED' : 'PENDING'} />
            </View>
          </ScrollView>

          <TouchableOpacity style={styles.doneBtn} onPress={onClose}>
            <Text style={styles.doneBtnText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    height: '85%',
    padding: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: appTheme.colors.text,
  },
  closeBtn: {
    padding: 4,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  imageSection: {
    alignItems: 'center',
    marginBottom: 32,
    marginTop: 8,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: appTheme.colors.primarySoft,
  },
  imagePlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: appTheme.colors.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: appTheme.colors.primary,
  },
  imageInitial: {
    fontSize: 48,
    fontWeight: 'bold',
    color: appTheme.colors.primary,
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: appTheme.colors.textSubtle,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: appTheme.colors.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  textContainer: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    color: appTheme.colors.textSubtle,
    marginBottom: 2,
  },
  value: {
    fontSize: 16,
    color: appTheme.colors.text,
    fontWeight: '600',
  },
  doneBtn: {
    backgroundColor: appTheme.colors.primary,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 12,
  },
  doneBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
