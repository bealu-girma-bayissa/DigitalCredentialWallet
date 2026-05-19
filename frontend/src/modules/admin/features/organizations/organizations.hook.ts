import { useState, useEffect } from 'react';
import { organizationsApi } from './organizations.api';
import { Organization, OrganizationMember } from './organizations.types';
import { toast } from 'sonner';
import { useAuth } from '@/app/providers/AuthProvider';

export function useOrganizations() {
  const { isAuthenticated } = useAuth();
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const loadOrganizations = async () => {
    setIsLoading(true);
    try {
      const data = await organizationsApi.listAllOrganizations();
      setOrganizations(Array.isArray(data) ? data : []);
    } catch (error: any) {
      console.error('Failed to load organizations:', error);
      toast.error(error.message || 'Failed to load organizations');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadOrganizations();
    }
  }, [isAuthenticated]);

  const filteredOrganizations = statusFilter === 'all'
    ? organizations
    : organizations.filter(o => {
        if (statusFilter === 'submitted') {
          return ['submitted', 'under_review', 'pending'].includes(o.status);
        }
        if (statusFilter === 'draft') {
          return ['draft', 'account_creation', 'org_details', 'use_case', 'authorization'].includes(o.status);
        }
        return o.status === statusFilter;
      });

  const approveOrganization = async (orgId: string, trustLevel: 'low' | 'medium' | 'high' = 'medium') => {
    try {
      await organizationsApi.approveOrganization(orgId, trustLevel);
      toast.success('Organization approved successfully');
      await loadOrganizations();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to approve organization');
      throw error;
    }
  };

  const rejectOrganization = async (orgId: string, reason: string) => {
    try {
      await organizationsApi.rejectOrganization(orgId, reason);
      toast.success('Organization rejected');
      await loadOrganizations();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to reject organization');
      throw error;
    }
  };

  return {
    organizations: filteredOrganizations,
    allOrganizations: organizations,
    isLoading,
    statusFilter,
    setStatusFilter,
    reload: loadOrganizations,
    approveOrganization,
    rejectOrganization,
  };
}

export function useOrganizationMembers(orgId: string | null) {
  const [members, setMembers] = useState<OrganizationMember[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadMembers = async () => {
    if (!orgId) return;
    setIsLoading(true);
    try {
      const data = await organizationsApi.listOrganizationMembers(orgId);
      setMembers(data.members || data.results || data || []);
    } catch (error: any) {
      toast.error('Failed to load members');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (orgId) {
      loadMembers();
    }
  }, [orgId]);

  const addMember = async (userEmail: string, role: 'verifier_staff' | 'issuer_staff' | 'manager') => {
    if (!orgId) return;
    try {
      await organizationsApi.addOrganizationMember(orgId, userEmail, role);
      toast.success('Member added successfully');
      await loadMembers();
    } catch (error: any) {
      toast.error(error.message || 'Failed to add member');
      throw error;
    }
  };

  const removeMember = async (userId: string) => {
    if (!orgId) return;
    try {
      await organizationsApi.removeOrganizationMember(orgId, userId);
      toast.success('Member removed');
      await loadMembers();
    } catch (error: any) {
      toast.error('Failed to remove member');
      throw error;
    }
  };

  return {
    members,
    isLoading,
    reload: loadMembers,
    addMember,
    removeMember,
  };
}
