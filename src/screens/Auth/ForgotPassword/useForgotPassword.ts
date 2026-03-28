import { useRouter } from 'expo-router';
import { useState } from 'react';
import { authService } from '../../../services/auth';

type Step = 'email' | 'verification' | 'reset';

export function useForgotPassword() {
    const router = useRouter();
    const [step, setStep] = useState<Step>('email');
    const [email, setEmail] = useState('');
    const [verificationCode, setVerificationCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleSendCode = async () => {
        if (!email.trim() || !email.includes('@')) {
            alert('Please enter a valid email address');
            return;
        }

        setIsLoading(true);
        try {
            await authService.forgotPassword(email);
            setStep('verification');
            alert('Verification code sent to your email.');
        } catch (error) {
            alert('Error: ' + (error instanceof Error ? error.message : 'Unknown error'));
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyCode = async () => {
        if (!verificationCode.trim()) {
            alert('Please enter the verification code');
            return;
        }
        setIsLoading(true);
        try {
            // Logic would typically verify code here, but currently just advances step
            setStep('reset');
        } finally {
            setIsLoading(false);
        }
    };

    const handleResetPassword = async () => {
        if (!newPassword.trim() || !confirmPassword.trim()) {
            alert('Please enter both passwords');
            return;
        }
        if (newPassword.length < 8) {
            alert('Password must be at least 8 characters');
            return;
        }
        if (newPassword !== confirmPassword) {
            alert('Passwords do not match');
            return;
        }

        setIsLoading(true);
        try {
            await authService.resetPassword(email, verificationCode, newPassword);
            alert('Password reset successfully! You can now login.');
            router.replace('/login');
        } catch (error) {
            alert('Error: ' + (error instanceof Error ? error.message : 'Password reset failed'));
        } finally {
            setIsLoading(false);
        }
    };

    return {
        step, setStep,
        email, setEmail,
        verificationCode, setVerificationCode,
        newPassword, setNewPassword,
        confirmPassword, setConfirmPassword,
        showPassword, setShowPassword,
        showConfirmPassword, setShowConfirmPassword,
        isLoading,
        handleSendCode,
        handleVerifyCode,
        handleResetPassword
    };
}
