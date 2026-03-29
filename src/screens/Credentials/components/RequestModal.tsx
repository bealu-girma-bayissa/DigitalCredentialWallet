import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Button } from '../../../components/common';
import { appTheme } from '@/src/constants/design';
import { credentialService } from '../../../services/credentials';
import { styles } from '../styles';
import { CredentialTypeOption, OrganizationOption, OrganizationTypeOption, SchemaField } from '../types';
import { TextInput } from 'react-native';

interface RequestModalProps {
    visible: boolean;
    onClose: () => void;
    organizationTypes: OrganizationTypeOption[];
    loadOrganizations: (id: string) => Promise<void>;
    organizations: OrganizationOption[];
    loadCredentialTypes: (id: string) => Promise<void>;
    credentialTypes: CredentialTypeOption[];
    onSuccess: () => void;
}

export function RequestModal({
    visible, onClose, organizationTypes, loadOrganizations,
    organizations, loadCredentialTypes, credentialTypes, onSuccess
}: RequestModalProps) {
    const [selectedOrganizationType, setSelectedOrganizationType] = useState('');
    const [selectedOrganization, setSelectedOrganization] = useState('');
    const [selectedCredentialType, setSelectedCredentialType] = useState('');
    const [schemaFields, setSchemaFields] = useState<SchemaField[]>([]);
    const [formData, setFormData] = useState<Record<string, string>>({});
    const [isLoadingSchema, setIsLoadingSchema] = useState(false);
    const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);

    useEffect(() => {
        if (selectedOrganizationType) {
            loadOrganizations(selectedOrganizationType);
            loadCredentialTypes(selectedOrganizationType);
        }
    }, [selectedOrganizationType]);

    useEffect(() => {
        if (selectedCredentialType) {
            fetchSchema(selectedCredentialType);
        } else {
            setSchemaFields([]);
            setFormData({});
        }
    }, [selectedCredentialType]);

    const fetchSchema = async (typeId: string) => {
        setIsLoadingSchema(true);
        try {
            const response = await credentialService.getSchemaFields(typeId);
            const fields = (response?.fields || []) as SchemaField[];
            setSchemaFields(fields.sort((a, b) => a.display_order - b.display_order));
            
            // Initialize form data
            const initial: Record<string, string> = {};
            fields.forEach(f => initial[f.field_name] = '');
            setFormData(initial);
        } catch (error) {
            console.error('Failed to load schema:', error);
        } finally {
            setIsLoadingSchema(false);
        }
    };

    const handleInputChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const filteredCredentialTypes = useMemo(() => {
        if (credentialTypes.length === 0) return [];
        if (!selectedOrganizationType) return credentialTypes;
        return credentialTypes.filter(type => !type.allowed_organization_type || type.allowed_organization_type === selectedOrganizationType);
    }, [credentialTypes, selectedOrganizationType]);

    const handleSubmitRequest = async () => {
        if (!selectedOrganization || !selectedCredentialType) {
            Alert.alert('Missing Info', 'Please select organization and credential type');
            return;
        }

        // Validate required fields
        const missing = schemaFields.filter(f => f.is_required && !formData[f.field_name]);
        if (missing.length > 0) {
            Alert.alert('Missing Data', `The following fields are required: ${missing.map(f => f.label).join(', ')}`);
            return;
        }

        setIsSubmittingRequest(true);
        try {
            await credentialRequestService.createRequest(selectedOrganization, selectedCredentialType, formData);
            Alert.alert('Success', 'Credential request submitted successfully!');
            onSuccess();
            onClose();
        } catch (error) {
            Alert.alert('Error', error instanceof Error ? error.message : 'Failed to submit request');
        } finally {
            setIsSubmittingRequest(false);
        }
    };

    return (
        <Modal visible={visible} animationType="slide" transparent>
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>New Request</Text>
                        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                            <Ionicons name="close" size={24} color={appTheme.colors.text} />
                        </TouchableOpacity>
                    </View>
                    <ScrollView style={styles.modalScroll}>
                        <View style={styles.requestForm}>
                            <Text style={styles.formLabel}>1. Category</Text>
                            <View style={styles.optionsGrid}>
                                {organizationTypes.map(type => (
                                    <TouchableOpacity
                                        key={type.id}
                                        style={[styles.optionCard, selectedOrganizationType === type.id && styles.optionCardActive]}
                                        onPress={() => setSelectedOrganizationType(type.id)}
                                    >
                                        <Ionicons name="business" size={24} color={selectedOrganizationType === type.id ? '#fff' : appTheme.colors.primary} />
                                        <Text style={[styles.optionLabel, selectedOrganizationType === type.id && styles.optionLabelActive]}>{type.name}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                            {selectedOrganizationType && (
                                <>
                                    <Text style={styles.formLabel}>2. Organization</Text>
                                    <View style={styles.listOptions}>
                                        {organizations.map(org => (
                                            <TouchableOpacity
                                                key={org.id}
                                                style={[styles.listOption, selectedOrganization === org.id && styles.listOptionActive]}
                                                onPress={() => setSelectedOrganization(org.id)}
                                            >
                                                <Text style={[styles.listOptionLabel, selectedOrganization === org.id && styles.listOptionLabelActive]}>{org.name}</Text>
                                                {selectedOrganization === org.id && <Ionicons name="checkmark-circle" size={20} color={appTheme.colors.primary} />}
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                </>
                            )}
                            {selectedOrganization && (
                                <>
                                    <Text style={styles.formLabel}>3. Credential Type</Text>
                                    <View style={styles.listOptions}>
                                        {filteredCredentialTypes.map(type => (
                                            <TouchableOpacity
                                                key={type.id}
                                                style={[styles.listOption, selectedCredentialType === type.id && styles.listOptionActive]}
                                                onPress={() => setSelectedCredentialType(type.id)}
                                            >
                                                <Text style={[styles.listOptionLabel, selectedCredentialType === type.id && styles.listOptionLabelActive]}>{type.name}</Text>
                                                {selectedCredentialType === type.id && <Ionicons name="checkmark-circle" size={20} color={appTheme.colors.primary} />}
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                </>
                            )}
                            {selectedCredentialType && (
                                <>
                                    <Text style={styles.formLabel}>4. Required Information</Text>
                                    {isLoadingSchema ? (
                                        <SkeletonLoader width="100%" height={100} borderRadius={12} />
                                    ) : (
                                        <View style={styles.dynamicForm}>
                                            {schemaFields.map(field => (
                                                <View key={field.field_name} style={styles.formGroup}>
                                                    <Text style={styles.fieldLabel}>
                                                        {field.label} {field.is_required && <Text style={{ color: appTheme.colors.error }}>*</Text>}
                                                    </Text>
                                                    <TextInput
                                                        style={styles.textInput}
                                                        placeholder={`Enter ${field.label.toLowerCase()}`}
                                                        value={formData[field.field_name]}
                                                        onChangeText={(val) => handleInputChange(field.field_name, val)}
                                                        placeholderTextColor={appTheme.colors.textSubtle}
                                                        keyboardType={field.type === 'number' ? 'numeric' : 'default'}
                                                    />
                                                </View>
                                            ))}
                                            {schemaFields.length === 0 && (
                                                <Text style={styles.emptySchema}>No additional information required for this type.</Text>
                                            )}
                                        </View>
                                    )}
                                </>
                            )}
                            <Button
                                title="Submit Request"
                                onPress={handleSubmitRequest}
                                disabled={!selectedCredentialType || isSubmittingRequest || isLoadingSchema}
                                loading={isSubmittingRequest}
                                variant="primary"
                                fullWidth
                                style={{ marginTop: 24 }}
                            />
                        </View>
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}
