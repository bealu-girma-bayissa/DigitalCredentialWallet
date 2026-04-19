/**
 * Error Context
 *
 * Provides a way to display errors throughout the app
 * without directly using Alert in every component.
 */
import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Alert, Platform } from 'react-native';
import { ErrorService, UserFriendlyError } from '@/src/services/errorHandling/errorService';

interface ErrorContextType {
  /** Show an error to the user (via Alert or snackbar) */
  showError: (error: unknown, context?: string) => void;
  /** Show a success message */
  showSuccess: (message: string) => void;
  /** Show an info message */
  showInfo: (message: string) => void;
  /** Current error message (for UI display) */
  currentError: UserFriendlyError | null;
  /** Clear the current error */
  clearError: () => void;
}

const ErrorContext = createContext<ErrorContextType | undefined>(undefined);

interface Props {
  children: ReactNode;
}

/**
 * ErrorProvider component
 * Wrap your app with this to enable global error handling
 */
export function ErrorProvider({ children }: Props) {
  const [currentError, setCurrentError] = useState<UserFriendlyError | null>(null);

  const showError = useCallback((error: unknown, context?: string) => {
    const friendlyError = ErrorService.toUserFriendlyError(error, context);
    setCurrentError(friendlyError);

    // Show alert on all platforms
    // On mobile this is native, on web it's blocking but acceptable for errors
    const buttons: { text: string; onPress?: () => void; style?: 'default' | 'cancel' }[] = [
      { text: 'OK', onPress: () => setCurrentError(null), style: 'default' },
    ];

    if (friendlyError.suggestAction) {
      buttons.push({ text: 'Learn More', onPress: () => setCurrentError(null), style: 'cancel' });
    }

    Alert.alert(friendlyError.title, friendlyError.message, buttons);
  }, []);

  const showSuccess = useCallback((message: string) => {
    // For simple success messages, we can use less intrusive UI
    if (Platform.OS === 'web') {
      console.log(`[Success] ${message}`);
    } else {
      Alert.alert('Success', message);
    }
  }, []);

  const showInfo = useCallback((message: string) => {
    if (Platform.OS === 'web') {
      console.log(`[Info] ${message}`);
    } else {
      Alert.alert('Info', message);
    }
  }, []);

  const clearError = useCallback(() => {
    setCurrentError(null);
  }, []);

  return (
    <ErrorContext.Provider
      value={{
        showError,
        showSuccess,
        showInfo,
        currentError,
        clearError,
      }}
    >
      {children}
    </ErrorContext.Provider>
  );
}

/**
 * Hook to use error handling
 */
export function useError() {
  const context = useContext(ErrorContext);
  if (!context) {
    throw new Error('useError must be used within an ErrorProvider');
  }
  return context;
}

/**
 * Hook to safely execute async functions with error handling
 * Automatically shows errors to user
 */
export function useSafeAsync() {
  const { showError } = useError();

  return useCallback(
    async <T,>(
      fn: () => Promise<T>,
      context?: string
    ): Promise<{ data: T | null; error: UserFriendlyError | null }> => {
      try {
        const result = await fn();
        return { data: result, error: null };
      } catch (error) {
        const friendlyError = ErrorService.toUserFriendlyError(error, context);
        showError(error, context);
        return { data: null, error: friendlyError };
      }
    },
    [showError]
  );
}
