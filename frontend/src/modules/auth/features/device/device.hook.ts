/**
 * Device Tracking React Query Hooks
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { deviceApi } from './device.api';
import { toast } from 'sonner';

const QUERY_KEYS = {
  devices: ['auth', 'devices'] as const,
};

export function useDevices() {
  return useQuery({
    queryKey: QUERY_KEYS.devices,
    queryFn: () => deviceApi.listDevices(),
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}

export function useRemoveDevice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deviceApi.removeDevice(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.devices });
      toast.success('Device removed');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to remove device');
    },
  });
}

export function useLogoutAllOtherDevices() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => deviceApi.logoutAllOtherDevices(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.devices });
      toast.success('All other devices logged out');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to logout other devices');
    },
  });
}

export function useTrustDevice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deviceApi.trustDevice(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.devices });
      toast.success('Device trusted');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to trust device');
    },
  });
}

export function useUntrustDevice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deviceApi.untrustDevice(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.devices });
      toast.success('Device untrusted');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to untrust device');
    },
  });
}