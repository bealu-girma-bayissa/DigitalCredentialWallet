import { useState, useEffect } from 'react';
import { dashboardApi } from './dashboard.api';
import { DashboardStats, VerificationTrend } from './dashboard.types';

export function useDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboardData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await dashboardApi.getDashboardStats();
      setStats(data);
    } catch (error: any) {
      setError(error.message || 'Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  return {
    stats,
    isLoading,
    error,
    reload: loadDashboardData,
  };
}

export function useVerificationTrends(days: number = 30) {
  const [trends, setTrends] = useState<VerificationTrend[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadTrends = async () => {
    setIsLoading(true);
    try {
      const data = await dashboardApi.getVerificationTrends(days);
      setTrends(data);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTrends();
  }, [days]);

  return {
    trends,
    isLoading,
    reload: loadTrends,
  };
}
