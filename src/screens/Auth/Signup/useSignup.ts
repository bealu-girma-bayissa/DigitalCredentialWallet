/**
 * useSignup.ts - Updated for Mobile Holder Authentication
 *
 * New registration flow (3 steps):
 *   Step 1 — handleRequestOTP()
 *     User enters National ID → calls POST /api/auth/holder/request-otp/
 *   Step 2 — handleRegister()
 *     User enters OTP → calls POST /api/auth/holder/register/
 *   Step 3 — handlePhoneVerification() [Optional - Account Recovery]
 *     If user already exists, prompt for phone number verification
 *     Retry registration with phone_number field
 */
import { useState } from 'react';
import { Alert } from 'react-native';
import { useAuth } from '../../../contexts/AuthContext';
import { useError } from '../../../contexts/ErrorContext';
import { ErrorService } from '../../../services/errorHandling/errorService';

export type SignupStep = 'national_id' | 'otp' | 'phone_verification';

export function useSignup() {
  const { requestOTP, registerWithServer } = useAuth();
  const { showError } = useError();

  // Form fields
  const [nationalId, setNationalId] = useState('');
  const [otp, setOtp] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  // UI state
  const [step, setStep] = useState<SignupStep>('national_id');
  const [maskedPhone, setMaskedPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [accountRecoveryMode, setAccountRecoveryMode] = useState(false);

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
       const response = await requestOTP(nationalId);
       setMaskedPhone(response.maskedPhone);

       if (__DEV__ && response.otpForTesting) {
         setOtp(response.otpForTesting);
       }

       setStep('otp');
       Alert.alert('OTP Sent', `Verification code sent to ${response.maskedPhone}`);
     } catch (error) {
       const friendly = ErrorService.toUserFriendlyError(error, 'requestOTP');
       setErrors({ nationalId: friendly.message });
       showError(error, 'requestOTP');
     } finally {
       setIsLoading(false);
     }
   };

   // Step 2: Register with OTP
   const handleRegister = async (): Promise<void> => {
     if (!otp || otp.trim().length !== 6) {
       setErrors({ otp: 'OTP must be exactly 6 digits' });
       return;
     }
     if (!/^\d+$/.test(otp)) {
       setErrors({ otp: 'OTP must contain only numbers' });
       return;
     }

     setErrors({});
     setIsLoading(true);

     try {
       const registrationData = await registerWithServer(nationalId, otp);

       Alert.alert(
         'Registration Successful!',
         `Welcome ${registrationData.user.name}! Now let's secure your wallet with a PIN.`
       );
       // Navigation will be handled automatically by app layout based on auth state
     } catch (error) {
       // Check if this is an account recovery scenario
       const rawMessage = error instanceof Error ? error.message : '';
       if (rawMessage.toLowerCase().includes('error_national_id_exists_ask_phone')) {
         setAccountRecoveryMode(true);
         setStep('phone_verification');
         Alert.alert(
           'Account Found',
           'This National ID is already registered. Please verify your phone number to recover your account.'
         );
       } else {
         const friendly = ErrorService.toUserFriendlyError(error, 'registerWithServer');
         const message = friendly.message;
         setErrors({ otp: message });
         showError(error, 'registerWithServer');
       }
     } finally {
       setIsLoading(false);
     }
   };

   // Step 3: Phone Verification for Account Recovery
   const handlePhoneVerification = async (submittedPhoneNumber?: string): Promise<void> => {
     const phoneToVerify = (submittedPhoneNumber ?? phoneNumber).trim();

     if (!phoneToVerify) {
       setErrors({ phoneNumber: 'Phone number is required' });
       return;
     }

     setPhoneNumber(phoneToVerify);
     setErrors({});
     setIsLoading(true);

     try {
       // Retry registration with phone number
       const registrationData = await registerWithServer(nationalId, otp, phoneToVerify);

       Alert.alert(
         'Account Recovered!',
         `Welcome back ${registrationData.user.name}! Now let's secure your wallet with a PIN.`
       );
       // Navigation will be handled automatically by app layout based on auth state
     } catch (error) {
       const friendly = ErrorService.toUserFriendlyError(error, 'phoneVerification');
       const message = friendly.message;
       setErrors({ phoneNumber: message });
       showError(error, 'phoneVerification');
     } finally {
       setIsLoading(false);
     }
   };

  const goBackToNationalId = (): void => {
    setStep('national_id');
    setOtp('');
    setPhoneNumber('');
    setMaskedPhone('');
    setErrors({});
    setAccountRecoveryMode(false);
  };

  const goBackToOtp = (): void => {
    setStep('otp');
    setPhoneNumber('');
    setErrors({});
    setAccountRecoveryMode(false);
  };

  return {
    step,
    nationalId,
    setNationalId,
    handleRequestOTP,
    maskedPhone,
    otp,
    setOtp,
    handleRegister,
    phoneNumber,
    setPhoneNumber,
    handlePhoneVerification,
    accountRecoveryMode,
    isLoading,
    errors,
    setErrors,
    goBackToNationalId,
    goBackToOtp,
  };
}
