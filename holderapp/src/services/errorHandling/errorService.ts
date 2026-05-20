/**
 * Error Handling Service
 *
 * Centralizes error handling and provides user-friendly error messages.
 * Prevents exposing raw backend errors to users while maintaining
 * detailed logs for debugging.
 */
import { ApiError } from '../api/client';

export enum ErrorType {
  NETWORK = 'network',
  AUTH = 'auth',
  TOKEN_EXPIRED = 'token_expired',
  VALIDATION = 'validation',
  SERVER = 'server',
  OFFLINE = 'offline',
  SYNC = 'sync',
  UNKNOWN = 'unknown',
}

export interface UserFriendlyError {
  type: ErrorType;
  title: string;
  message: string;
  technicalDetails?: string;
  suggestAction?: string;
  isRetryable: boolean;
  retryAfter?: number; // seconds to wait before retry (for rate limiting)
}

/**
 * Maps backend errors to user-friendly messages
 */
export class ErrorService {
  /**
   * Convert any error to a user-friendly format
   */
  static toUserFriendlyError(error: unknown, context?: string): UserFriendlyError {
    // Log technical details for debugging
    console.debug(`[ErrorService] ${context || 'Error occurred'}:`, error);

    // Handle ApiError from our client
    if (error instanceof ApiError) {
      return this.mapApiError(error, context);
    }

    // Handle known error patterns
    if (error instanceof Error) {
      const message = error.message;
      const status = (error as any).status;
      const isAuthError = (error as any).isAuthError;

      // Check for auth required error (including AUTH_REQUIRED message)
      if (message === 'AUTH_REQUIRED' || isAuthError || status === 401) {
        return {
          type: ErrorType.AUTH,
          title: 'Authentication Required',
          message: 'Please log in to continue.',
          technicalDetails: message,
          suggestAction: 'Sign in with your credentials.',
          isRetryable: false,
        };
      }

      // Check for session expiry pattern (used in holderAuth)
      if (message.includes('SESSION_EXPIRED:')) {
        return {
          type: ErrorType.TOKEN_EXPIRED,
          title: 'Session Expired',
          message: 'Your session has expired. Please register this device again to continue using your wallet.',
          technicalDetails: message,
          suggestAction: 'Go to Settings and delete your wallet, then register again with your National ID.',
          isRetryable: false,
        };
      }

      // Check for offline errors
      if (message.includes('offline') || message.includes('Offline')) {
        return {
          type: ErrorType.OFFLINE,
          title: 'You\'re Offline',
          message: 'Please check your internet connection and try again.',
          technicalDetails: message,
          suggestAction: 'Connect to Wi-Fi or mobile data.',
          isRetryable: true,
        };
      }

      // Check for network errors
      if (message.includes('Network') || message.includes('Failed to fetch') || message.includes('Connection failed')) {
        return {
          type: ErrorType.NETWORK,
          title: 'Connection Issue',
          message: 'Unable to connect to the server. Please check your internet connection.',
          technicalDetails: message,
          suggestAction: 'Try again when you have a stable connection.',
          isRetryable: true,
        };
      }

      // Generic error
      return {
        type: ErrorType.UNKNOWN,
        title: 'Something Went Wrong',
        message: this.cleanErrorMessage(message),
        technicalDetails: message,
        suggestAction: 'Please try again or contact support if the problem persists.',
        isRetryable: true,
      };
    }

    // Unknown error type
    return {
      type: ErrorType.UNKNOWN,
      title: 'Unexpected Error',
      message: 'An unexpected error occurred. Please try again.',
      technicalDetails: String(error),
      suggestAction: 'Restart the app if the issue continues.',
      isRetryable: true,
    };
  }

