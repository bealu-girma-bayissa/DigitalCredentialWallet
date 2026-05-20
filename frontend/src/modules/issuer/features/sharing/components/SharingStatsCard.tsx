/**
 * Sharing Statistics Card for Issuer Portal
 * Displays credential sharing metrics
 */

import React, { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Share2, TrendingUp } from 'lucide-react';
import { useIssuerSharing } from '../sharing.hook';

export const SharingStatsCard: React.FC = () => {
  const { getShareStats, stats, loading, error } = useIssuerSharing();

  useEffect(() => {
    getShareStats();
  }, [getShareStats]);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Share2 size={20} />
            Sharing Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">Loading...</div>
        </CardContent>
      </Card>
    );
  }

  if (error || !stats) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Share2 size={20} />
            Sharing Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-red-600">{error || 'Failed to load statistics'}</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Share2 size={20} />
          Sharing Statistics
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-600">Total Shared</p>
            <p className="text-2xl font-bold">{stats.total_shared}</p>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-600">Active</p>
            <p className="text-2xl font-bold text-green-600">{stats.active_shared}</p>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-600">Revoked</p>
            <p className="text-2xl font-bold text-red-600">{stats.revoked_shared}</p>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-600">Share Rate</p>
            <div className="flex items-center gap-2">
              <p className="text-2xl font-bold">{stats.share_rate.toFixed(1)}%</p>
              <TrendingUp size={16} className="text-blue-600" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
