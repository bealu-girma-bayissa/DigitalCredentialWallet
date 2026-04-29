import { useState, useEffect } from 'react';
import { organizationsApi } from './organizations.api';
import { Organization, OrganizationType, OrganizationMember } from './organizations.types';
import { toast } from 'sonner';

export function useOrganizations() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadOrganizations = async (isActive?: boolean) => {
    setIsLoading(true);
    try {
      const orgsRes = await organizationsApi.listOrganizations(1, 100, isActive);
      setOrganizations(orgsRes.results || orgsRes.organizations || orgsRes || []);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load organizations');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOrganizations();
  }, []);

  return {
    organizations,
    isLoading,
    reload: loadOrganizations,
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
