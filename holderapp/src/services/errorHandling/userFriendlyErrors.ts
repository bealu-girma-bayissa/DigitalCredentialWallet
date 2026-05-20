/**
 * User-Friendly Error Messages
 * 
 * Maps technical errors to simple, non-technical messages for end users.
 * Never exposes stack traces, server details, or internal system information.
 */

export type ErrorCategory = 
  | 'network'
  | 'validation'
  | 'authentication'
  | 'authorization'
  | 'notfound'
  | 'conflict'
  | 'server'
  | 'timeout'
  | 'offline'
  | 'unknown';

export interface UserFriendlyError {
  category: ErrorCategory;
  userMessage: string;
  shouldRetry: boolean;
  isOfflineError: boolean;
}

/**
 * User-friendly error messages for different scenarios
 * These are the ONLY messages users should ever see
 */
const USER_MESSAGES: Record<ErrorCategory, string> = {
  network: 'Unable to connect. Please check your internet connection and try again.',
  validation: 'Please check your input and try again.',
  authentication: 'Authentication failed. Please try again.',
  authorization: 'You do not have permission to perform this action.',
  notfound: 'The requested information could not be found.',
  conflict: 'This action conflicts with existing data. Please try again.',
  server: 'Server is temporarily unavailable. Please try again in 5 minutes.',
  timeout: 'The request took too long. This might be due to a poor connection. Please try again.',
  offline: 'No internet connection detected. Some features may be limited.',
  unknown: 'Something unexpected happened. Please restart the app and try again.',
};

/**
 * Maps specific API error details to friendly messages
 */
const API_DETAIL_MAPPINGS: Record<string, string> = {
  'Invalid credentials': 'The National ID or OTP provided is incorrect.',
  'OTP expired': 'Your temporary code has expired. Please request a new one.',
  'Network request failed': 'Network error. Please check your data or Wi-Fi connection.',
  'Failed to fetch': 'Unable to contact server. Please check your connection.',
  'Device already registered': 'This device is already linked to another account.',
  'Access token expired': 'Session timed out. Please authenticate again.',
  'Invalid token': 'Authentication error. Please log out and log back in.',
  'Signature verification failed': 'Security error. Please try again or contact support.',
};

/**
 * Categorize errors based on status codes and error patterns
 */
export function categorizeError(error: any): ErrorCategory {
  // Network errors
  if (!error) return 'unknown';

  const message = String(error?.message || error?.toString() || '').toLowerCase();
  
  // Check for specific device registration/notification errors
  if (message.includes('notification') || message.includes('push token')) {
    console.warn('[ErrorHandling] Notification issue:', message);
    // Usually shouldn't block the user, but we can categorize as server or unknown
  }

  const status = error?.status || error?.statusCode;
  
  // Network/Connectivity errors
  if (
    message.includes('network') ||
    message.includes('timeout') ||
    message.includes('econnrefused') ||
    message.includes('enotfound') ||
    message.includes('offline')
  ) {
    return 'network';
  }
  
  // Timeout errors
  if (
    message.includes('timeout') ||
    message.includes('took too long') ||
    status === 408
  ) {
    return 'timeout';
  }
  
  // HTTP status codes
  if (status === 400 || status === 422) return 'validation';
  if (status === 401) return 'authentication';
  if (status === 403) return 'authorization';
  if (status === 404) return 'notfound';
  if (status === 409) return 'conflict';
  if (status === 500 || status === 502 || status === 503) return 'server';
  
  // Validation errors
  if (
    message.includes('validation') ||
    message.includes('invalid') ||
    message.includes('required')
  ) {
    return 'validation';
  }
  
  // Authentication errors - check for AUTH_REQUIRED message
  if (
    message.includes('auth_required') ||
    message.includes('unauthorized') ||
    message.includes('authentication') ||
    message.includes('invalid credentials')
  ) {
    return 'authentication';
  }
  
  // Authorization errors
  if (
    message.includes('forbidden') ||
    message.includes('permission') ||
    message.includes('not allowed')
  ) {
    return 'authorization';
  }
  
  // Not found errors
  if (
    message.includes('not found') ||
    message.includes('does not exist')
  ) {
    return 'notfound';
  }
  
  // Conflict errors
  if (
    message.includes('conflict') ||
    message.includes('already exists') ||
    message.includes('duplicate')
  ) {
    return 'conflict';
  }
  
  // Server errors
  if (
    message.includes('server') ||
    message.includes('internal error') ||
    message.includes('exception')
  ) {
    return 'server';
  }
  
  return 'unknown';
}

/**
 * Convert any error to a user-friendly error
 * This is the ONLY function that should be used to display errors to users
 */
export function toUserFriendlyError(error: any, context?: string): UserFriendlyError {
  const category = categorizeError(error);
  
  // Try to find a specific mapping in the error message
  const message = String(error?.message || '').toLowerCase();
  let userMessage = USER_MESSAGES[category];

  for (const [pattern, friendly] of Object.entries(API_DETAIL_MAPPINGS)) {
    if (message.includes(pattern.toLowerCase())) {
      userMessage = friendly;
      break;
    }
  }
  
  // Determine if user should retry
  const shouldRetry = 
    category === 'network' ||
    category === 'timeout' ||
    category === 'server';
  
  // Determine if this is an offline error
  const isOfflineError = category === 'network' || category === 'offline';
  
  return {
    category,
    userMessage,
    shouldRetry,
    isOfflineError,
  };
}

/**
 * Get a contextual user message based on the action being performed
 */
export function getContextualMessage(
  category: ErrorCategory,
  action: 'login' | 'register' | 'sync' | 'save' | 'delete' | 'fetch' | 'upload' | 'download'
): string {
  const baseMessage = USER_MESSAGES[category];
  
  // Add context-specific guidance
  const contextMessages: Record<string, string> = {
    login: 'Unable to sign in. Please check your credentials and try again.',
    register: 'Unable to create account. Please check your information and try again.',
    sync: 'Unable to sync data. Your changes will be saved when you reconnect.',
    save: 'Unable to save. Your changes will be saved when you reconnect.',
    delete: 'Unable to delete. Please try again.',
    fetch: 'Unable to load data. Please try again.',
    upload: 'Unable to upload. Please try again.',
    download: 'Unable to download. Please try again.',
  };
  
  // For offline errors, provide specific guidance
  if (category === 'offline' || category === 'network') {
    return contextMessages[action] || baseMessage;
  }
  
  return baseMessage;
}

/**
 * Determine if an error should be shown to the user
 * Some errors should be silent (background sync, auto-refresh, etc.)
 */
export function shouldShowErrorToUser(
  error: any,
  isBackgroundOperation: boolean = false
): boolean {
  // Never show errors for background operations
  if (isBackgroundOperation) {
    return false;
  }
  
  // Show errors for user-initiated actions
  return true;
}

/**
 * Sanitize error for logging (remove sensitive data)
 */
export function sanitizeErrorForLogging(error: any): Record<string, any> {
  return {
    category: categorizeError(error),
    message: String(error?.message || '').substring(0, 200),
    status: error?.status || error?.statusCode,
    timestamp: new Date().toISOString(),
    // Never log sensitive data like tokens, passwords, personal info
  };
}
