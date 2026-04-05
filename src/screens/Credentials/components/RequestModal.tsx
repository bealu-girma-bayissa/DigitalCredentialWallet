import { appTheme } from '@/src/constants/design';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Button } from '../../../components/common';
import { useIssuance } from '../hooks/useIssuance';
import { styles } from '../styles';

interface RequestModalProps {
    visible: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

/**
 * Advanced Request Flow (Step-by-Step).
 * 
 * Features:
 * 1. Category Selection -> Identity Pre-fill -> Request Preview
 * 2. Visual indicators for auto-filled vs. manual fields.
 * 3. Premium feedback and validation.
 */
export function RequestModal({ visible, onClose, onSuccess }: RequestModalProps) {
    const {
        types,
        options,
        organizationTypes,
        organizations,
        selectedOrganizationTypeId,
        selectedOrganizationId,
        selectedType,
        selectedOption,
        additionalClaims,
        isLoading,
        error,
        loadTypes,
        loadOrganizations,
        loadCredentialTypes,
        setSelectedType,
        setSelectedOption,
        setAdditionalClaims,
        submitImmediateRequest,
        reset
    } = useIssuance();

    const [claimKey, setClaimKey] = useState('');
    const [claimValue, setClaimValue] = useState('');

    useEffect(() => {
        if (visible) {
            reset();
            setClaimKey('');
            setClaimValue('');
            loadTypes();
        }
    }, [visible, loadTypes, reset]);

    const handleSelectType = (type: any) => {
        setSelectedType(type);
    };

    const handleSelectOption = (option: any) => {
        setSelectedOption(option);
    };

    const handleAddClaim = () => {
        const trimmedKey = claimKey.trim();
        const trimmedValue = claimValue.trim();

        if (!trimmedKey) return;

        setAdditionalClaims((previous) => ({
            ...previous,
            [trimmedKey]: trimmedValue,
        }));

        setClaimKey('');
        setClaimValue('');
    };

    const handleImmediateSelection = async () => {
        if (!selectedOrganizationTypeId || !selectedOrganizationId || !selectedType) {
            return;
        }
        const ok = await submitImmediateRequest();
        if (ok) {
            onSuccess();
            onClose();
        }
    };


    if (!visible) return null;

    return (
        <Modal visible={visible} animationType="slide" transparent>
            <View style={styles.modalOverlay}>
                <View style={[styles.modalContent, { height: '85%', borderTopLeftRadius: appTheme.radius.xl, borderTopRightRadius: appTheme.radius.xl }]}>
                    
                    {/* Header with Step Indicator */}
                    <View style={styles.modalHeader}>
                        <View style={{ flex: 1, marginRight: 16 }}>
                            <Text style={{ fontSize: 18, fontWeight: 'bold' }}>Quick Request</Text>
                        </View>
                        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                            <Ionicons name="close-circle" size={28} color={appTheme.colors.textSubtle} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView 
                        style={styles.modalScroll} 
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 40 }}
                    >
                        {isLoading ? (
                            <View style={{ padding: 40, alignItems: 'center' }}>
                                <ActivityIndicator size="large" color={appTheme.colors.primary} />
                                <Text style={{ marginTop: 12, color: appTheme.colors.textSubtle }}>Initializing Flow...</Text>
                            </View>
                        ) : (
                            <View>
                                {error ? (
                                    <View style={{ marginBottom: 16, padding: 12, borderRadius: 12, backgroundColor: 'rgba(220, 38, 38, 0.08)' }}>
                                        <Text style={{ color: '#B91C1C', fontWeight: '600' }}>{error}</Text>
                                    </View>
                                ) : null}

                                {/* Step 1: Selection */}
                                        <Text style={styles.formSectionTitle}>Choose Organization Type</Text>
                                        <Text style={styles.formSectionDesc}>Pick the organization type first.</Text>
                                        <View style={styles.listOptions}>
                                            {organizationTypes.map((orgType) => (
                                                <TouchableOpacity
                                                    key={orgType.id}
                                                    style={[
                                                        styles.listOption,
                                                        selectedOrganizationTypeId === orgType.id && styles.listOptionActive,
                                                    ]}
                                                    onPress={() => {
                                                        loadOrganizations(orgType.id);
                                                    }}
                                                >
                                                    <Text
                                                        style={[
                                                            styles.listOptionLabel,
                                                            selectedOrganizationTypeId === orgType.id && styles.listOptionLabelActive,
                                                        ]}
                                                    >
                                                        {orgType.name}
                                                    </Text>
                                                    {selectedOrganizationTypeId === orgType.id && (
                                                        <Ionicons name="checkmark-circle" size={18} color={appTheme.colors.primary} />
                                                    )}
                                                </TouchableOpacity>
                                            ))}
                                        </View>

                                        <Text style={[styles.formSectionTitle, { marginTop: 20 }]}>Choose Organization</Text>
                                        <Text style={styles.formSectionDesc}>Select the issuer organization.</Text>
                                        <View style={styles.listOptions}>
                                            {organizations.map((org) => (
                                                <TouchableOpacity
                                                    key={org.id}
                                                    style={[
                                                        styles.listOption,
                                                        selectedOrganizationId === org.id && styles.listOptionActive,
                                                    ]}
                                                    onPress={() => loadCredentialTypes(org.id)}
                                                >
                                                    <Text
                                                        style={[
                                                            styles.listOptionLabel,
                                                            selectedOrganizationId === org.id && styles.listOptionLabelActive,
                                                        ]}
                                                    >
                                                        {org.name}
                                                    </Text>
                                                    {selectedOrganizationId === org.id && (
                                                        <Ionicons name="checkmark-circle" size={18} color={appTheme.colors.primary} />
                                                    )}
                                                </TouchableOpacity>
                                            ))}
                                        </View>

                                        <Text style={styles.formSectionTitle}>Choose Credential Type</Text>
                                        <Text style={styles.formSectionDesc}>Select the type of digital credential you wish to apply for.</Text>
                                        <View style={styles.optionsGrid}>
                                            {types.map(type => (
                                                <TouchableOpacity
                                                    key={type.id}
                                                    style={[styles.optionCard, selectedType?.id === type.id && styles.optionCardActive]}
                                                    onPress={() => handleSelectType(type)}
                                                >
                                                    <View style={[styles.optionIcon, { backgroundColor: selectedType?.id === type.id ? 'rgba(255,255,255,0.2)' : 'rgba(15,23,42,0.04)' }]}>
                                                        <Ionicons name={(type.icon as any) || 'document-text'} size={24} color={selectedType?.id === type.id ? '#FFF' : appTheme.colors.primary} />
                                                    </View>
                                                    <Text style={[styles.optionLabel, selectedType?.id === type.id && styles.optionLabelActive]}>{type.name}</Text>
                                                </TouchableOpacity>
                                            ))}
                                        </View>

                                        <Text style={[styles.formSectionTitle, { marginTop: 20 }]}>Additional Claims</Text>
                                        <Text style={styles.formSectionDesc}>Add any extra fields required by the issuer, such as account_number_last4.</Text>
                                        <View style={{ gap: 10 }}>
                                            <TextInput
                                                value={claimKey}
                                                onChangeText={setClaimKey}
                                                placeholder="Claim key"
                                                placeholderTextColor={appTheme.colors.textSubtle}
                                                style={{
                                                    borderWidth: 1,
                                                    borderColor: 'rgba(15, 23, 42, 0.12)',
                                                    borderRadius: 14,
                                                    paddingHorizontal: 14,
                                                    paddingVertical: 12,
                                                    backgroundColor: '#FFF',
                                                    color: appTheme.colors.text,
                                                }}
                                            />
                                            <TextInput
                                                value={claimValue}
                                                onChangeText={setClaimValue}
                                                placeholder="Claim value"
                                                placeholderTextColor={appTheme.colors.textSubtle}
                                                style={{
                                                    borderWidth: 1,
                                                    borderColor: 'rgba(15, 23, 42, 0.12)',
                                                    borderRadius: 14,
                                                    paddingHorizontal: 14,
                                                    paddingVertical: 12,
                                                    backgroundColor: '#FFF',
                                                    color: appTheme.colors.text,
                                                }}
                                            />
                                            <TouchableOpacity
                                                onPress={handleAddClaim}
                                                style={{
                                                    alignSelf: 'flex-start',
                                                    paddingHorizontal: 14,
                                                    paddingVertical: 10,
                                                    borderRadius: 12,
                                                    backgroundColor: 'rgba(12, 74, 110, 0.08)',
                                                }}
                                            >
                                                <Text style={{ color: appTheme.colors.primary, fontWeight: '700' }}>Add Claim</Text>
                                            </TouchableOpacity>
                                        </View>

                                        {Object.keys(additionalClaims).length > 0 && (
                                            <View style={{ marginTop: 16, gap: 8 }}>
                                                {Object.entries(additionalClaims).map(([key, value]) => (
                                                    <View
                                                        key={key}
                                                        style={{
                                                            paddingHorizontal: 12,
                                                            paddingVertical: 10,
                                                            borderRadius: 12,
                                                            backgroundColor: 'rgba(15, 23, 42, 0.04)',
                                                            flexDirection: 'row',
                                                            justifyContent: 'space-between',
                                                            alignItems: 'center',
                                                        }}
                                                    >
                                                        <Text style={{ fontWeight: '700', color: appTheme.colors.text }}>{key}</Text>
                                                        <Text style={{ color: appTheme.colors.textSubtle }} numberOfLines={1}>{String(value)}</Text>
                                                    </View>
                                                ))}
                                            </View>
                                        )}

                                        {options.length > 0 && (
                                            <>
                                                <Text style={[styles.formSectionTitle, { marginTop: 20 }]}>Choose Option</Text>
                                                <Text style={styles.formSectionDesc}>Select a credential option for this type.</Text>
                                                <View style={styles.listOptions}>
                                                    {options.map((option) => (
                                                        <TouchableOpacity
                                                            key={option.id}
                                                            style={[
                                                                styles.listOption,
                                                                selectedOption?.id === option.id && styles.listOptionActive,
                                                            ]}
                                                            onPress={() => handleSelectOption(option)}
                                                        >
                                                            <Text
                                                                style={[
                                                                    styles.listOptionLabel,
                                                                    selectedOption?.id === option.id && styles.listOptionLabelActive,
                                                                ]}
                                                            >
                                                                {option.name}
                                                            </Text>
                                                            {selectedOption?.id === option.id && (
                                                                <Ionicons name="checkmark-circle" size={18} color={appTheme.colors.primary} />
                                                            )}
                                                        </TouchableOpacity>
                                                    ))}
                                                </View>
                                            </>
                                        )}

                                        <View style={styles.spacer} />
                                        <Button
                                            title="Submit Request"
                                            onPress={handleImmediateSelection}
                                            variant="primary"
                                            fullWidth
                                            loading={isLoading}
                                            disabled={!selectedOrganizationTypeId || !selectedOrganizationId || !selectedType || (options.length > 0 && !selectedOption) || isLoading}
                                        />
                                    </View>
                        )}
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}
