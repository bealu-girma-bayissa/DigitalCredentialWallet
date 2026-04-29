export interface DashboardStats {
  totalCredentials: number;
  activeCredentials: number;
  revokedCredentials: number;
  pendingRequests: number;
  recentActivity: ActivityItem[];
}

export interface ActivityItem {
  id: string;
  type: 'issued' | 'revoked' | 'request_approved' | 'request_rejected';
  description: string;
  timestamp: string;
  user?: string;
}
