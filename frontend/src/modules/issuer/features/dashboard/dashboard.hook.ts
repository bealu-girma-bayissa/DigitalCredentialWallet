import { useState, useEffect } from 'react';
import { dashboardApi } from './dashboard.api';
import { DashboardStats } from './dashboard.types';
import { toast } from 'sonner';

export function useDashboard(organizationId?: string) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboardData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await dashboardApi.getDashboardStats(organizationId);
      setStats(data);
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to load dashboard data';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [organizationId]);

  return {
    stats,
    isLoading,
    error,
    reload: loadDashboardData,
  };
}
