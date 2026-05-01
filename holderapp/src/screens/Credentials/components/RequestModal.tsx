import { appTheme } from '@/holderapp/src/constants/design';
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
 * Request Flow - Create a new credential request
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

    const canSubmit =
        !!selectedOrganizationTypeId &&
        !!selectedOrganizationId &&
        !!selectedType &&
        (options.length === 0 || !!selectedOption) &&
        !isLoading;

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
                <View style={[styles.modalContent, { height: '85%' }]}>

                    {/* Header */}
                    <View style={styles.modalHeader}>
                        <View style={{ flex: 1, marginRight: 16 }}>
                            <Text style={styles.modalTitle}>Request Credential</Text>
                            <Text style={styles.stepIndicator}>Choose issuer and credential details</Text>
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
                                <Text style={{ marginTop: 12, color: appTheme.colors.textSubtle }}>Loading…</Text>
                            </View>
                        ) : (
                            <View>
                                {error ? (
                                    <View style={{ marginBottom: 16, padding: 12, borderRadius: 12, backgroundColor: appTheme.colors.dangerSoft }}>
                                        <Text style={{ color: appTheme.colors.danger, fontWeight: '600' }}>{error}</Text>
                                    </View>
                                ) : null}

                                <View style={styles.requestSection}>
                                        <View style={styles.requestSectionHeader}>
                                            <View style={styles.requestSectionIcon}>
                                                <Ionicons name="layers-outline" size={16} color={appTheme.colors.primary} />
                                            </View>
                                            <Text style={styles.formSectionTitle}>Organization Type</Text>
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
                                </View>

                                <View style={[styles.requestSection, { marginTop: 16 }]}>
                                        <View style={styles.requestSectionHeader}>
                                            <View style={styles.requestSectionIcon}>
                                                <Ionicons name="business-outline" size={16} color={appTheme.colors.primary} />
                                            </View>
                                            <Text style={styles.formSectionTitle}>Organization</Text>
                                        </View>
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
                                </View>

                                <View style={[styles.requestSection, { marginTop: 16 }]}>
                                        <View style={styles.requestSectionHeader}>
                                            <View style={styles.requestSectionIcon}>
                                                <Ionicons name="document-text-outline" size={16} color={appTheme.colors.primary} />
                                            </View>
                                            <Text style={styles.formSectionTitle}>Credential Type</Text>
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
                                                    <Text style={[styles.optionLabel, selectedType?.id === type.id && styles.optionLabelActive]}>{type.name}</Text>
                                                </TouchableOpacity>
                                            ))}
                                        </View>
                                </View>

                                        {options.length > 0 && (
                                            <View style={[styles.requestSection, { marginTop: 16 }]}>
                                                <View style={styles.requestSectionHeader}>
                                                    <View style={styles.requestSectionIcon}>
                                                        <Ionicons name="options-outline" size={16} color={appTheme.colors.primary} />
                                                    </View>
                                                    <Text style={styles.formSectionTitle}>Option</Text>
                                                </View>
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
                                            </View>
                                        )}

                                <View style={[styles.requestSection, { marginTop: 16 }]}>
                                        <View style={styles.requestSectionHeader}>
                                            <View style={styles.requestSectionIcon}>
                                                <Ionicons name="add-circle-outline" size={16} color={appTheme.colors.primary} />
                                            </View>
                                            <Text style={styles.formSectionTitle}>Additional Claims</Text>
                                        </View>
                                        <View style={{ gap: 12 }}>
                                            <TextInput
                                                value={claimKey}
                                                onChangeText={setClaimKey}
                                                placeholder="Claim key"
                                                placeholderTextColor={appTheme.colors.textSubtle}
                                                style={[
                                                    styles.textInput,
                                                    { borderColor: appTheme.colors.border }
                                                ]}
                                            />
                                            <TextInput
                                                value={claimValue}
                                                onChangeText={setClaimValue}
                                                placeholder="Claim value"
                                                placeholderTextColor={appTheme.colors.textSubtle}
                                                style={[
                                                    styles.textInput,
                                                    { borderColor: appTheme.colors.border }
                                                ]}
                                            />
                                            <TouchableOpacity
                                                onPress={handleAddClaim}
                                                style={[
                                                    styles.addClaimBtn,
                                                    { backgroundColor: appTheme.colors.primarySoft }
                                                ]}
                                            >
                                                <Text style={[styles.addClaimBtnText, { color: appTheme.colors.primary }]}>Add Field</Text>
                                            </TouchableOpacity>
                                        </View>
                                </View>

                                        {Object.keys(additionalClaims).length > 0 && (
                                            <View style={{ marginTop: 16, gap: 8 }}>
                                                <Text style={[styles.formSectionTitle, { fontSize: 14 }]}>Added Fields</Text>
                                                {Object.entries(additionalClaims).map(([key, value]) => (
                                                    <View
                                                        key={key}
                                                        style={[
                                                            styles.claimChip,
                                                            { backgroundColor: appTheme.colors.surfaceSubtle }
                                                        ]}
                                                    >
                                                        <Text style={[styles.claimChipKey, { color: appTheme.colors.text }]}>{key}</Text>
                                                        <Text style={[styles.claimChipValue, { color: appTheme.colors.textSubtle }]} numberOfLines={1}>{String(value)}</Text>
                                                    </View>
                                                ))}
                                            </View>
                                        )}

                                        <View style={styles.spacer} />
                                        <Button
                                            title="Send Request"
                                            onPress={handleImmediateSelection}
                                            variant="primary"
                                            fullWidth
                                            loading={isLoading}
                                            disabled={!canSubmit}
                                        />
                                    </View>
                        )}
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}
