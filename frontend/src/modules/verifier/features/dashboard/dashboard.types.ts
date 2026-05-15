export interface DashboardStats {
  total: number;
  success: number;
  failure: number;
  processing: number;
  success_rate: number;
  today_success?: number;
  today_failure?: number;
  today_processing?: number;
}

export interface VerificationTrend {
  date: string;
  success: number;
  failure: number;
  processing: number;
  total: number;
}

export interface VerificationTrendsResponse {
  trends: VerificationTrend[];
}
