import { baseClient } from '@/core/api/baseClient';

export interface OrganizationMember {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  role: string;
  status: 'active' | 'inactive';
  joined_at: string;
  permissions: string[];
}

export interface AddMemberPayload {
  user_id: string;
  role: string;
}

export interface UpdateMemberPayload {
  role?: string;
  status?: 'active' | 'inactive';
}

class OrganizationMembersApi {
  async listMembers(orgId: string, page = 1, pageSize = 25) {
    const params = { page, page_size: pageSize };
    const response = await baseClient.get(
      `/organizations/admin/organizations/${orgId}/members/`,
      { params }
    );
    return response.data;
  }

  async getMember(orgId: string, memberId: string) {
    const response = await baseClient.get(
      `/organizations/admin/organizations/${orgId}/members/${memberId}/`
    );
    return response.data;
  }

  async addMember(orgId: string, data: AddMemberPayload) {
    const response = await baseClient.post(
      `/organizations/admin/organizations/${orgId}/members/`,
      data
    );
    return response.data;
  }

  async updateMember(orgId: string, memberId: string, data: UpdateMemberPayload) {
    const response = await baseClient.patch(
      `/organizations/admin/organizations/${orgId}/members/${memberId}/`,
      data
    );
    return response.data;
  }

  async removeMember(orgId: string, memberId: string) {
    await baseClient.delete(
      `/organizations/admin/organizations/${orgId}/members/${memberId}/`
    );
  }

  async bulkAddMembers(orgId: string, members: AddMemberPayload[]) {
    const response = await baseClient.post(
      `/organizations/admin/organizations/${orgId}/members/bulk/`,
      { members }
    );
    return response.data;
  }
}

export const organizationMembersApi = new OrganizationMembersApi();
