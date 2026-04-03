import { Ionicons } from '@expo/vector-icons';
import React, { useState, useEffect } from 'react';
import { Modal, ScrollView, Text, TouchableOpacity, View, TextInput, ActivityIndicator } from 'react-native';
import { Button } from '../../../components/common';
import { appTheme, normalize } from '@/src/constants/design';
import { credentialService } from '../../../services/credentials';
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
        setSelectedOrganizationId,
        selectedType,
        selectedOption,
        schema,
        prefilledData,
        additionalClaims,
        currentStep,
        isLoading,
        error,
        loadTypes,
        loadOrganizations,
        setSelectedOrganizationTypeId,
        setSelectedType,
        setSelectedOption,
        setAdditionalClaims,
        submitImmediateRequest,
        reset
    } = useIssuance();

    const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);

    useEffect(() => {
        if (visible) {
            loadTypes();
            reset();
            setDisclaimerAccepted(false);
        }
    }, [visible]);

    const handleSelectType = (type: any) => {
        setSelectedType(type);
    };

    const handleSelectOption = (option: any) => {
        setSelectedOption(option);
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
                                {/* Step 1: Selection */}
                                        <Text style={styles.formSectionTitle}>Choose Sector</Text>
                                        <Text style={styles.formSectionDesc}>Pick the organization sector first.</Text>
                                        <View style={styles.listOptions}>
                                            {organizationTypes.map((orgType) => (
                                                <TouchableOpacity
                                                    key={orgType.id}
                                                    style={[
                                                        styles.listOption,
                                                        selectedOrganizationTypeId === orgType.id && styles.listOptionActive,
                                                    ]}
                                                    onPress={() => {
                                                        setSelectedOrganizationTypeId(orgType.id);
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
                                                    onPress={() => setSelectedOrganizationId(org.id)}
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

                                        <Text style={styles.formSectionTitle}>Choose Category</Text>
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
