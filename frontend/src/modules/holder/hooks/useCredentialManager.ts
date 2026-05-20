import { useCallback } from 'react';
import {
  useListHolderCredentials,
  useDeleteCredential,
  useArchiveCredential,
  useRestoreCredential,
  useHolderCredential,
} from '../features/credentials';
import type { HolderCredentialSummary, CredentialStatus } from '../features/credentials/credentials.types';

interface UseCredentialManagerOptions {
  onSuccess?: (message: string) => void;
  onError?: (error: string) => void;
}

export function useCredentialManager(options?: UseCredentialManagerOptions) {
  const { data: credentials = [], isLoading, refetch } = useListHolderCredentials();
  const { mutate: deleteCredential, isPending: isDeleting } = useDeleteCredential();
  const { mutate: archiveCredential, isPending: isArchiving } = useArchiveCredential();
  const { mutate: restoreCredential, isPending: isRestoring } = useRestoreCredential();

  const handleDelete = useCallback(
    (id: string) => {
      deleteCredential(id, {
        onSuccess: () => {
          options?.onSuccess?.('Credential deleted successfully');
          refetch();
        },
        onError: (error) => {
          options?.onError?.(error.message || 'Failed to delete credential');
        },
      });
    },
    [deleteCredential, options, refetch]
  );

  const handleArchive = useCallback(
    (id: string) => {
      archiveCredential(id, {
        onSuccess: () => {
          options?.onSuccess?.('Credential archived successfully');
          refetch();
        },
        onError: (error) => {
          options?.onError?.(error.message || 'Failed to archive credential');
        },
      });
    },
    [archiveCredential, options, refetch]
  );

  const handleRestore = useCallback(
    (id: string) => {
      restoreCredential(id, {
        onSuccess: () => {
          options?.onSuccess?.('Credential restored successfully');
          refetch();
        },
        onError: (error) => {
          options?.onError?.(error.message || 'Failed to restore credential');
        },
      });
    },
    [restoreCredential, options, refetch]
  );

  const getCredentialsByStatus = useCallback(
    (status: CredentialStatus): HolderCredentialSummary[] => {
      return credentials.filter(c => c.status === status) as unknown as HolderCredentialSummary[];
    },
    [credentials]
  );

  const getCredentialStats = useCallback(() => {
    return {
      total: credentials.length,
      active: credentials.filter(c => c.status === 'active').length,
      expired: credentials.filter(c => c.status === 'expired').length,
      revoked: credentials.filter(c => c.status === 'revoked').length,
    };
  }, [credentials]);

  return {
    credentials,
    isLoading,
    isDeleting,
    isArchiving,
    isRestoring,
    handleDelete,
    handleArchive,
    handleRestore,
    getCredentialsByStatus,
    getCredentialStats,
    refetch,
  };
}
