import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDashboardStats, useRecentActivity } from '@/modules/holder';
import { DashboardOverview } from '@/modules/holder/features/dashboard/components';

export const DashboardPageNew: React.FC = () => {
  const navigate = useNavigate();
  const { data: stats, isLoading: isLoadingStats } = useDashboardStats();
  const { data: recentActivity, isLoading: isLoadingActivity } = useRecentActivity(10);

  const handleViewCredentials = () => {
    navigate('/holder/credentials');
  };

  const handleViewRequests = () => {
    navigate('/holder/verification-history');
  };

  return (
    <DashboardOverview
      stats={stats}
      recentActivity={recentActivity}
      isLoading={isLoadingStats || isLoadingActivity}
      onViewCredentials={handleViewCredentials}
      onViewRequests={handleViewRequests}
    />
  );
};
