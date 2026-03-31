import { Ionicons } from '@expo/vector-icons';
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Alert, Modal, ScrollView, Text, TouchableOpacity, View, TextInput, ActivityIndicator } from 'react-native';
import { Button, Badge, ProgressIndicator } from '../../../components/common';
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
        selectedType,
        selectedOption,
        schema,
        prefilledData,
        additionalClaims,
        currentStep,
        isLoading,
        error,
        loadTypes,
        setSelectedType,
        setSelectedOption,
        setAdditionalClaims,
        initiateRequest,
        submitRequest,
        reset,
        setCurrentStep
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
        initiateRequest(type.id);
    };

    const handleFieldChange = (key: string, val: string) => {
        setAdditionalClaims(prev => ({ ...prev, [key]: val }));
    };

    const handleFinalSubmit = async () => {
        const ok = await submitRequest();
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
                            <ProgressIndicator 
                                steps={['Select', 'Verify', 'Preview']} 
                                currentStep={currentStep} 
                                style={{ marginBottom: 0, paddingVertical: 0 }}
                            />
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
                            <>
                                {/* Step 1: Selection */}
                                {currentStep === 1 && (
                                    <View>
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
                                    </View>
                                )}

                                {/* Step 2: Information Verification & Input */}
                                {currentStep === 2 && schema && (
                                    <View>
                                        <Text style={styles.formSectionTitle}>Identity Verification</Text>
                                        <Text style={styles.formSectionDesc}>We've pre-filled verified information from your National ID module to ensure high accuracy.</Text>
                                        
                                        {/* Pre-filled Sections */}
                                        <View style={styles.prefillContainer}>
                                            <View style={styles.prefillHeader}>
                                                <Ionicons name="shield-checkmark" size={16} color={appTheme.colors.success} />
                                                <Text style={styles.prefillHeaderText}>VERIFIED IDENTITY DATA</Text>
                                            </View>
                                            {Object.entries(prefilledData).map(([key, val]) => (
                                                <View key={key} style={styles.prefillRow}>
                                                    <Text style={styles.prefillKey}>{key}</Text>
                                                    <Text style={styles.prefillValue}>{String(val)}</Text>
                                                </View>
                                            ))}
                                        </View>

                                        {/* Manual Input Sections */}
                                        <Text style={[styles.formSectionTitle, { marginTop: 24 }]}>Additional Information</Text>
                                        {schema.fields.filter(f => !f.is_prefilled).map(field => (
                                            <View key={field.name} style={styles.formGroup}>
                                                <Text style={styles.fieldLabel}>
                                                    {field.label} {field.required && <Text style={{ color: appTheme.colors.danger }}>*</Text>}
                                                </Text>
                                                <TextInput
                                                    style={styles.textInput}
                                                    placeholder={`Your ${field.label.toLowerCase()}`}
                                                    value={additionalClaims[field.name]}
                                                    onChangeText={(val) => handleFieldChange(field.name, val)}
                                                    placeholderTextColor={appTheme.colors.textSubtle}
                                                />
                                            </View>
                                        ))}

                                        <View style={styles.spacer} />
                                        <Button 
                                            title="Next: Review Request" 
                                            onPress={() => setCurrentStep(3)}
                                            variant="primary"
                                            fullWidth
                                        />
                                    </View>
                                )}

                                {/* Step 3: Global Preview & Disclaimer */}
                                {currentStep === 3 && (
                                    <View>
                                        <Text style={styles.formSectionTitle}>Request Summary</Text>
                                        <View style={styles.previewCard}>
                                            <View style={styles.previewHeader}>
                                                <Text style={styles.previewSubtitle}>Credential Type</Text>
                                                <Text style={styles.previewTitle}>{selectedType?.name}</Text>
                                            </View>
                                            <View style={styles.previewDivider} />
                                            <View style={styles.disclaimerBox}>
                                                <TouchableOpacity 
                                                    style={styles.checkboxRow} 
                                                    onPress={() => setDisclaimerAccepted(!disclaimerAccepted)}
                                                >
                                                    <View style={[styles.checkbox, disclaimerAccepted && styles.checkboxActive]}>
                                                        {disclaimerAccepted && <Ionicons name="checkmark" size={14} color="#FFF" />}
                                                    </View>
                                                    <Text style={styles.disclaimerText}>
                                                        I confirm that I am requesting this digital credential and I authorize the Issuer to verify the attached identity claims.
                                                    </Text>
                                                </TouchableOpacity>
                                            </View>
                                        </View>

                                        <View style={styles.spacer} />
                                        <Button 
                                            title="Submit to Issuer" 
                                            onPress={handleFinalSubmit}
                                            disabled={!disclaimerAccepted}
                                            variant="primary"
                                            fullWidth
                                            loading={isLoading}
                                        />
                                        <TouchableOpacity 
                                            style={{ marginTop: 16, alignItems: 'center' }} 
                                            onPress={() => setCurrentStep(2)}
                                        >
                                            <Text style={{ color: appTheme.colors.textSubtle, fontWeight: '600' }}>Back to Edit</Text>
                                        </TouchableOpacity>
                                    </View>
                                )}
                            </>
                        )}
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}
