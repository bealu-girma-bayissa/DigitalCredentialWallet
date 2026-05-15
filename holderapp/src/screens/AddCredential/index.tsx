import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Platform, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Alert } from 'react-native';
import { ScreenBackground } from '../../components/common';
import { Button } from '../../components/common/Button';
import { appTheme } from '../../constants/design';

export default function AddCredentialScreen() {
    const router = useRouter();
    const [credentialName, setCredentialName] = useState('');
    const [issuer, setIssuer] = useState('');
    const [credentialId, setCredentialId] = useState('');
    const [issueDate, setIssueDate] = useState('');
    const [expiryDate, setExpiryDate] = useState('');

    const handleSave = () => {
        if (!credentialName.trim() || !issuer.trim() || !credentialId.trim()) {
            Alert.alert('Missing Fields', 'Please fill in Credential Name, Issuer Organization, and Credential ID before saving.');
            return;
        }
        router.back();
    };

    return (
        <ScreenBackground>
            <SafeAreaView style={styles.safeArea}>
                {/* Modern Header */}
                <View style={styles.header}>
                    <TouchableOpacity 
                        style={styles.backBtn} 
                        onPress={() => router.back()}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="arrow-back" size={24} color={appTheme.colors.text} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Add Credential</Text>
                    <View style={{ width: 44 }} />
                </View>

                <ScrollView 
                    contentContainerStyle={styles.content}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Info Card */}
                    <View style={styles.infoCard}>
                        <View style={styles.infoIconWrap}>
                            <Ionicons name="information-circle" size={24} color={appTheme.colors.primary} />
                        </View>
                        <Text style={styles.infoText}>
                            Add a new credential to your secure wallet. All information is encrypted and stored locally.
                        </Text>
                    </View>

                    {/* Form */}
                    <View style={styles.form}>
                        <View style={styles.formGroup}>
                            <Text style={styles.label}>Credential Name</Text>
                            <View style={styles.inputWrapper}>
                                <Ionicons name="document-text" size={20} color={appTheme.colors.textSubtle} style={styles.inputIcon} />
                                <TextInput 
                                    style={styles.input} 
                                    placeholder="e.g. Driver License"
                                    placeholderTextColor={appTheme.colors.textSubtle}
                                    value={credentialName}
                                    onChangeText={setCredentialName}
                                />
                            </View>
                        </View>

                        <View style={styles.formGroup}>
                            <Text style={styles.label}>Issuer Organization</Text>
                            <View style={styles.inputWrapper}>
                                <Ionicons name="business" size={20} color={appTheme.colors.textSubtle} style={styles.inputIcon} />
                                <TextInput 
                                    style={styles.input} 
                                    placeholder="e.g. Transport Authority"
                                    placeholderTextColor={appTheme.colors.textSubtle}
                                    value={issuer}
                                    onChangeText={setIssuer}
                                />
                            </View>
                        </View>

                        <View style={styles.formGroup}>
                            <Text style={styles.label}>Credential ID</Text>
                            <View style={styles.inputWrapper}>
                                <Ionicons name="key" size={20} color={appTheme.colors.textSubtle} style={styles.inputIcon} />
                                <TextInput 
                                    style={styles.input} 
                                    placeholder="e.g. VC-123456"
                                    placeholderTextColor={appTheme.colors.textSubtle}
                                    value={credentialId}
                                    onChangeText={setCredentialId}
                                />
                            </View>
                        </View>

                        <View style={styles.formGroup}>
                            <Text style={styles.label}>Issue Date</Text>
                            <View style={styles.inputWrapper}>
                                <Ionicons name="calendar" size={20} color={appTheme.colors.textSubtle} style={styles.inputIcon} />
                                <TextInput 
                                    style={styles.input} 
                                    placeholder="YYYY-MM-DD"
                                    placeholderTextColor={appTheme.colors.textSubtle}
                                    value={issueDate}
                                    onChangeText={setIssueDate}
                                />
                            </View>
                        </View>

                        <View style={styles.formGroup}>
                            <Text style={styles.label}>Expiry Date</Text>
                            <View style={styles.inputWrapper}>
                                <Ionicons name="calendar-outline" size={20} color={appTheme.colors.textSubtle} style={styles.inputIcon} />
                                <TextInput 
                                    style={styles.input} 
                                    placeholder="YYYY-MM-DD"
                                    placeholderTextColor={appTheme.colors.textSubtle}
                                    value={expiryDate}
                                    onChangeText={setExpiryDate}
                                />
                            </View>
                        </View>
                    </View>

                    {/* Actions */}
                    <View style={styles.actions}>
                        <Button title="Save Credential" icon="checkmark-circle" onPress={handleSave} />
                        <Button 
                            title="Cancel" 
                            variant="secondary" 
                            onPress={() => router.back()}
                        />
                    </View>
                </ScrollView>
            </SafeAreaView>
        </ScreenBackground>
    );
}

const styles = StyleSheet.create({
    safeArea: { 
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 24,
        paddingTop: Platform.OS === 'ios' ? 10 : 20,
        paddingBottom: 16,
        backgroundColor: appTheme.colors.surface,
        borderBottomWidth: 1,
        borderBottomColor: appTheme.colors.border,
    },
    backBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: appTheme.colors.background,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: appTheme.colors.text,
        letterSpacing: -0.3,
    },
    content: { 
        padding: 24,
        paddingBottom: 40,
    },
    infoCard: {
        flexDirection: 'row',
        backgroundColor: appTheme.colors.primarySoft,
        borderRadius: appTheme.radius.xl,
        padding: 16,
        marginBottom: 28,
        gap: 12,
        borderWidth: 1,
        borderColor: 'rgba(15, 23, 42, 0.08)',
    },
    infoIconWrap: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: appTheme.colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        ...appTheme.shadows.soft,
    },
    infoText: {
        flex: 1,
        fontSize: 13,
        color: appTheme.colors.text,
        lineHeight: 20,
        fontWeight: '500',
    },
    form: {
        gap: 20,
        marginBottom: 28,
    },
    formGroup: { 
        gap: 10,
    },
    label: { 
        fontSize: 14,
        fontWeight: '800',
        color: appTheme.colors.text,
        letterSpacing: -0.2,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: appTheme.colors.surface,
        borderWidth: 1.5,
        borderColor: appTheme.colors.border,
        borderRadius: appTheme.radius.md,
        paddingHorizontal: 16,
        ...appTheme.shadows.soft,
    },
    inputIcon: {
        marginRight: 12,
    },
    input: { 
        flex: 1,
        paddingVertical: 16,
        fontSize: 15,
        color: appTheme.colors.text,
        fontWeight: '600',
    },
    actions: {
        gap: 12,
    },
});
