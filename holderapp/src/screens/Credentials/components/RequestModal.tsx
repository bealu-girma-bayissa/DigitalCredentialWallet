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

type Step = 'org-type' | 'organization' | 'cred-type' | 'claims' | 'confirm';

const STEP_LABELS = ['Sector', 'Issuer', 'Type', 'Claims', 'Confirm'];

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

    const [currentStep, setCurrentStep] = useState<Step>('org-type');
    const [claimKey, setClaimKey] = useState('');
    const [claimValue, setClaimValue] = useState('');

    const canSubmit =
        !!selectedOrganizationTypeId &&
        !!selectedOrganizationId &&
        !!selectedType &&
        (options.length === 0 || !!selectedOption) &&
        !isLoading;

    useEffect(() => {
        if (visible) {
            reset();
            setCurrentStep('org-type');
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

    const handleRemoveClaim = (key: string) => {
        setAdditionalClaims((prev) => {
            const { [key]: _, ...rest } = prev;
            return rest;
        });
    };

    const handleSubmit = async () => {
        if (!selectedOrganizationTypeId || !selectedOrganizationId || !selectedType) return;
        const ok = await submitImmediateRequest();
        if (ok) {
            onSuccess();
            onClose();
        }
    };

    const goToStep = (step: Step) => {
        setCurrentStep(step);
    };

    const renderStepIndicator = () => {
        const stepOrder: Step[] = ['org-type', 'organization', 'cred-type', 'claims', 'confirm'];
        const currentIndex = stepOrder.indexOf(currentStep);
        return (
            <View>
                <View style={styles.stepProgress}>
                    {stepOrder.map((s, idx) => (
                        <React.Fragment key={s}>
                            <TouchableOpacity
                                onPress={() => idx <= currentIndex && goToStep(s)}
                                disabled={idx > currentIndex}
                                style={{ alignItems: 'center' }}
                            >
                                <View style={[
                                    styles.stepDot,
                                    idx < currentIndex && styles.stepDotCompleted,
                                    idx === currentIndex && styles.stepDotActive,
                                ]} />
                                <Text style={[
                                    styles.stepLabel,
                                    idx <= currentIndex && styles.stepLabelActive,
                                ]}>
                                    {STEP_LABELS[idx]}
                                </Text>
                            </TouchableOpacity>
                            {idx < stepOrder.length - 1 && (
                                <View style={[
                                    styles.stepLine,
                                    idx < currentIndex && styles.stepLineActive,
                                ]} />
                            )}
                        </React.Fragment>
                    ))}
                </View>
            </View>
        );
    };

    if (!visible) return null;

    return (
        <Modal visible={visible} animationType="slide" transparent>
            <View style={styles.modalOverlay}>
                <View style={[styles.modalContent, { maxHeight: '92%' }]}>

                    {/* Header */}
                    <View style={styles.modalHeader}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                            <View style={[styles.requestSectionIcon, { backgroundColor: appTheme.colors.primarySoft }]}>
                                <Ionicons name="add-circle-outline" size={20} color={appTheme.colors.primary} />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.modalTitle}>Request Credential</Text>
                                <Text style={styles.stepIndicator}>Step {['org-type', 'organization', 'cred-type', 'claims', 'confirm'].indexOf(currentStep) + 1} of 5</Text>
                            </View>
                        </View>
                        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                            <Ionicons name="close" size={22} color={appTheme.colors.text} />
                        </TouchableOpacity>
                    </View>

                    {renderStepIndicator()}

                    <ScrollView
                        style={styles.modalScroll}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 40 }}
                    >
                        {isLoading ? (
                            <View style={{ padding: 40, alignItems: 'center' }}>
                                <ActivityIndicator size="large" color={appTheme.colors.primary} />
                                <Text style={{ marginTop: 12, color: appTheme.colors.textSubtle }}>Loading…</Text>
                            </View>
                        ) : (
                            <View>
                                {error ? (
                                    <View style={{ marginBottom: 16, padding: 12, borderRadius: 12, backgroundColor: appTheme.colors.dangerSoft }}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                            <Ionicons name="alert-circle" size={18} color={appTheme.colors.danger} />
                                            <Text style={{ color: appTheme.colors.danger, fontWeight: '600', flex: 1 }}>{error}</Text>
                                        </View>
                                    </View>
                                ) : null}

                                {/* Step 1: Organization Type */}
                                {currentStep === 'org-type' && (
                                    <View style={styles.requestSection}>
                                        <View style={styles.requestSectionHeader}>
                                            <View style={styles.requestSectionIcon}>
                                                <Ionicons name="layers-outline" size={16} color={appTheme.colors.primary} />
                                            </View>
                                            <View>
                                                <Text style={styles.formSectionTitle}>Choose Sector</Text>
                                                <Text style={{ fontSize: 12, color: appTheme.colors.textSubtle }}>Select the type of organization you want to request from</Text>
                                            </View>
                                        </View>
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
                                                        goToStep('organization');
                                                    }}
                                                >
                                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                                                        <View style={{
                                                            width: 36, height: 36, borderRadius: 10,
                                                            backgroundColor: selectedOrganizationTypeId === orgType.id ? appTheme.colors.primary : appTheme.colors.surfaceStrong,
                                                            justifyContent: 'center', alignItems: 'center',
                                                        }}>
                                                            <Ionicons name="business" size={18} color={selectedOrganizationTypeId === orgType.id ? '#FFF' : appTheme.colors.textSubtle} />
                                                        </View>
                                                        <Text style={[styles.listOptionLabel, selectedOrganizationTypeId === orgType.id && styles.listOptionLabelActive]}>
                                                            {orgType.name}
                                                        </Text>
                                                    </View>
                                                    <Ionicons name="chevron-forward" size={18} color={selectedOrganizationTypeId === orgType.id ? appTheme.colors.primary : appTheme.colors.textSubtle} />
                                                </TouchableOpacity>
                                            ))}
                                        </View>
                                    </View>
                                )}

                                {/* Step 2: Organization */}
                                {currentStep === 'organization' && (
                                    <View style={styles.requestSection}>
                                        <View style={styles.requestSectionHeader}>
                                            <View style={styles.requestSectionIcon}>
                                                <Ionicons name="business-outline" size={16} color={appTheme.colors.primary} />
                                            </View>
                                            <View>
                                                <Text style={styles.formSectionTitle}>Choose Issuer</Text>
                                                <Text style={{ fontSize: 12, color: appTheme.colors.textSubtle }}>Select the organization issuing the credential</Text>
                                            </View>
                                        </View>
                                        <View style={styles.listOptions}>
                                            {organizations.map((org) => (
                                                <TouchableOpacity
                                                    key={org.id}
                                                    style={[
                                                        styles.listOption,
                                                        selectedOrganizationId === org.id && styles.listOptionActive,
                                                    ]}
                                                    onPress={() => {
                                                        loadCredentialTypes(org.id);
                                                        goToStep('cred-type');
                                                    }}
                                                >
                                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                                                        <View style={{
                                                            width: 36, height: 36, borderRadius: 10,
                                                            backgroundColor: selectedOrganizationId === org.id ? appTheme.colors.primary : appTheme.colors.surfaceStrong,
                                                            justifyContent: 'center', alignItems: 'center',
                                                        }}>
                                                            <Ionicons name="business" size={18} color={selectedOrganizationId === org.id ? '#FFF' : appTheme.colors.textSubtle} />
                                                        </View>
                                                        <View style={{ flex: 1 }}>
                                                            <Text style={[styles.listOptionLabel, selectedOrganizationId === org.id && styles.listOptionLabelActive]}>
                                                                {org.name}
                                                            </Text>
                                                            {org.organization_did && (
                                                                <Text style={{ fontSize: 10, color: appTheme.colors.textSubtle, marginTop: 2 }} numberOfLines={1}>
                                                                    DID: {org.organization_did}
                                                                </Text>
                                                            )}
                                                        </View>
                                                    </View>
                                                    {selectedOrganizationId === org.id ? (
                                                        <Ionicons name="checkmark-circle" size={20} color={appTheme.colors.primary} />
                                                    ) : (
                                                        <Ionicons name="chevron-forward" size={18} color={appTheme.colors.textSubtle} />
                                                    )}
                                                </TouchableOpacity>
                                            ))}
                                        </View>
                                    </View>
                                )}

                                {/* Step 3: Credential Type */}
                                {currentStep === 'cred-type' && (
                                    <View style={styles.requestSection}>
                                        <View style={styles.requestSectionHeader}>
                                            <View style={styles.requestSectionIcon}>
                                                <Ionicons name="document-text-outline" size={16} color={appTheme.colors.primary} />
                                            </View>
                                            <View>
                                                <Text style={styles.formSectionTitle}>Choose Credential</Text>
                                                <Text style={{ fontSize: 12, color: appTheme.colors.textSubtle }}>Select the type of credential you need</Text>
                                            </View>
                                        </View>
                                        <View style={styles.optionsGrid}>
                                            {types.map(type => (
                                                <TouchableOpacity
                                                    key={type.id}
                                                    style={[styles.optionCard, selectedType?.id === type.id && styles.optionCardActive]}
                                                    onPress={() => handleSelectType(type)}
                                                >
                                                    <View style={[styles.optionIcon, { backgroundColor: selectedType?.id === type.id ? appTheme.colors.primary : appTheme.colors.surfaceSubtle }]}>
                                                        <Ionicons name={(type.icon as any) || 'document-text'} size={24} color={selectedType?.id === type.id ? appTheme.colors.surface : appTheme.colors.primary} />
                                                    </View>
                                                    <View style={{ alignItems: 'center' }}>
                                                        <Text style={[styles.optionLabel, selectedType?.id === type.id && styles.optionLabelActive]}>{type.name}</Text>
                                                        {type.description && (
                                                            <Text style={{ fontSize: 10, color: appTheme.colors.textSubtle, textAlign: 'center', marginTop: 4 }} numberOfLines={2}>
                                                                {type.description}
                                                            </Text>
                                                        )}
                                                    </View>
                                                </TouchableOpacity>
                                            ))}
                                        </View>

                                        {options.length > 0 && (
                                            <View style={{ marginTop: 20 }}>
                                                <View style={styles.requestSectionHeader}>
                                                    <View style={[styles.requestSectionIcon, { backgroundColor: appTheme.colors.primarySoft }]}>
                                                        <Ionicons name="options-outline" size={16} color={appTheme.colors.primary} />
                                                    </View>
                                                    <Text style={styles.formSectionTitle}>Option</Text>
                                                </View>
                                                <View style={styles.listOptions}>
                                                    {options.map((option) => (
                                                        <TouchableOpacity
                                                            key={option.id}
                                                            style={[styles.listOption, selectedOption?.id === option.id && styles.listOptionActive]}
                                                            onPress={() => handleSelectOption(option)}
                                                        >
                                                            <Text style={[styles.listOptionLabel, selectedOption?.id === option.id && styles.listOptionLabelActive]}>{option.name}</Text>
                                                            {selectedOption?.id === option.id && (
                                                                <Ionicons name="checkmark-circle" size={20} color={appTheme.colors.primary} />
                                                            )}
                                                        </TouchableOpacity>
                                                    ))}
                                                </View>
                                            </View>
                                        )}

                                        {selectedType && (
                                            <Button
                                                title="Continue"
                                                onPress={() => goToStep('claims')}
                                                variant="primary"
                                                fullWidth
                                                style={{ marginTop: 20 }}
                                            />
                                        )}
                                    </View>
                                )}

                                {/* Step 4: Additional Claims */}
                                {currentStep === 'claims' && (
                                    <View style={styles.requestSection}>
                                        <View style={styles.requestSectionHeader}>
                                            <View style={styles.requestSectionIcon}>
                                                <Ionicons name="add-circle-outline" size={16} color={appTheme.colors.primary} />
                                            </View>
                                            <View>
                                                <Text style={styles.formSectionTitle}>Additional Claims</Text>
                                                <Text style={{ fontSize: 12, color: appTheme.colors.textSubtle }}>Add any extra information for this request (optional)</Text>
                                            </View>
                                        </View>

                                        <View style={{ gap: 12 }}>
                                            <View style={{ flexDirection: 'row', gap: 8 }}>
                                                <TextInput
                                                    value={claimKey}
                                                    onChangeText={setClaimKey}
                                                    placeholder="Field name"
                                                    placeholderTextColor={appTheme.colors.textSubtle}
                                                    style={[styles.textInput, { flex: 1, borderColor: appTheme.colors.border }]}
                                                />
                                                <TextInput
                                                    value={claimValue}
                                                    onChangeText={setClaimValue}
                                                    placeholder="Value"
                                                    placeholderTextColor={appTheme.colors.textSubtle}
                                                    style={[styles.textInput, { flex: 1, borderColor: appTheme.colors.border }]}
                                                />
                                            </View>
                                            <TouchableOpacity
                                                onPress={handleAddClaim}
                                                style={[styles.addClaimBtn, { backgroundColor: appTheme.colors.primarySoft, flexDirection: 'row', gap: 8 }]}
                                            >
                                                <Ionicons name="add" size={18} color={appTheme.colors.primary} />
                                                <Text style={[styles.addClaimBtnText, { color: appTheme.colors.primary }]}>Add Field</Text>
                                            </TouchableOpacity>
                                        </View>

                                        {Object.keys(additionalClaims).length > 0 && (
                                            <View style={{ marginTop: 16, gap: 8 }}>
                                                <Text style={[styles.formSectionTitle, { fontSize: 14 }]}>Added Fields</Text>
                                                {Object.entries(additionalClaims).map(([key, value]) => (
                                                    <View key={key} style={[styles.claimChip, { backgroundColor: appTheme.colors.surfaceSubtle, flexDirection: 'row', alignItems: 'center' }]}>
                                                        <View style={{ flex: 1 }}>
                                                            <Text style={[styles.claimChipKey, { color: appTheme.colors.text }]}>{key}</Text>
                                                            <Text style={[styles.claimChipValue, { color: appTheme.colors.textSubtle }]} numberOfLines={1}>{String(value)}</Text>
                                                        </View>
                                                        <TouchableOpacity onPress={() => handleRemoveClaim(key)} style={{ padding: 4 }}>
                                                            <Ionicons name="close-circle" size={20} color={appTheme.colors.danger} />
                                                        </TouchableOpacity>
                                                    </View>
                                                ))}
                                            </View>
                                        )}

                                        <View style={{ marginTop: 24, gap: 12 }}>
                                            <Button
                                                title="Skip & Continue"
                                                onPress={() => goToStep('confirm')}
                                                variant="outline"
                                                fullWidth
                                            />
                                            <Button
                                                title="Continue"
                                                onPress={() => goToStep('confirm')}
                                                variant="primary"
                                                fullWidth
                                            />
                                        </View>
                                    </View>
                                )}

                                {/* Step 5: Confirm */}
                                {currentStep === 'confirm' && (
                                    <View style={styles.requestSection}>
                                        <View style={{ alignItems: 'center', marginBottom: 20 }}>
                                            <View style={{
                                                width: 64, height: 64, borderRadius: 20,
                                                backgroundColor: appTheme.colors.primary,
                                                justifyContent: 'center', alignItems: 'center',
                                                marginBottom: 16,
                                            }}>
                                                <Ionicons name="shield-checkmark" size={32} color="#FFF" />
                                            </View>
                                            <Text style={styles.formSectionTitle}>Review & Confirm</Text>
                                            <Text style={{ fontSize: 13, color: appTheme.colors.textSubtle, textAlign: 'center', marginTop: 4 }}>
                                                Please verify the details below before submitting.
                                            </Text>
                                        </View>

                                        {/* Summary Cards */}
                                        <View style={[styles.claimChip, { backgroundColor: appTheme.colors.surfaceSubtle, marginBottom: 8 }]}>
                                            <Text style={{ fontSize: 12, color: appTheme.colors.textSubtle, fontWeight: '700' }}>SECTOR</Text>
                                            <Text style={{ fontSize: 14, color: appTheme.colors.text, fontWeight: '600' }}>
                                                {organizationTypes.find(t => t.id === selectedOrganizationTypeId)?.name || 'N/A'}
                                            </Text>
                                        </View>
                                        <View style={[styles.claimChip, { backgroundColor: appTheme.colors.surfaceSubtle, marginBottom: 8 }]}>
                                            <Text style={{ fontSize: 12, color: appTheme.colors.textSubtle, fontWeight: '700' }}>ISSUER</Text>
                                            <Text style={{ fontSize: 14, color: appTheme.colors.text, fontWeight: '600' }}>
                                                {organizations.find(o => o.id === selectedOrganizationId)?.name || 'N/A'}
                                            </Text>
                                        </View>
                                        <View style={[styles.claimChip, { backgroundColor: appTheme.colors.surfaceSubtle, marginBottom: 8 }]}>
                                            <Text style={{ fontSize: 12, color: appTheme.colors.textSubtle, fontWeight: '700' }}>TYPE</Text>
                                            <Text style={{ fontSize: 14, color: appTheme.colors.text, fontWeight: '600' }}>
                                                {selectedType?.name || 'N/A'}
                                            </Text>
                                        </View>
                                        {selectedOption && (
                                            <View style={[styles.claimChip, { backgroundColor: appTheme.colors.surfaceSubtle, marginBottom: 8 }]}>
                                                <Text style={{ fontSize: 12, color: appTheme.colors.textSubtle, fontWeight: '700' }}>OPTION</Text>
                                                <Text style={{ fontSize: 14, color: appTheme.colors.text, fontWeight: '600' }}>{selectedOption.name}</Text>
                                            </View>
                                        )}
                                        {Object.keys(additionalClaims).length > 0 && (
                                            <View style={[styles.claimChip, { backgroundColor: appTheme.colors.surfaceSubtle, marginBottom: 8 }]}>
                                                <Text style={{ fontSize: 12, color: appTheme.colors.textSubtle, fontWeight: '700' }}>CLAIMS</Text>
                                                <Text style={{ fontSize: 14, color: appTheme.colors.text, fontWeight: '600' }}>
                                                    {Object.keys(additionalClaims).length} field{Object.keys(additionalClaims).length === 1 ? '' : 's'}
                                                </Text>
                                            </View>
                                        )}

                                        <View style={{ flexDirection: 'row', gap: 12, marginTop: 24 }}>
                                            <View style={{ flex: 1 }}>
                                                <Button
                                                    title="Back"
                                                    onPress={() => goToStep('claims')}
                                                    variant="outline"
                                                    fullWidth
                                                />
                                            </View>
                                            <View style={{ flex: 2 }}>
                                                <Button
                                                    title="Send Request"
                                                    onPress={handleSubmit}
                                                    variant="primary"
                                                    fullWidth
                                                    loading={isLoading}
                                                    disabled={!canSubmit}
                                                />
                                            </View>
                                        </View>
                                    </View>
                                )}
                            </View>
                        )}
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}