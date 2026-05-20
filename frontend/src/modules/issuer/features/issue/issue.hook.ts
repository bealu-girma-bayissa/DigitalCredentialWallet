import { useState } from 'react';
import { issueApi } from './issue.api';
import { IssueCredentialPayload, IssueCredentialResponse } from './issue.types';
import { toast } from 'sonner';

export function useIssueCredential() {
  const [isIssuing, setIsIssuing] = useState(false);
  const [issuedCredential, setIssuedCredential] = useState<IssueCredentialResponse | null>(null);

  const issueCredential = async (payload: IssueCredentialPayload) => {
    setIsIssuing(true);
    try {
      const result = await issueApi.issueCredential(payload);
      setIssuedCredential(result);
      toast.success('Credential issued successfully!');
      return result;
    } catch (error: any) {
      let errorMessage = error.response?.data?.detail || error.message || 'Failed to issue credential';
      if (error.response?.status === 400 && typeof error.response?.data === 'object') {
        const errorData = error.response.data;
        console.error("400 Bad Request Payload Data: ", errorData);
        if (errorData.non_field_errors) {
            errorMessage = Array.isArray(errorData.non_field_errors) ? errorData.non_field_errors.join(', ') : errorData.non_field_errors;
        } else if (Object.keys(errorData).length > 0 && !errorData.detail) {
            errorMessage = Object.entries(errorData)
                .map(([field, errors]) => `${field}: ${Array.isArray(errors) ? errors.join(', ') : errors}`)
                .join(' | ');
        }
      }
      toast.error(errorMessage);
      throw error;
    } finally {
      setIsIssuing(false);
    }
  };

  const reset = () => {
    setIssuedCredential(null);
  };

  return {
    isIssuing,
    issuedCredential,
    issueCredential,
    reset,
  };
}
