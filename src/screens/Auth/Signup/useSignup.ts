/**
 * useSignup.ts
 *
 * View-model hook for the Signup screen.
 *
 * The registration flow has three steps (all online):
 *
 *   Step 1 — handleInitiateNid()
 *     User enters FIN → calls POST /api/nid/initiate/
 *     Backend sends OTP to the holder's phone.
 *     UI transitions to the OTP entry form.
 *
 *   Step 2 — handleVerifyOtp()
 *     User enters OTP → calls POST /api/nid/verify/
 *     If verified: UI shows the email + password form.
 *
 *   Step 3 — handleRegister()
 *     User enters email + password → calls POST /api/auth/register-holder/
 *     Backend returns user + JWT tokens.
 *     Everything is saved offline; user is redirected to the home screen.
 */
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { nidService } from '../../../services/nid';
import { validateEmail, validateRequiredField } from '../../../utils/uiHelpers';

export type SignupStep = 'fin' | 'otp' | 'credentials';

export function useSignup() {
  const router = useRouter();
  const { signup } = useAuth();

  // ── Form fields ───────────────────────────────────────────────────────────
  const [fin, setFin] = useState('');
  const [otp, setOtp] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // ── UI state ──────────────────────────────────────────────────────────────
  const [step, setStep] = useState<SignupStep>('fin');
  const [maskedPhone, setMaskedPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  // ── Step 1: Initiate NID verification ────────────────────────────────────

  const handleInitiateNid = async (): Promise<void> => {
    const finErr = validateRequiredField(fin, 'FIN');
    if (finErr) { setErrors({ fin: finErr }); return; }
    setErrors({});
    setIsLoading(true);

    try {
      const response = await nidService.initiate(fin);
      setMaskedPhone(response.masked_phone);
      // In test/dev mode the backend may return the OTP directly.
      if (response.otp_for_testing) setOtp(response.otp_for_testing);
      setStep('otp');
    } catch (error) {
      setErrors({ fin: error instanceof Error ? error.message : 'NID initiation failed.' });
    } finally {
      setIsLoading(false);
    }
  };

  // ── Step 2: Verify OTP ────────────────────────────────────────────────────

  const handleVerifyOtp = async (): Promise<void> => {
    const otpErr = validateRequiredField(otp, 'OTP');
    if (otpErr) { setErrors({ otp: otpErr }); return; }
    setErrors({});
    setIsLoading(true);

    try {
      const response = await nidService.verifyOtp(fin, otp);
      if (!response.verified) {
        setErrors({ otp: 'OTP verification failed. Please try again.' });
        return;
      }
      // OTP verified — move to password/email form.
      setStep('credentials');
    } catch (error) {
      setErrors({ otp: error instanceof Error ? error.message : 'OTP verification failed.' });
    } finally {
      setIsLoading(false);
    }
  };

  // ── Step 3: Register holder ───────────────────────────────────────────────

  const handleRegister = async (): Promise<void> => {
    const emailErr = validateEmail(email);
    const passwordErr = password.length < 8
      ? 'Password must be at least 8 characters'
      : undefined;

    if (emailErr || passwordErr) {
      setErrors({ email: emailErr, password: passwordErr });
      return;
    }
    setErrors({});
    setIsLoading(true);

    try {
      // signup() in AuthContext calls authService.registerHolder which handles
      // saving tokens + profile to secure storage (offline mode enabled).
      await signup(email, password, fin, otp);
      // After successful registration, go to the main wallet tabs.
      router.replace('/(tabs)');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Registration failed.';
      setErrors({ password: msg });
    } finally {
      setIsLoading(false);
    }
  };

  // ── Navigation helpers ────────────────────────────────────────────────────

  const goBackToFin = (): void => {
    setStep('fin');
    setOtp('');
    setErrors({});
  };

  const goBackToOtp = (): void => {
    setStep('otp');
    setErrors({});
  };

  return {
    // Step tracking
    step,
    // FIN step
    fin,
    setFin,
    handleInitiateNid,
    maskedPhone,
    // OTP step
    otp,
    setOtp,
    handleVerifyOtp,
    // Credentials step
    email,
    setEmail,
    password,
    setPassword,
    showPassword,
    setShowPassword,
    handleRegister,
    // Shared
    isLoading,
    errors,
    setErrors,
    goBackToFin,
    goBackToOtp,
  };
}