  /**
   * Map API error based on status code and response
   */
  private static mapApiError(error: ApiError, context?: string): UserFriendlyError {
    const { status, body } = error;
    const errorCode = body && typeof body === 'object' && 'error_code' in body
      ? String((body as Record<string, unknown>).error_code ?? '')
      : '';

    if (errorCode === 'ACCOUNT_EXISTS_NEED_PHONE') {
      return {
        type: ErrorType.VALIDATION,
        title: 'Account Found',
        message: 'This National ID is already registered. Please provide your phone number for verification.',
        technicalDetails: `Status ${status}: ${body?.error || body?.detail || 'Account exists'}`,
        suggestAction: 'Enter your registered phone number to recover your account.',
        isRetryable: true,
      };
    }

    if (errorCode === 'PHONE_MISMATCH') {
      return {
        type: ErrorType.AUTH,
        title: 'Phone Verification Failed',
        message: 'The phone number provided does not match our records.',
        technicalDetails: `Status ${status}: ${body?.error || body?.detail || 'Phone mismatch'}`,
        suggestAction: 'Verify your registered phone number and try again.',
        isRetryable: true,
      };
    }

    if (errorCode === 'NID_SERVICE_ERROR') {
      return {
        type: ErrorType.SERVER,
        title: 'National ID Service Error',
        message: 'We could not verify your National ID right now. Please try again shortly.',
        technicalDetails: `Status ${status}: ${body?.error || body?.detail || 'NID service error'}`,
        suggestAction: 'Retry in a moment. If this continues, contact support.',
        isRetryable: true,
      };
    }

    if (errorCode === 'VALIDATION_ERROR') {
      return {
        type: ErrorType.VALIDATION,
        title: 'Invalid Input',
        message: body?.error || body?.detail || 'Please check your input and try again.',
        technicalDetails: `Status ${status}`,
        suggestAction: 'Correct the input and retry.',
        isRetryable: true,
      };
    }

    // 401 Unauthorized - Token issues
    if (status === 401) {
      // Check if it's specifically a refresh token issue
      const errorMsg = body?.detail || body?.error || 'Authentication required';
      if (errorMsg.toLowerCase().includes('refresh') || errorMsg.toLowerCase().includes('token')) {
        return {
          type: ErrorType.TOKEN_EXPIRED,
          title: 'Session Expired',
          message: 'Your session has expired. Please register this device again to continue using your wallet.',
          technicalDetails: `Status ${status}: ${errorMsg}`,
          suggestAction: 'Go to Settings and delete your wallet, then register again with your National ID.',
          isRetryable: false,
        };
      }

      return {
        type: ErrorType.AUTH,
        title: 'Authentication Required',
        message: 'Please log in to continue.',
        technicalDetails: `Status ${status}: ${errorMsg}`,
        suggestAction: 'Sign in with your credentials.',
        isRetryable: false,
      };
    }

    // 403 Forbidden - Permission denied
    if (status === 403) {
      return {
        type: ErrorType.AUTH,
        title: 'Access Denied',
        message: 'You don\'t have permission to perform this action.',
        technicalDetails: `Status ${status}: ${body?.detail || 'Forbidden'}`,
        suggestAction: 'Contact support if you believe this is an error.',
        isRetryable: false,
      };
    }

    // 404 Not Found
    if (status === 404) {
      return {
        type: ErrorType.SERVER,
        title: 'Not Found',
        message: 'The requested resource could not be found.',
        technicalDetails: `Status ${status}: ${body?.detail || 'Not found'}`,
        suggestAction: 'Check the information and try again.',
        isRetryable: true,
      };
    }

    // 422 Validation error
    if (status === 422) {
      const validationErrors = body?.errors;
      let message = 'Invalid data provided.';
      if (validationErrors) {
        if (Array.isArray(validationErrors)) {
          message = validationErrors.map((e: any) => e.message || String(e)).join(', ');
        } else if (typeof validationErrors === 'object') {
          message = Object.values(validationErrors)
            .map((v: any) => Array.isArray(v) ? v.join(', ') : String(v))
            .join(', ');
        }
      }
      return {
        type: ErrorType.VALIDATION,
        title: 'Validation Error',
        message: this.cleanValidationMessage(message),
        technicalDetails: `Status ${status}: ${JSON.stringify(body)}`,
        suggestAction: 'Please correct the highlighted fields.',
        isRetryable: true,
      };
    }

    // 429 Too Many Requests
    if (status === 429) {
      return {
        type: ErrorType.SERVER,
        title: 'Too Many Requests',
        message: 'You\'ve made too many requests. Please wait a moment and try again.',
        technicalDetails: `Status ${status}: ${body?.detail || 'Rate limited'}`,
        suggestAction: 'Wait a few seconds before retrying.',
        isRetryable: true,
        retryAfter: 60, // seconds
      };
    }

    // 5xx Server errors
    if (status >= 500) {
      return {
        type: ErrorType.SERVER,
        title: 'Server Error',
        message: 'The server encountered an issue. Please try again later.',
        technicalDetails: `Status ${status}: ${body?.detail || 'Server error'}`,
        suggestAction: 'Try again in a few minutes or contact support.',
        isRetryable: true,
      };
    }

    // Generic HTTP error
    return {
      type: ErrorType.SERVER,
      title: 'Request Failed',
      message: body?.detail || body?.error || error.message || 'Request failed',
      technicalDetails: `Status ${status}`,
      suggestAction: 'Please try again.',
      isRetryable: true,
    };
  }

