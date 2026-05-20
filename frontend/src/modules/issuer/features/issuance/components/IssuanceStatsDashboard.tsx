/**
 * Issuance Statistics Dashboard Component
 */

import React from 'react';
import type { IssuanceStats, PerformanceMetrics } from '../template-issuance.api';

interface IssuanceStatsDashboardProps {
  stats?: IssuanceStats | null;
  performanceMetrics?: PerformanceMetrics | null;
  isLoading?: boolean;
}

export const IssuanceStatsDashboard: React.FC<IssuanceStatsDashboardProps> = ({
  stats,
  performanceMetrics,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-lg bg-gray-200" />
        ))}
      </div>
    );
  }

  if (!stats && !performanceMetrics) {
    return (
      <div className="rounded-md bg-gray-50 p-6 text-center">
        <p className="text-sm text-gray-600">No statistics available</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      {stats && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Total Issued */}
          <div className="rounded-lg bg-white p-6 shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Issued</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">{stats.total_issued}</p>
              </div>
              <div className="rounded-full bg-blue-100 p-3">
                <svg className="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Active */}
          <div className="rounded-lg bg-white p-6 shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active</p>
                <p className="mt-2 text-3xl font-bold text-green-600">{stats.active}</p>
              </div>
              <div className="rounded-full bg-green-100 p-3">
                <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>
          </div>

          {/* Revoked */}
          <div className="rounded-lg bg-white p-6 shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Revoked</p>
                <p className="mt-2 text-3xl font-bold text-red-600">{stats.revoked}</p>
              </div>
              <div className="rounded-full bg-red-100 p-3">
                <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
            </div>
          </div>

          {/* Expired */}
          <div className="rounded-lg bg-white p-6 shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Expired</p>
                <p className="mt-2 text-3xl font-bold text-yellow-600">{stats.expired}</p>
              </div>
              <div className="rounded-full bg-yellow-100 p-3">
                <svg className="h-6 w-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Performance Metrics */}
      {performanceMetrics && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Average Per Day */}
          <div className="rounded-lg bg-white p-6 shadow">
            <p className="text-sm font-medium text-gray-600">Average Per Day</p>
            <p className="mt-2 text-2xl font-bold text-gray-900">{performanceMetrics.avg_per_day}</p>
            <p className="mt-1 text-xs text-gray-500">Last 30 days</p>
          </div>

          {/* Peak Day */}
          <div className="rounded-lg bg-white p-6 shadow">
            <p className="text-sm font-medium text-gray-600">Peak Day</p>
            <p className="mt-2 text-2xl font-bold text-gray-900">{performanceMetrics.peak_count}</p>
            <p className="mt-1 text-xs text-gray-500">
              {performanceMetrics.peak_day || 'N/A'}
            </p>
          </div>

          {/* Active Rate */}
          <div className="rounded-lg bg-white p-6 shadow">
            <p className="text-sm font-medium text-gray-600">Active Rate</p>
            <div className="mt-2 flex items-baseline gap-2">
              <p className="text-2xl font-bold text-green-600">{performanceMetrics.active_rate}%</p>
            </div>
            <div className="mt-3 h-2 w-full rounded-full bg-gray-200">
              <div
                className="h-2 rounded-full bg-green-600"
                style={{ width: `${performanceMetrics.active_rate}%` }}
              />
            </div>
          </div>

          {/* Revocation Rate */}
          <div className="rounded-lg bg-white p-6 shadow">
            <p className="text-sm font-medium text-gray-600">Revocation Rate</p>
            <div className="mt-2 flex items-baseline gap-2">
              <p className="text-2xl font-bold text-red-600">{performanceMetrics.revocation_rate}%</p>
            </div>
            <div className="mt-3 h-2 w-full rounded-full bg-gray-200">
              <div
                className="h-2 rounded-full bg-red-600"
                style={{ width: `${performanceMetrics.revocation_rate}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* By Template */}
      {stats?.by_template && Object.keys(stats.by_template).length > 0 && (
        <div className="rounded-lg bg-white p-6 shadow">
          <h3 className="text-lg font-medium text-gray-900">By Template</h3>
          <div className="mt-4 space-y-4">
            {Object.entries(stats.by_template).map(([templateId, templateStats]) => (
              <div key={templateId} className="border-t border-gray-200 pt-4 first:border-t-0 first:pt-0">
                <p className="font-medium text-gray-900">{templateStats.template_name}</p>
                <div className="mt-2 grid grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Total</p>
                    <p className="font-bold text-gray-900">{templateStats.total}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Active</p>
                    <p className="font-bold text-green-600">{templateStats.active}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Revoked</p>
                    <p className="font-bold text-red-600">{templateStats.revoked}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Expired</p>
                    <p className="font-bold text-yellow-600">{templateStats.expired}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
