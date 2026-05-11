import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { verifierProfileApi, VerifierProfile, VerifierApiKey } from './verifier-profile.api';
import { toast } from 'sonner';

export function useVerifierProfile() {
  return useQuery({
    queryKey: ['verifier-profile'],
    queryFn: () => verifierProfileApi.getProfile(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useUpdateVerifierProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Partial<VerifierProfile>) =>
      verifierProfileApi.updateProfile(data),
    onSuccess: (data) => {
      queryClient.setQueryData(['verifier-profile'], data);
      toast.success('Profile updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update profile');
    },
  });
}

export function useVerifierApiKeys() {
  return useQuery({
    queryKey: ['verifier-api-keys'],
    queryFn: () => verifierProfileApi.getApiKeys(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useCreateApiKey() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => verifierProfileApi.createApiKey(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['verifier-api-keys'] });
      toast.success('API key created successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to create API key');
    },
  });
}

export function useRevokeApiKey() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (keyId: string) => verifierProfileApi.revokeApiKey(keyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['verifier-api-keys'] });
      toast.success('API key revoked successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to revoke API key');
    },
  });
}
