import { useState, useEffect } from 'react';
import { historyApi } from './history.api';
import { VerificationHistoryItem, VerifiedHolder, HistoryFilters } from './history.types';

export function useVerificationHistory(filters?: HistoryFilters) {
  const [history, setHistory] = useState<VerificationHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);

  const loadHistory = async () => {
    setIsLoading(true);
    try {
      const response = await historyApi.getVerificationHistory(filters);
      // Depending on backend pagination, response might be array or { results: [] }
      setHistory(response.results || response || []);
      setTotalCount(response.count || (Array.isArray(response) ? response.length : 0));
    } catch (error: any) {
      console.error('Load history error:', error);
      const status = error.response?.status;
      if (status === 404) {
        // Endpoint not found or no data
        setHistory([]);
        setTotalCount(0);
      } else {
        // Other errors - still set empty to avoid breaking UI
        setHistory([]);
        setTotalCount(0);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [filters?.status, filters?.credentialType, filters?.dateFrom, filters?.dateTo]);

  return {
    history,
    isLoading,
    totalCount,
    reload: loadHistory,
  };
}

export function useVerifiedHolders() {
  const [holders, setHolders] = useState<VerifiedHolder[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadHolders = async () => {
    setIsLoading(true);
    try {
      const data = await historyApi.getVerifiedHolders();
      setHolders(data);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadHolders();
  }, []);

  return {
    holders,
    isLoading,
    reload: loadHolders,
  };
}

export function useVerificationStats() {
  const [stats, setStats] = useState<{
    total: number;
    success: number;
    failure: number;
    processing: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadStats = async () => {
    setIsLoading(true);
    try {
      const data = await historyApi.getVerificationStats();
      setStats(data);
    } catch (error: any) {
      console.error('Load stats error:', error);
      // Set default stats on error
      setStats({
        total: 0,
        success: 0,
        failure: 0,
        processing: 0,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  return {
    stats,
    isLoading,
    reload: loadStats,
  };
}
