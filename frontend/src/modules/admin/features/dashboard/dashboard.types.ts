export interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  totalHolders: number;
  totalVerifiers: number;
  totalIssuers: number;
  totalAdmins: number;
  totalOrganizations: number;
  recentActivity: AuditLogEntry[];
}

export interface AuditLogEntry {
  id: string;
  action_type: string;
  actor_email: string;
  timestamp: string;
  details?: any;
}

export interface MetricCardProps {
  label: string;
  value: string;
  icon: any;
  trend: string;
  color: string;
  accent: string;
  link: string;
}
