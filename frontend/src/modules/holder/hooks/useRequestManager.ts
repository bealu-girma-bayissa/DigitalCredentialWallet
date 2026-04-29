import { useCallback, useState } from 'react';
import {
  useOrganizationTypes,
  useOrganizationsByType,
  useCredentialTypesByOrgType,
  useCreateCredentialRequest,
  useListRequestHistory,
} from '../features/credential-requests';
import type { CredentialRequestPayload } from '../features/credential-requests/credential-requests.types';

interface UseRequestManagerOptions {
  onSuccess?: (message: string) => void;
  onError?: (error: string) => void;
}

export function useRequestManager(options?: UseRequestManagerOptions) {
  const [selectedOrgType, setSelectedOrgType] = useState<string>();
  const [selectedOrg, setSelectedOrg] = useState<string>();
  const [selectedCredType, setSelectedCredType] = useState<string>();

  const { data: orgTypes = [], isLoading: isLoadingTypes } = useOrganizationTypes();
  const { data: organizations = [], isLoading: isLoadingOrgs } = useOrganizationsByType(selectedOrgType);
  const { data: credentialTypes = [], isLoading: isLoadingCredTypes } = useCredentialTypesByOrgType(selectedOrgType);
  const { data: requestHistory = [], isLoading: isLoadingHistory, refetch: refetchHistory } = useListRequestHistory();
  const { mutate: createRequest, isPending: isSubmitting, error } = useCreateCredentialRequest();

  const handleCreateRequest = useCallback(
    (data: CredentialRequestPayload) => {
      createRequest(data, {
        onSuccess: () => {
          options?.onSuccess?.('Credential request submitted successfully');
          refetchHistory();
          // Reset form
          setSelectedOrgType(undefined);
          setSelectedOrg(undefined);
          setSelectedCredType(undefined);
        },
        onError: (err) => {
          options?.onError?.(err.message || 'Failed to submit credential request');
        },
      });
    },
    [createRequest, options, refetchHistory]
  );

  const getPendingRequests = useCallback(() => {
    return requestHistory.filter(r => r.status === 'pending');
  }, [requestHistory]);

  const getApprovedRequests = useCallback(() => {
    return requestHistory.filter(r => r.status === 'approved');
  }, [requestHistory]);

  const getRejectedRequests = useCallback(() => {
    return requestHistory.filter(r => r.status === 'rejected');
  }, [requestHistory]);

  return {
    // Organization Types
    orgTypes,
    isLoadingTypes,
    selectedOrgType,
    setSelectedOrgType,

    // Organizations
    organizations,
    isLoadingOrgs,
    selectedOrg,
    setSelectedOrg,

    // Credential Types
    credentialTypes,
    isLoadingCredTypes,
    selectedCredType,
    setSelectedCredType,

    // Request History
    requestHistory,
    isLoadingHistory,
    refetchHistory,

    // Mutations
    handleCreateRequest,
    isSubmitting,
    error: error?.message,

    // Helpers
    getPendingRequests,
    getApprovedRequests,
    getRejectedRequests,
  };
}
