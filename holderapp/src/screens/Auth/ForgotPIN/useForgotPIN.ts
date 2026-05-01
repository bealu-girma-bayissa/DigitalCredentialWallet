/**
 * useForgotPIN.ts - Forgot PIN recovery flow
 *
 * Two-step flow:
 *   Step 1 — handleRequestOTP()
 *     User enters National ID → calls requestOTPForPINReset()
 *   Step 2 — handleResetPIN()
 *     User enters OTP + new PIN → calls resetPINWithOTP()
 */
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import { useAuth } from '../../../contexts/AuthContext';
import { useError } from '../../../contexts/ErrorContext';
import { ErrorService } from '../../../services/errorHandling/errorService';

export type ForgotPINStep = 'national_id' | 'otp_and_pin';

export function useForgotPIN() {
  const router = useRouter();
  const { requestOTPForPINReset, resetPINWithOTP } = useAuth();
  const { showError } = useError();

  // Form fields
  const [nationalId, setNationalId] = useState('');
  const [otp, setOtp] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  // UI state
  const [step, setStep] = useState<ForgotPINStep>('national_id');
  const [maskedPhone, setMaskedPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

   // Step 1: Request OTP
   const handleRequestOTP = async (): Promise<void> => {
     if (!nationalId || nationalId.trim().length !== 12) {
       setErrors({ nationalId: 'National ID must be exactly 12 digits' });
       return;
     }
     if (!/^\d+$/.test(nationalId)) {
       setErrors({ nationalId: 'National ID must contain only numbers' });
       return;
     }

     setErrors({});
     setIsLoading(true);

     try {
       const response = await requestOTPForPINReset(nationalId);
       setMaskedPhone(response.maskedPhone);

       if (__DEV__ && response.otpForTesting) {
         setOtp(response.otpForTesting);
       }

       setStep('otp_and_pin');
       Alert.alert('OTP Sent', `Verification code sent to ${response.maskedPhone}`);
     } catch (error) {
       const friendly = ErrorService.toUserFriendlyError(error, 'requestOTPForPINReset');
       setErrors({ nationalId: friendly.message });
       showError(error, 'requestOTPForPINReset');
     } finally {
       setIsLoading(false);
     }
   };

   // Step 2: Reset PIN with OTP
   const handleResetPIN = async (): Promise<void> => {
     // Validate OTP
     if (!otp || otp.trim().length !== 6) {
       setErrors({ otp: 'OTP must be exactly 6 digits' });
       return;
     }
     if (!/^\d+$/.test(otp)) {
       setErrors({ otp: 'OTP must contain only numbers' });
       return;
     }

     // Validate new PIN
     if (!newPin || newPin.trim().length < 4) {
       setErrors({ newPin: 'PIN must be at least 4 digits' });
       return;
     }
     if (!/^\d+$/.test(newPin)) {
       setErrors({ newPin: 'PIN must contain only numbers' });
       return;
     }

     // Validate PIN confirmation
     if (newPin !== confirmPin) {
       setErrors({ confirmPin: 'PINs do not match' });
       return;
     }

     setErrors({});
     setIsLoading(true);

     try {
       await resetPINWithOTP(nationalId, otp, newPin, false);

       Alert.alert(
         'PIN Reset Successful!',
         'Your PIN has been reset. Please log in with your new PIN.',
         [
           {
             text: 'OK',
             onPress: () => {
               router.replace('/local-auth');
             },
           },
         ],
       );
     } catch (error) {
       const friendly = ErrorService.toUserFriendlyError(error, 'resetPINWithOTP');
       const message = friendly.message;
       setErrors({ otp: message });
       showError(error, 'resetPINWithOTP');
     } finally {
       setIsLoading(false);
     }
   };

  const goBackToNationalId = (): void => {
    setStep('national_id');
    setOtp('');
    setNewPin('');
    setConfirmPin('');
    setMaskedPhone('');
    setErrors({});
  };

  return {
    step,
    nationalId,
    setNationalId,
    handleRequestOTP,
    maskedPhone,
    otp,
    setOtp,
    newPin,
    setNewPin,
    confirmPin,
    setConfirmPin,
    handleResetPIN,
    isLoading,
    errors,
    setErrors,
    goBackToNationalId,
  };
}
