import { baseClient } from '@/core/api/baseClient';
import { AuditLogFilters } from './audit-logs.types';

export const auditLogsApi = {
  listAuditLogs: async (page = 1, pageSize = 25, filters?: AuditLogFilters) => {
    const params: any = { page, page_size: pageSize };
    
    if (filters?.action_type) params.action_type = filters.action_type;
    if (filters?.target_table) params.target_table = filters.target_table;
    if (filters?.actor_id) params.actor_id = filters.actor_id;
    
    const response = await baseClient.get('/audit-logs/logs/', { params });
    return response.data;
  },

  getAuditLogDetails: async (logId: string) => {
    const response = await baseClient.get(`/audit-logs/logs/${logId}/`);
    return response.data;
  },

  getUserAuditLogs: async (userId: string, page = 1, pageSize = 25, filters?: AuditLogFilters) => {
    const params: any = { page, page_size: pageSize };
    
    if (filters?.action_type) params.action_type = filters.action_type;
    if (filters?.target_table) params.target_table = filters.target_table;
    
    const response = await baseClient.get(`/audit-logs/logs/users/${userId}/`, { params });
    return response.data;
  },

  getCredentialAuditLogs: async (credentialId: string, page = 1, pageSize = 25, filters?: AuditLogFilters) => {
    const params: any = { page, page_size: pageSize };
    
    if (filters?.action_type) params.action_type = filters.action_type;
    if (filters?.target_table) params.target_table = filters.target_table;
    
    const response = await baseClient.get(`/audit-logs/logs/credentials/${credentialId}/`, { params });
    return response.data;
  },

  getOrganizationAuditLogs: async (orgId: string, page = 1, pageSize = 25, filters?: AuditLogFilters) => {
    const params: any = { page, page_size: pageSize };
    
    if (filters?.action_type) params.action_type = filters.action_type;
    if (filters?.target_table) params.target_table = filters.target_table;
    
    const response = await baseClient.get(`/audit-logs/logs/organizations/${orgId}/`, { params });
    return response.data;
  },

  exportAuditLogs: async (filters?: AuditLogFilters) => {
    const params: any = {};
    if (filters?.action_type) params.action_type = filters.action_type;
    if (filters?.target_table) params.target_table = filters.target_table;
    
    const response = await baseClient.get('/audit-logs/logs/', { 
      params,
      responseType: 'blob'
    });
    return response.data;
  },
};
