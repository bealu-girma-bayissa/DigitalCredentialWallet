import { baseClient } from '@/core/api';

export interface Organization {
    id: string;
    name: string;
    organization_type: string;
    organization_did?: string;
    is_active: boolean;
    created_at: string;
}

export interface IssuerAccreditation {
    id: string;
    organization_id: string;
    organization_name?: string;
    status: 'pending' | 'approved' | 'rejected' | string;
    created_at: string;
    approved_at?: string;
}

export interface CredentialTypeAuthorization {
    id: string;
    organization_id: string;
    credential_type_id: string;
    credential_type_name?: string;
    status: 'pending' | 'approved' | 'rejected' | string;
    created_at: string;
}

export class ManagementApi {
    /**
     * List organizations
     */
    async listOrganizations(page: number = 1, pageSize: number = 50): Promise<{ organizations: Organization[]; hasMore: boolean; total?: number }> {
        try {
            const response = await baseClient.get<any>(
                `/organizations/?page=${page}&page_size=${pageSize}`
            );
            const data = response.data;

            if (data && typeof data === 'object') {
                if ('results' in data && Array.isArray(data.results)) {
                    return {
                        organizations: data.results,
                        hasMore: !!data.next,
                        total: data.count,
                    };
                }
                if ('data' in data && Array.isArray(data.data)) {
                    return {
                        organizations: data.data,
                        hasMore: data.has_more || false,
                        total: data.total,
                    };
                }
            }

            if (Array.isArray(data)) {
                return {
                    organizations: data,
                    hasMore: false,
                    total: data.length,
                };
            }

            throw new Error('Invalid response format');
        } catch (error) {
            console.warn('[ManagementApi] Error listing organizations:', error);
            return { organizations: [], hasMore: false };
        }
    }

    /**
     * Create organization
     */
    async createOrganization(data: Partial<Organization>): Promise<Organization> {
        try {
            const response = await baseClient.post<Organization>('/organizations/', data);
            return response.data;
        } catch (error) {
            console.error('[ManagementApi] Error creating organization:', error);
            throw error;
        }
    }

    /**
     * List issuer accreditations
     */
    async listAccreditations(page: number = 1, pageSize: number = 50): Promise<{ accreditations: IssuerAccreditation[]; hasMore: boolean; total?: number }> {
        try {
            const response = await baseClient.get<any>(
                `/trust-registry/accreditations/?page=${page}&page_size=${pageSize}`
            );
            const data = response.data;

            if (data && typeof data === 'object') {
                if ('results' in data && Array.isArray(data.results)) {
                    return {
                        accreditations: data.results,
                        hasMore: !!data.next,
                        total: data.count,
                    };
                }
                if ('data' in data && Array.isArray(data.data)) {
                    return {
                        accreditations: data.data,
                        hasMore: data.has_more || false,
                        total: data.total,
                    };
                }
            }

            if (Array.isArray(data)) {
                return {
                    accreditations: data,
                    hasMore: false,
                    total: data.length,
                };
            }

            throw new Error('Invalid response format');
        } catch (error) {
            console.warn('[ManagementApi] Error listing accreditations:', error);
            return { accreditations: [], hasMore: false };
        }
    }

    /**
     * Approve accreditation
     */
    async approveAccreditation(accreditationId: string): Promise<IssuerAccreditation> {
        try {
            const response = await baseClient.post<IssuerAccreditation>(
                `/trust-registry/accreditations/${accreditationId}/approve/`,
                {}
            );
            return response.data;
        } catch (error) {
            console.error('[ManagementApi] Error approving accreditation:', error);
            throw error;
        }
    }

    /**
     * Reject accreditation
     */
    async rejectAccreditation(accreditationId: string, reason?: string): Promise<IssuerAccreditation> {
        try {
            const response = await baseClient.post<IssuerAccreditation>(
                `/trust-registry/accreditations/${accreditationId}/reject/`,
                { reason }
            );
            return response.data;
        } catch (error) {
            console.error('[ManagementApi] Error rejecting accreditation:', error);
            throw error;
        }
    }

    /**
     * List credential type authorizations
     */
    async listAuthorizations(page: number = 1, pageSize: number = 50): Promise<{ authorizations: CredentialTypeAuthorization[]; hasMore: boolean; total?: number }> {
        try {
            const response = await baseClient.get<any>(
                `/trust-registry/authorizations/?page=${page}&page_size=${pageSize}`
            );
            const data = response.data;

            if (data && typeof data === 'object') {
                if ('results' in data && Array.isArray(data.results)) {
                    return {
                        authorizations: data.results,
                        hasMore: !!data.next,
                        total: data.count,
                    };
                }
                if ('data' in data && Array.isArray(data.data)) {
                    return {
                        authorizations: data.data,
                        hasMore: data.has_more || false,
                        total: data.total,
                    };
                }
            }

            if (Array.isArray(data)) {
                return {
                    authorizations: data,
                    hasMore: false,
                    total: data.length,
                };
            }

            throw new Error('Invalid response format');
        } catch (error) {
            console.warn('[ManagementApi] Error listing authorizations:', error);
            return { authorizations: [], hasMore: false };
        }
    }

    /**
     * Approve authorization
     */
    async approveAuthorization(authorizationId: string): Promise<CredentialTypeAuthorization> {
        try {
            const response = await baseClient.post<CredentialTypeAuthorization>(
                `/trust-registry/authorizations/${authorizationId}/approve/`,
                {}
            );
            return response.data;
        } catch (error) {
            console.error('[ManagementApi] Error approving authorization:', error);
            throw error;
        }
    }

    /**
     * Reject authorization
     */
    async rejectAuthorization(authorizationId: string, reason?: string): Promise<CredentialTypeAuthorization> {
        try {
            const response = await baseClient.post<CredentialTypeAuthorization>(
                `/trust-registry/authorizations/${authorizationId}/reject/`,
                { reason }
            );
            return response.data;
        } catch (error) {
            console.error('[ManagementApi] Error rejecting authorization:', error);
            throw error;
        }
    }
}

export const managementApi = new ManagementApi();
