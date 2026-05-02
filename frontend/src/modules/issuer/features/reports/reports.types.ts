export interface ReportData {
  period: string;
  totalIssued: number;
  totalRevoked: number;
  totalActive: number;
  byType: Record<string, number>;
  byMonth: Array<{
    month: string;
    issued: number;
    revoked: number;
  }>;
}

export interface ReportFilters {
  startDate?: string;
  endDate?: string;
  credentialType?: string;
  status?: string;
}