  /**
   * Clean error message to be user-friendly
   */
  private static cleanErrorMessage(message: string): string {
    // Check for Connection failed message
    if (message.includes('Connection failed') || message.includes('server might be unreachable')) {
       return 'Unable to reach the server. Please check your internet or try again later.';
    }

    // Remove technical prefixes
    let cleaned = message
      .replace(/^(?:Error|Failed|Network request failed):\s*/i, '')
      .replace(/^Request failed\.?\s*/i, '')
      .trim();

    // Capitalize first letter
    if (cleaned.length > 0) {
      cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    }

    return cleaned || 'An error occurred. Please try again.';
  }

  /**
   * Clean validation error messages
   */
  private static cleanValidationMessage(message: string): string {
    // Replace field names with more friendly language
    return message
      .replace(/_/g, ' ')
      .replace(/\b\w+/g, (word) => 
        word.charAt(0).toUpperCase() + word.slice(1)
      );
  }

  /**
   * Get friendly message for offline state
   */
  static getOfflineMessage(): UserFriendlyError {
    return {
      type: ErrorType.OFFLINE,
      title: 'You\'re Offline',
      message: 'You are currently offline. Some features may be unavailable.',
      suggestAction: 'Connect to the internet to sync your data.',
      isRetryable: true,
    };
  }

  /**
   * Get friendly message for sync errors
   */
  static getSyncErrorMessage(details?: string): UserFriendlyError {
    return {
      type: ErrorType.SYNC,
      title: 'Sync Issue',
      message: 'There was a problem syncing your data.',
      technicalDetails: details,
      suggestAction: 'We\'ll retry automatically when you\'re back online.',
      isRetryable: true,
    };
  }

  /**
   * Check if error indicates session expiry
   */
  static isSessionExpired(error: unknown): boolean {
    if (error instanceof ApiError) {
      return error.status === 401;
    }
    if (error instanceof Error) {
      return error.message.includes('SESSION_EXPIRED') || 
             error.message.includes('session has expired');
    }
    return false;
  }

  /**
   * Check if error indicates offline state
   */
  static isOfflineError(error: unknown): boolean {
    if (error instanceof ApiError) {
      return error.status === -1; // Our custom offline status
    }
    if (error instanceof Error) {
      return error.message.toLowerCase().includes('offline') ||
             error.message.toLowerCase().includes('network request failed') ||
             error.message.toLowerCase().includes('failed to fetch');
    }
    return false;
  }
}
