import { baseClient } from '@/core/api/baseClient';
import { IssueCredentialPayload, IssueCredentialResponse } from './issue.types';

export const issueApi = {
  /**
   * Issue a new credential
   * POST /api/issuer/credentials/issue/
   */
  issueCredential: async (payload: IssueCredentialPayload): Promise<IssueCredentialResponse> => {
    const response = await baseClient.post<IssueCredentialResponse>(
      '/issuer/credentials/issue/',
      payload
    );
    return response.data;
  },
};
