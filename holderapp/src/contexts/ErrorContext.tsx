/**
 * ErrorContext.tsx
 * 
 * Global error handling context
 * Manages user-facing errors and silent system errors
 * Never exposes technical details to users
 */

import React, { createContext, useContext, useCallback, useState } from 'react';
import { Alert } from 'react-native';
import {
  toUserFriendlyError,
  getContextualMessage,
  shouldShowErrorToUser,
  sanitizeErrorForLogging,
  ErrorCategory,
} from '../services/errorHandling/userFriendlyErrors';

export interface ErrorContextType {
  /**
   * Show a user-facing error (displays alert to user)
   * Only use for errors that require user action or awareness
   */
  showError: (error: any, context?: string, isBackground?: boolean) => void;
  
  /**
   * Log an error silently (no user notification)
   * Use for background operations, sync errors, etc.
   */
  logError: (error: any, context?: string) => void;
  
  /**
   * Show a custom user message
   */
  showMessage: (message: string, title?: string) => void;
  
  /**
   * Clear any displayed errors
   */
  clearError: () => void;
}

const ErrorContext = createContext<ErrorContextType | undefined>(undefined);

export function ErrorProvider({ children }: { children: React.ReactNode }) {
  const [lastError, setLastError] = useState<string | null>(null);

  const showError = useCallback(
    (error: any, context?: string, isBackground: boolean = false) => {
      // Convert to user-friendly error first
      const friendlyError = toUserFriendlyError(error, context);

      // Don't show technical popups for these error types
      // These should be handled by in-page state or silent retries
      const silentErrorTypes = ['network', 'offline', 'timeout', 'authentication'];
      
      if (isBackground || silentErrorTypes.includes(friendlyError.category)) {
        logError(error, context);
        return;
      }
      
      // Get contextual message if action context provided
      let message = friendlyError.userMessage;
      if (context) {
        const actionMap: Record<string, any> = {
          login: 'login',
          register: 'register',
          sync: 'sync',
          save: 'save',
          delete: 'delete',
          fetch: 'fetch',
          upload: 'upload',
          download: 'download',
        };
        const action = actionMap[context];
        if (action) {
          message = getContextualMessage(friendlyError.category, action);
        }
      }

      setLastError(message);

      // Show alert to user
      Alert.alert(
        'Unable to Complete',
        message,
        [
          {
            text: friendlyError.shouldRetry ? 'Try Again' : 'OK',
            onPress: () => setLastError(null),
          },
        ],
        { cancelable: false }
      );

      // Log the actual error internally
      logError(error, context);
    },
    []
  );

  const logError = useCallback((error: any, context?: string) => {
    // Sanitize error for logging
    const sanitized = sanitizeErrorForLogging(error);
    
    // Determine log level based on error type
    const friendlyError = toUserFriendlyError(error, context);
    const silentErrorTypes = ['network', 'offline', 'timeout', 'authentication'];
    
    // Log to console in development
    if (__DEV__) {
      if (silentErrorTypes.includes(friendlyError.category)) {
        // Use debug level for non-critical errors
        console.debug(`[${context || 'Error'}]`, sanitized);
      } else {
        // Use error level for critical errors
        console.error(`[${context || 'Error'}]`, sanitized);
      }
    }
    
    // TODO: Send to external logging service (Sentry, LogRocket, etc.)
    // This should NEVER include the original error details, only sanitized info
  }, []);

  const showMessage = useCallback((message: string, title: string = 'Notice') => {
    setLastError(message);
    Alert.alert(title, message, [
      {
        text: 'OK',
        onPress: () => setLastError(null),
      },
    ]);
  }, []);

  const clearError = useCallback(() => {
    setLastError(null);
  }, []);

  return (
    <ErrorContext.Provider
      value={{
        showError,
        logError,
        showMessage,
        clearError,
      }}
    >
      {children}
    </ErrorContext.Provider>
  );
}

export function useError(): ErrorContextType {
  const context = useContext(ErrorContext);
  if (!context) {
    throw new Error('useError must be used within ErrorProvider');
  }
  return context;
}
