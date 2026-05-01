import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Button } from '../../../components/common';
import { useAppTheme } from '../../../hooks/useAppTheme';

interface VerifyPinModalProps {
    visible: boolean;
    onClose: () => void;
    onSubmit: (pin: string) => Promise<void>;
    isLoading: boolean;
}

export function VerifyPinModal({ visible, onClose, onSubmit, isLoading }: VerifyPinModalProps) {
    const theme = useAppTheme();
    const [pin, setPin] = useState('');

    const handleSubmit = async () => {
        if (!pin.trim()) return;
        await onSubmit(pin.trim());
        if (!isLoading) {
            setPin('');
        }
    };

    const handleClose = () => {
        setPin('');
        onClose();
    };

    return (
        <Modal visible={visible} animationType="slide" transparent>
            <KeyboardAvoidingView 
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={localStyles.overlay}
            >
                <View style={[localStyles.content, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, theme.shadows.premium]}>
                    <View style={localStyles.header}>
                        <View style={[localStyles.iconBox, { backgroundColor: theme.colors.primarySoft }]}>
                            <Ionicons name="shield-checkmark" size={24} color={theme.colors.primary} />
                        </View>
                        <View style={localStyles.titleTextWrap}>
                            <Text style={[localStyles.title, { color: theme.colors.text }]}>Verify PIN</Text>
                            <Text style={[localStyles.subtitle, { color: theme.colors.textSubtle }]}>Enter your wallet PIN to proceed</Text>
                        </View>
                        <TouchableOpacity onPress={handleClose} style={localStyles.closeBtn}>
                            <Ionicons name="close" size={24} color={theme.colors.textSubtle} />
                        </TouchableOpacity>
                    </View>

                    <View style={localStyles.body}>
                        <View style={[localStyles.inputContainer, { backgroundColor: theme.colors.surfaceSubtle, borderColor: theme.colors.borderStrong }]}>
                            <Ionicons name="lock-closed" size={20} color={theme.colors.textSubtle} style={localStyles.inputIcon} />
                            <TextInput
                                style={[localStyles.input, { color: theme.colors.text }]}
                                placeholder="Enter 4-6 digit PIN"
                                placeholderTextColor={theme.colors.textSubtle}
                                secureTextEntry
                                keyboardType="numeric"
                                value={pin}
                                onChangeText={setPin}
                                maxLength={6}
                                autoFocus
                            />
                        </View>
                    </View>

                    <View style={localStyles.footer}>
                        <Button 
                            title="Cancel" 
                            variant="secondary" 
                            style={{ flex: 1 }} 
                            onPress={handleClose} 
                            disabled={isLoading} 
                        />
                        <Button 
                            title={isLoading ? "Verifying..." : "Confirm"} 
                            style={{ flex: 1 }} 
                            onPress={handleSubmit} 
                            disabled={isLoading || pin.length < 4} 
                        />
                    </View>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const localStyles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'flex-end',
    },
    content: {
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        padding: 24,
        paddingBottom: Platform.OS === 'ios' ? 48 : 32,
        borderWidth: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 32,
    },
    iconBox: {
        width: 48,
        height: 48,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    titleTextWrap: {
        flex: 1,
    },
    title: {
        fontSize: 20,
        fontWeight: '800',
        letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: 13,
        marginTop: 2,
        fontWeight: '500',
    },
    closeBtn: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    body: {
        marginBottom: 32,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 16,
        paddingHorizontal: 16,
        borderWidth: 1.5,
        height: 64,
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        fontSize: 18,
        fontWeight: '700',
        letterSpacing: 2,
    },
    footer: {
        flexDirection: 'row',
        gap: 12,
    },
});
