/**
 * useLogin.ts
 *
 * View-model hook for the Login screen.
 *
 * Offline-first behaviour:
 *   - If the device has no internet, login() uses the cached local session.
 *   - If online, it fetches fresh tokens from the backend.
 *
 * The actual offline/online decision lives in authService — this hook only
 * calls login() and hands the result to the router.
 */
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { biometricService } from '../../../services/biometrics';
import { validateEmail, validateRequiredField } from '../../../utils/uiHelpers';

export function useLogin() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState('Biometric');
  const [isBiometricEnabled, setIsBiometricEnabled] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  useEffect(() => {
    void checkBiometric();
  }, []);

  async function checkBiometric(): Promise<void> {
    try {
      const available = await biometricService.isBiometricAvailable();
      setBiometricAvailable(available);
      if (available) {
        setBiometricType(await biometricService.getBiometricTypeName());
        setIsBiometricEnabled(await biometricService.isBiometricEnabled());
      }
    } catch {
      /* silent — biometric is optional */
    }
  }

  function validate(): boolean {
    const emailErr = validateEmail(email);
    const passwordErr = validateRequiredField(password, 'Password');
    setErrors({ email: emailErr, password: passwordErr });
    return !emailErr && !passwordErr;
  }

  const handleLogin = async (): Promise<void> => {
    if (!validate()) return;
    setIsLoading(true);
    try {
      const user = await login(email, password);
      router.replace('/(tabs)');
      alert('Welcome back, ' + user.identity.full_name);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Login failed. Please try again.';
      setErrors((prev) => ({ ...prev, password: msg }));
    } finally {
      setIsLoading(false);
    }
  };

  const handleBiometricLogin = async (): Promise<void> => {
    setIsLoading(true);
    try {
      const credentials = await biometricService.biometricLogin();
      if (!credentials) {
        setErrors({ password: 'Biometric cancelled.' });
        return;
      }
      const user = await login(credentials.email, credentials.password);
      router.replace('/(tabs)');
      alert('Welcome back, ' + user.identity.full_name);
    } catch (error) {
      setErrors({
        password: error instanceof Error ? error.message : 'Biometric login failed',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return {
    email,
    setEmail,
    password,
    setPassword,
    showPassword,
    setShowPassword,
    isLoading,
    biometricAvailable,
    biometricType,
    isBiometricEnabled,
    errors,
    setErrors,
    handleLogin,
    handleBiometricLogin,
  };
}
