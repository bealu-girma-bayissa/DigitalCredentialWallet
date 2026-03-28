import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Modal, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Button } from '../../../components/common';
import { holderService } from '../../../services/holder';
import { styles } from '../styles';

interface ChangePinModalProps {
    visible: boolean;
    onClose: () => void;
}

export function ChangePinModal({ visible, onClose }: ChangePinModalProps) {
    const [currentPin, setCurrentPin] = useState('');
    const [newPin, setNewPin] = useState('');
    const [confirmPin, setConfirmPin] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async () => {
        if (!currentPin.trim()) return alert('Enter current PIN');
        if (!newPin.trim() || newPin.length < 4) return alert('New PIN must be 4+ digits');
        if (newPin !== confirmPin) return alert('PINs do not match');

        setIsLoading(true);
        try {
            if (await holderService.verifyPin(currentPin.trim())) {
                await holderService.setPin(newPin.trim());
                alert('PIN updated');
                onClose();
            } else {
                alert('Current PIN incorrect');
            }
        } catch {
            alert('Failed to change PIN');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal visible={visible} animationType="slide" transparent>
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Change PIN</Text>
                        <TouchableOpacity onPress={onClose}><Ionicons name="close" size={28} /></TouchableOpacity>
                    </View>
                    <View style={styles.modalBody}>
                        <View style={styles.passwordInputWrapper}>
                            <TextInput style={styles.passwordInput} placeholder="Current PIN" secureTextEntry keyboardType="numeric" value={currentPin} onChangeText={setCurrentPin} />
                        </View>
                        <View style={styles.passwordInputWrapper}>
                            <TextInput style={styles.passwordInput} placeholder="New PIN" secureTextEntry keyboardType="numeric" value={newPin} onChangeText={setNewPin} />
                        </View>
                        <View style={styles.passwordInputWrapper}>
                            <TextInput style={styles.passwordInput} placeholder="Confirm New PIN" secureTextEntry keyboardType="numeric" value={confirmPin} onChangeText={setConfirmPin} />
                        </View>
                    </View>
                    <View style={styles.modalFooter}>
                        <Button title="Cancel" variant="secondary" style={{ flex: 1 }} onPress={onClose} disabled={isLoading} />
                        <Button title={isLoading ? "Updating..." : "Update"} style={{ flex: 1 }} onPress={handleSubmit} disabled={isLoading} />
                    </View>
                </View>
            </View>
        </Modal>
    );
}
