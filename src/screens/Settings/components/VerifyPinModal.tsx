import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Modal, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Button } from '../../../components/common';
import { styles } from '../styles';

interface VerifyPinModalProps {
    visible: boolean;
    onClose: () => void;
    onSubmit: (pin: string) => Promise<void>;
    isLoading: boolean;
}

export function VerifyPinModal({ visible, onClose, onSubmit, isLoading }: VerifyPinModalProps) {
    const [pin, setPin] = useState('');

    const handleSubmit = async () => {
        if (!pin.trim()) return alert('Enter your PIN');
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
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Verify PIN</Text>
                        <TouchableOpacity onPress={handleClose}><Ionicons name="close" size={28} /></TouchableOpacity>
                    </View>
                    <View style={styles.modalBody}>
                        <Text style={{ marginBottom: 15, color: '#666' }}>
                            Enter your wallet PIN to enable biometric login.
                        </Text>
                        <View style={styles.passwordInputWrapper}>
                            <TextInput
                                style={styles.passwordInput}
                                placeholder="PIN"
                                secureTextEntry
                                keyboardType="numeric"
                                value={pin}
                                onChangeText={setPin}
                                autoFocus
                            />
                        </View>
                    </View>
                    <View style={styles.modalFooter}>
                        <Button title="Cancel" variant="secondary" style={{ flex: 1 }} onPress={handleClose} disabled={isLoading} />
                        <Button title={isLoading ? "Verifying..." : "Confirm"} style={{ flex: 1 }} onPress={handleSubmit} disabled={isLoading} />
                    </View>
                </View>
            </View>
        </Modal>
    );
}
