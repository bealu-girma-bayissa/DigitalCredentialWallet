/**
 * useSignup.ts - Updated for Mobile Holder Authentication
 *
 * New registration flow (2 steps, all online):
 *
 *   Step 1 — handleRequestOTP()
 *     User enters National ID (12 digits) → calls POST /api/auth/holder/request-otp/
 *     Backend sends OTP to the holder's registered phone.
 *     UI transitions to the OTP entry form.
 *
 *   Step 2 — handleRegister()
 *     User enters OTP → calls POST /api/auth/holder/register/
 *     Backend:
 *       - Verifies OTP
 *       - Creates user account, wallet, and DID
 *       - Returns user data + tokens
 *     Frontend:
 *       - Generates Ed25519 keypair
 *       - Stores everything locally
 *       - Redirects to PIN setup screen
 *
 * NO email/password needed! Authentication is device-based.
 */
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import { useAuth } from '../../../contexts/AuthContext';

export type SignupStep = 'national_id' | 'otp';

export function useSignup() {
  const router = useRouter();
  const { requestOTP, registerWithServer } = useAuth();

  // ── Form fields ───────────────────────────────────────────────────────────
  const [nationalId, setNationalId] = useState('');
  const [otp, setOtp] = useState('');

  // ── UI state ──────────────────────────────────────────────────────────────
  const [step, setStep] = useState<SignupStep>('national_id');
  const [maskedPhone, setMaskedPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  // ── Step 1: Request OTP ───────────────────────────────────────────────────

  const handleRequestOTP = async (): Promise<void> => {
    // Validate National ID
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
      
      // In dev mode, auto-fill OTP for testing
      if (__DEV__ && response.otpForTesting) {
        setOtp(response.otpForTesting);
        console.log('[Signup] OTP for testing:', response.otpForTesting);
      }
      
      setStep('otp');
      
      Alert.alert(
        'OTP Sent',
        `A verification code has been sent to ${response.maskedPhone}`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to request OTP';
      setErrors({ nationalId: message });
      // Error is already logged by requestOTP, we just show use-friendly version if possible
      // But here we'll let useSignup.ts handle the logic or update this one to be consistent
    } finally {
      setIsLoading(false);
    }
  };

  // ── Step 2: Register with OTP ─────────────────────────────────────────────

  const handleRegister = async (): Promise<void> => {
    // Validate OTP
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
      // Register with server
      // This will:
      // 1. Verify OTP
      // 2. Create user account, wallet, and DID on server
      // 3. Generate Ed25519 keypair on device
      // 4. Store everything locally
      const registrationData = await registerWithServer(nationalId, otp);
      
      console.log('[Signup] Registration successful:', {
        userId: registrationData.user.id,
        userName: registrationData.user.name,
        did: registrationData.did,
        walletId: registrationData.wallet.id,
      });
      
      // Show success message
      Alert.alert(
        'Registration Successful!',
        `Welcome ${registrationData.user.name}! Now let's secure your wallet with a PIN.`,
        [
          {
            text: 'Continue',
            onPress: () => {
              // Navigate to PIN setup screen
              router.replace('/pin-setup');
            }
          }
        ]
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Registration failed';
      setErrors({ otp: message });
    } finally {
      setIsLoading(false);
    }
  };

  // ── Navigation helpers ────────────────────────────────────────────────────

  const goBackToNationalId = (): void => {
    setStep('national_id');
    setOtp('');
    setMaskedPhone('');
    setErrors({});
  };

  return {
    // Step tracking
    step,
    
    // National ID step
    nationalId,
    setNationalId,
    handleRequestOTP,
    maskedPhone,
    
    // OTP step
    otp,
    setOtp,
    handleRegister,
    
    // Shared
    isLoading,
    errors,
    setErrors,
    goBackToNationalId,
  };
}
