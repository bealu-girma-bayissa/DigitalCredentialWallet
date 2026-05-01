import { ApiClient } from '../api/client';
import { getApiConfig } from '../api/config';
import type { OrganizationSummary, OrganizationType } from '../api/types';
import { authService } from '../auth';

class OrganizationApi {
    private apiClient: ApiClient;

    constructor() {
        const config = getApiConfig();
        this.apiClient = new ApiClient(config);
    }

    private async getToken(): Promise<string> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        return token;
    }

    /**
     * List all valid organization categories.
     * GET /api/organizations/types/
     */
    async listOrganizationTypes(): Promise<OrganizationType[]> {
        const token = await this.getToken();
        const response = await this.apiClient.get<any>('/organizations/types/', token);
        // Backend returns simple array [{}, {}] based on instructions
        return Array.isArray(response) ? response : (response.results || []);
    }

    /**
     * List organizations, filtered by type.
     * GET /api/organizations/?organization_type_id=<TYPE_ID>
     */
    async listOrganizations(typeId?: string): Promise<OrganizationSummary[]> {
        const token = await this.getToken();
        const path = typeId ? `/organizations/?organization_type_id=${typeId}` : '/organizations/';
        const response = await this.apiClient.get<any>(path, token);
        return Array.isArray(response) ? response : (response.results || []);
    }
}

export const organizationApi = new OrganizationApi();
