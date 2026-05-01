/**
 * Error Handling Module
 * 
 * Comprehensive error handling system that:
 * - Never exposes technical errors to users
 * - Handles offline/online scenarios gracefully
 * - Manages background sync errors silently
 * - Provides user-friendly messages only
 */

export {
  toUserFriendlyError,
  getContextualMessage,
  shouldShowErrorToUser,
  sanitizeErrorForLogging,
  categorizeError,
  type ErrorCategory,
  type UserFriendlyError,
} from './userFriendlyErrors';

export {
  isOfflineError,
  getOfflineMessage,
  retryWithBackoff,
  handleOfflineOperation,
  OfflineOperationQueue,
  SyncStatusTracker,
  type OfflineErrorHandlerConfig,
  type QueuedOperation,
  type SyncStatus,
} from './offlineErrorHandler';

export {
  backgroundSyncErrorHandler,
  executeBackgroundOperation,
  executeBackgroundOperationWithRetry,
  BackgroundSyncErrorHandler,
  type BackgroundSyncError,
} from './backgroundSyncErrorHandler';
