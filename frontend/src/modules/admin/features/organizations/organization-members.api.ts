import { baseClient } from '@/core/api/baseClient';
import { OrganizationMember } from './organizations.types';

export interface AddMemberPayload {
  user_email: string;
  role: 'verifier_staff' | 'issuer_staff' | 'manager';
}

export interface UpdateMemberPayload {
  role?: string;
}

class OrganizationMembersApi {
  /** Members are included on the admin detail endpoint. */
  async listMembers(orgId: string) {
    const response = await baseClient.get(`/organizations/admin/organizations/${orgId}/detail/`);
    return (response.data?.members || []) as OrganizationMember[];
  }

  async addMember(orgId: string, data: AddMemberPayload) {
    const response = await baseClient.post(`/organizations/admin/organizations/${orgId}/members/`, data);
    return response.data as OrganizationMember;
  }

  async updateMember(orgId: string, memberId: string, data: UpdateMemberPayload) {
    const response = await baseClient.patch(
      `/organizations/admin/organizations/${orgId}/members/${memberId}/`,
      { role: data.role },
    );
    return response.data as OrganizationMember;
  }

  async removeMember(orgId: string, memberId: string) {
    await baseClient.delete(`/organizations/admin/organizations/${orgId}/members/${memberId}/`);
  }
}

export const organizationMembersApi = new OrganizationMembersApi();
