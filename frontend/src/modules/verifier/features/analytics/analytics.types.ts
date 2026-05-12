/**
 * Verification Analytics Types
 */

export interface VerificationSummary {
  totalVerifications: number;
  successfulVerifications: number;
  failedVerifications: number;
  successRate: number;
  averageProcessingTime: string;
  uniqueHolders: number;
  uniqueVerifiers: number;
  topCredentialTypes: Array<{
    type: string;
    count: number;
    percentage: number;
  }>;
  topVerifiers: Array<{
    id: string;
    name: string;
    verifications: number;
    successRate: number;
  }>;
}

export interface VerificationTrend {
  date: string;
  total: number;
  successful: number;
  failed: number;
}

export interface AnalyticsFilters {
  dateFrom?: string;
  dateTo?: string;
  credentialTypeId?: string;
  verifierId?: string;
}