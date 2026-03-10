import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Image } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';

import { Button, ScreenBackground } from '../components/common';
import { appTheme } from '../constants/design';
import { authService } from '../services/authService';

export default function SignupScreen() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets[0].base64) {
        setProfilePicture(`data:image/jpeg;base64,${result.assets[0].base64}`);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      alert('Failed to pick image');
    }
  };

  const handleSignup = async () => {
    if (!fullName || !email || !password) {
      alert('Please fill in all fields');
      return;
    }

    if (password.length < 6) {
      alert('Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);
    try {
      // Create the account with profile picture
      const user = await authService.signup(fullName, email, password);
      
      // Update user with profile picture if selected
      if (profilePicture) {
        user.profilePicture = profilePicture;
        await authService.updateUserProfile(user);
      }
      
      // Clear the auth state so user isn't logged in
      await authService.logout();
      
      // Show success message
      alert('Account created successfully! Please login with your credentials.');
      
      // Navigate to login screen
      router.replace('/login');
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Could not create account. Please try again.';
      alert('Signup Error: ' + errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScreenBackground>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Sign up to start using your digital wallet</Text>
        </View>

        <View style={styles.form}>
          {/* Profile Picture */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Profile Picture (Optional)</Text>
            <TouchableOpacity 
              style={styles.profilePictureContainer}
              onPress={pickImage}
              disabled={isLoading}
            >
              {profilePicture ? (
                <>
                  <Image source={{ uri: profilePicture }} style={styles.profileImage} />
                  <View style={styles.changePhotoOverlay}>
                    <Ionicons name="camera" size={24} color="#fff" />
                  </View>
                </>
              ) : (
                <View style={styles.profilePlaceholder}>
                  <Ionicons name="person-add" size={40} color={appTheme.colors.primary} />
                  <Text style={styles.placeholderText}>Add Photo</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Your full name"
              placeholderTextColor={appTheme.colors.textSubtle}
              value={fullName}
              onChangeText={setFullName}
              editable={!isLoading}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="you@example.com"
              placeholderTextColor={appTheme.colors.textSubtle}
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
              editable={!isLoading}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Create password (min 6 characters)"
              placeholderTextColor={appTheme.colors.textSubtle}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              editable={!isLoading}
            />
          </View>

          <Button title="Create Account" onPress={handleSignup} loading={isLoading} />

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.push('/login')} disabled={isLoading}>
              <Text style={styles.link}>Login</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: appTheme.spacing.screenH,
    paddingTop: 60,
    paddingBottom: 40,
    gap: appTheme.spacing.xxxl,
  },
  header: {
    gap: 8,
  },
  title: {
    fontSize: appTheme.typography.size.hero,
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyHeading,
  },
  subtitle: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.textMuted,
    fontFamily: appTheme.typography.familyBody,
  },
  form: {
    gap: appTheme.spacing.lg,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: appTheme.typography.size.caption,
    fontWeight: appTheme.typography.weight.semibold,
    color: appTheme.colors.textMuted,
    fontFamily: appTheme.typography.familyBody,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  profilePictureContainer: {
    width: '100%',
    height: 140,
    borderRadius: appTheme.radius.lg,
    borderWidth: 2,
    borderColor: appTheme.colors.border,
    borderStyle: 'dashed',
    overflow: 'hidden',
    backgroundColor: appTheme.colors.surface,
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },
  changePhotoOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: appTheme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profilePlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  placeholderText: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.primary,
    fontWeight: appTheme.typography.weight.semibold,
    fontFamily: appTheme.typography.familyBody,
  },
  input: {
    backgroundColor: appTheme.colors.surfaceStrong,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: appTheme.typography.size.bodyLg,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyBody,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: appTheme.spacing.md,
  },
  footerText: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.textMuted,
    fontFamily: appTheme.typography.familyBody,
  },
  link: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.primary,
    fontWeight: appTheme.typography.weight.semibold,
    fontFamily: appTheme.typography.familyBody,
  },
});
