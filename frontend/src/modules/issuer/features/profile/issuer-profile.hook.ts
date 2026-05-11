import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { issuerProfileApi } from './issuer-profile.api';
import type { IssuerProfile, Signatory } from './issuer-profile.api';

const ISSUER_QUERY_KEY = ['issuer'];
const PROFILE_QUERY_KEY = [...ISSUER_QUERY_KEY, 'profile'];

export function useIssuerProfile() {
  return useQuery({
    queryKey: [...PROFILE_QUERY_KEY, 'current'],
    queryFn: () => issuerProfileApi.getProfile(),
    staleTime: 10 * 60 * 1000,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<IssuerProfile>) => issuerProfileApi.updateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
    },
  });
}

export function useSignatories() {
  return useQuery({
    queryKey: [...PROFILE_QUERY_KEY, 'signatories'],
    queryFn: () => issuerProfileApi.listSignatories(),
    staleTime: 10 * 60 * 1000,
  });
}

export function useAddSignatory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      name: string;
      title: string;
      signature_url: string;
      is_primary?: boolean;
    }) => issuerProfileApi.addSignatory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...PROFILE_QUERY_KEY, 'signatories'] });
    },
  });
}

export function useUpdateSignatory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Signatory> }) =>
      issuerProfileApi.updateSignatory(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...PROFILE_QUERY_KEY, 'signatories'] });
    },
  });
}

export function useDeleteSignatory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => issuerProfileApi.deleteSignatory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...PROFILE_QUERY_KEY, 'signatories'] });
    },
  });
}

export function useSetPrimarySignatory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => issuerProfileApi.setPrimarySignatory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...PROFILE_QUERY_KEY, 'signatories'] });
    },
  });
}
