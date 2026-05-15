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
import {
  toUserFriendlyError,
  getContextualMessage,
} from '../../../services/errorHandling';
import { ApiError } from '../../../services/api/client';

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
  const [resendTimer, setResendTimer] = useState(0);
  const [canResend, setCanResend] = useState(false);

  // Auto-format National ID (XXX-XXX-XXX-XXX)
  const formatNationalId = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    let formatted = cleaned;
    if (cleaned.length > 3) formatted = `${cleaned.slice(0, 3)}-${cleaned.slice(3)}`;
    if (cleaned.length > 6) formatted = `${formatted.slice(0, 7)}-${cleaned.slice(6)}`;
    if (cleaned.length > 9) formatted = `${formatted.slice(0, 11)}-${cleaned.slice(9)}`;
    return formatted.slice(0, 15); // 12 digits + 3 dashes
  };

  const handleNationalIdChange = (text: string) => {
    const formatted = formatNationalId(text);
    setNationalId(formatted);
    setErrors((prev) => ({ ...prev, nationalId: undefined }));
  };

  // Timer for resend OTP
  const startResendTimer = () => {
    setResendTimer(60);
    setCanResend(false);
    const interval = setInterval(() => {
      setResendTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

   // Step 1: Request OTP
   const handleRequestOTP = async (): Promise<void> => {
     // Strip formatting dashes before validation (ID is stored as "000-000-000-000")
     const digitsOnly = nationalId.replace(/-/g, '').trim();
     if (!digitsOnly || digitsOnly.length < 8) {
       setErrors({ nationalId: 'National ID must be at least 8 digits' });
       return;
     }
     if (!/^\d+$/.test(digitsOnly)) {
       setErrors({ nationalId: 'National ID must contain only numbers' });
       return;
     }

     setErrors({});
     setIsLoading(true);

     try {
       const response = await requestOTP(digitsOnly);
       setMaskedPhone(response.maskedPhone);

       if (__DEV__ && response.otpForTesting) {
         setOtp(response.otpForTesting);
       }

       // Check if account exists
       if (response.accountExists) {
         // Account recovery flow: go directly to phone verification
         setAccountRecoveryMode(true);
         setStep('phone_verification');
         Alert.alert(
           'Account Found',
           'This National ID is already registered. Please verify your phone number to recover your account.'
         );
       } else {
         // New registration flow: go to OTP entry
         setStep('otp');
         setAccountRecoveryMode(false);
         startResendTimer();
         Alert.alert('OTP Sent', `Verification code sent to ${response.maskedPhone}`);
       }
     } catch (error) {
       const friendlyError = toUserFriendlyError(error, 'register');
       setErrors({ nationalId: friendlyError.userMessage });
       showError(error, 'register');
     } finally {
       setIsLoading(false);
     }
   };

   // Step 2: Register with OTP (only for new registrations)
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
       // Check for account recovery scenario
       const message = error instanceof Error ? error.message.toLowerCase() : '';
       
       if (message.includes('national_id_exists') || message.includes('already registered')) {
         setAccountRecoveryMode(true);
         setStep('phone_verification');
         Alert.alert(
           'Account Found',
           'This National ID is already registered. Please verify your phone number to recover your account.'
         );
       } else {
         const friendly = toUserFriendlyError(error, 'register');
         setErrors({ otp: friendly.userMessage });
         showError(error, 'register');
       }
     } finally {
       setIsLoading(false);
     }
   };

   // Step 3: Phone Verification for Account Recovery
   const handlePhoneVerification = async (submittedPhoneNumber?: string, submittedOtp?: string): Promise<void> => {
     const phoneToVerify = (submittedPhoneNumber ?? phoneNumber).trim();
     const otpToVerify = (submittedOtp ?? otp).trim();

     if (!phoneToVerify) {
       setErrors({ phoneNumber: 'Phone number is required' });
       return;
     }

     if (!otpToVerify || otpToVerify.length !== 6) {
       setErrors({ otp: 'OTP must be exactly 6 digits' });
       return;
     }

     setPhoneNumber(phoneToVerify);
     setErrors({});
     setIsLoading(true);

     try {
       // Register with phone number for account recovery
       const registrationData = await registerWithServer(nationalId, otpToVerify, phoneToVerify);

       Alert.alert(
         'Account Recovered!',
         `Welcome back ${registrationData.user.name}! Now let's secure your wallet with a PIN.`
       );
       // Navigation will be handled automatically by app layout based on auth state
     } catch (error) {
       const rawMessage = error instanceof Error ? error.message : '';
       const apiErrorCode =
         error instanceof ApiError && error.body && typeof error.body === 'object' && 'error_code' in error.body
           ? String((error.body as Record<string, unknown>).error_code ?? '')
           : '';

       const isPhoneMismatch =
         apiErrorCode === 'PHONE_MISMATCH' ||
         rawMessage.toLowerCase().includes('phone number mismatch') ||
         rawMessage.toLowerCase().includes('does not match our records');

       const isInvalidOtp =
         rawMessage.toLowerCase().includes('invalid or expired otp') ||
         rawMessage.toLowerCase().includes('otp verification failed');

       if (isPhoneMismatch) {
         setErrors({ phoneNumber: 'Phone number does not match our records. Please try again.' });
       } else if (isInvalidOtp) {
         setErrors({ otp: 'Invalid or expired OTP. Please request a new one.' });
       } else {
         const friendly = toUserFriendlyError(error, 'register');
         const message = friendly.userMessage;
         setErrors({ phoneNumber: message });
       }
       
       showError(error, 'register');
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
    // If coming from phone verification (recovery), go back to national ID
    // since we skipped the OTP step for recovery flow
    if (accountRecoveryMode) {
      setStep('national_id');
      setPhoneNumber('');
      setOtp('');
      setMaskedPhone('');
      setErrors({});
      setAccountRecoveryMode(false);
    } else {
      // Normal flow: go back to OTP entry
      setStep('otp');
      setPhoneNumber('');
      setErrors({});
      setAccountRecoveryMode(false);
    }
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
    handleNationalIdChange,
    resendTimer,
    canResend,
    handleResendOTP: handleRequestOTP,
  };
}
