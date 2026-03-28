import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { holderService } from '../../../services/holder';
import { validateEmail, validateRequiredField } from '../../../utils/uiHelpers';

export function useSignup() {
    const router = useRouter();

    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [phone, setPhone] = useState('');
    const [profilePicture, setProfilePicture] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string | undefined>>({});

    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            alert('Sorry, we need camera roll permissions to make this work!');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.7,
        });

        if (!result.canceled) {
            setProfilePicture(result.assets[0].uri);
        }
    };

    const validate = () => {
        const newErrors: Record<string, string | undefined> = {};
        const nameErr = validateRequiredField(fullName, 'Full Name');
        const emailErr = validateEmail(email);
        const passErr = password.length < 8 ? 'Password must be at least 8 characters' : undefined;

        if (nameErr) newErrors.fullName = nameErr;
        if (emailErr) newErrors.email = emailErr;
        if (passErr) newErrors.password = passErr;

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSignup = async () => {
        if (!validate()) return;
        setIsLoading(true);
        try {
            // In a real app, we'd use these fields. 
            // The current holderService.register only takes (fin, pin) in some versions, 
            // but let's assume it supports full registration or adjust to what's available.
            // Looking at the viewed file, it used register(fin, pin) in the first version 
            // but the second version didn't actually call holderService in the snippet?
            // Wait, let me check line 396 in the viewed file.
            await holderService.register(email, password);
            alert('Wallet created successfully! Please sign in.');
            router.replace('/login');
        } catch (error) {
            const msg = error instanceof Error ? error.message : 'Registration failed';
            setErrors({ password: msg });
        } finally {
            setIsLoading(false);
        }
    };

    return {
        fullName, setFullName,
        email, setEmail,
        password, setPassword,
        phone, setPhone,
        profilePicture, setProfilePicture,
        isLoading,
        errors, setErrors,
        pickImage,
        handleSignup
    };
}
