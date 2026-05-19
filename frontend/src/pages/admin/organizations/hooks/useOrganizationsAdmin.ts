import { useState, useCallback, useEffect } from 'react';
import { toast } from 'sonner';
import { organizationsApi } from '@/modules/admin/features/organizations/organizations.api';
import { Organization } from '@/modules/admin/features/organizations/organizations.types';

export type OrgTabValue = 'all' | 'approved' | 'pending' | 'rejected' | 'suspended';

const TAB_LOADERS: Record<OrgTabValue, () => Promise<Organization[]>> = {
  all: () => organizationsApi.listAllOrganizations(),
  approved: () => organizationsApi.listApprovedOrganizations(),
  pending: () => organizationsApi.listPendingOrganizations(),
  rejected: () => organizationsApi.listRejectedOrganizations(),
  suspended: () => organizationsApi.listSuspendedOrganizations(),
};

export function useOrganizationsAdmin(activeTab: OrgTabValue) {
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await TAB_LOADERS[activeTab]();
      setOrgs(Array.isArray(data) ? data : []);
    } catch {
      toast.error('Failed to load organizations');
      setOrgs([]);
    } finally {
      setIsLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const approve = async (org: Organization, trustLevel: 'low' | 'medium' | 'high' = 'medium') => {
    setIsProcessing(true);
    try {
      await organizationsApi.approveOrganization(org.id, trustLevel);
      toast.success(`${org.name} approved`);
      await loadData();
      return true;
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        'Approve failed';
      toast.error(message);
      return false;
    } finally {
      setIsProcessing(false);
    }
  };

  const reject = async (orgId: string, reason: string) => {
    setIsProcessing(true);
    try {
      await organizationsApi.rejectOrganization(orgId, reason);
      toast.success('Organization rejected');
      await loadData();
      return true;
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        'Reject failed';
      toast.error(message);
      return false;
    } finally {
      setIsProcessing(false);
    }
  };

  const suspend = async (orgId: string, reason: string) => {
    setIsProcessing(true);
    try {
      await organizationsApi.suspendOrganization(orgId, reason);
      toast.success('Organization suspended');
      await loadData();
      return true;
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        'Suspend failed';
      toast.error(message);
      return false;
    } finally {
      setIsProcessing(false);
    }
  };

  const reactivate = async (org: Organization) => {
    setIsProcessing(true);
    try {
      await organizationsApi.reactivateOrganization(org.id);
      toast.success(`${org.name} reactivated for review`);
      await loadData();
      return true;
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        'Reactivate failed';
      toast.error(message);
      return false;
    } finally {
      setIsProcessing(false);
    }
  };

  return {
    orgs,
    isLoading,
    isProcessing,
    loadData,
    approve,
    reject,
    suspend,
    reactivate,
  };
}
