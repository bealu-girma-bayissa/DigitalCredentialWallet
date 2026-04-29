export interface AuditLog {
  id: string;
  actor: string;
  actor_email: string;
  action_type: string;
  target_table: string;
  target_id: string;
  metadata: Record<string, unknown>;
  ip_address: string | null;
  timestamp: string;
}

export interface AuditLogFilters {
  actor_id?: string;
  action_type?: string;
  target_table?: string;
}
