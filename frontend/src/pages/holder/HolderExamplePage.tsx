/**
 * Example Page - Shows how to use all holder module components and hooks
 * This is a reference implementation for building holder pages
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

// Import components
import {
  CredentialsList,
  CredentialDetail,
  CredentialCard,
  CredentialRequestForm,
  ShareCredentialDialog,
  DashboardOverview,
} from '@/modules/holder';

// Import hooks
import { useCredentialManager, useRequestManager } from '@/modules/holder/hooks';

// Import API hooks
import {
  useListHolderCredentials,
  useDashboardStats,
  useRecentActivity,
  useOrganizationTypes,
} from '@/modules/holder';

export const HolderExamplePage: React.FC = () => {
  const navigate = useNavigate();

  // Example 1: Using useCredentialManager hook
  const {
    credentials,
    isLoading,
    handleDelete,
    handleArchive,
    getCredentialStats,
  } = useCredentialManager({
    onSuccess: (msg) => console.log('Success:', msg),
    onError: (err) => console.error('Error:', err),
  });

  // Example 2: Using useRequestManager hook
  const {
    orgTypes,
    organizations,
    credentialTypes,
    selectedOrgType,
    setSelectedOrgType,
    handleCreateRequest,
    isSubmitting,
    error,
  } = useRequestManager({
    onSuccess: (msg) => console.log('Request created:', msg),
    onError: (err) => console.error('Request error:', err),
  });

  // Example 3: Using individual API hooks
  const { data: stats } = useDashboardStats();
  const { data: recentActivity } = useRecentActivity(5);

  const stats_data = getCredentialStats();

  return (
    <div className="space-y-8 p-6">
      <div>
        <h1 className="text-4xl font-bold">Holder Module Examples</h1>
        <p className="text-gray-600 mt-2">
          This page demonstrates how to use all holder module components and hooks
        </p>
      </div>

      <Tabs defaultValue="credentials" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="credentials">Credentials</TabsTrigger>
          <TabsTrigger value="requests">Requests</TabsTrigger>
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="hooks">Hooks</TabsTrigger>
        </TabsList>

        {/* Credentials Tab */}
        <TabsContent value="credentials" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Credentials List Component</CardTitle>
              <CardDescription>
                Shows how to use the CredentialsList component with all features
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CredentialsList
                credentials={credentials}
                isLoading={isLoading}
                onView={(id) => navigate(`/holder/credentials/${id}`)}
                onShare={(id) => navigate(`/holder/shares?credential=${id}`)}
                onDelete={handleDelete}
                onArchive={handleArchive}
                onAddNew={() => navigate('/holder/request-credential')}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Credential Card Component</CardTitle>
              <CardDescription>
                Individual credential card with actions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {credentials.slice(0, 3).map(cred => (
                  <CredentialCard
                    key={cred.credential_id}
                    credential={cred}
                    onView={(id) => console.log('View:', id)}
                    onShare={(id) => console.log('Share:', id)}
                    onDelete={handleDelete}
                    onArchive={handleArchive}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Requests Tab */}
        <TabsContent value="requests" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Credential Request Form</CardTitle>
              <CardDescription>
                Multi-step form for requesting credentials
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CredentialRequestForm
                organizationTypes={orgTypes}
                organizations={organizations}
                credentialTypes={credentialTypes}
                credentialOptions={[]}
                isLoadingTypes={false}
                isLoadingOrgs={false}
                isLoadingCredTypes={false}
                isSubmitting={isSubmitting}
                error={error}
                onOrganizationTypeChange={setSelectedOrgType}
                onOrganizationChange={() => {}}
                onCredentialTypeChange={() => {}}
                onSubmit={handleCreateRequest}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Share Credential Dialog</CardTitle>
              <CardDescription>
                Dialog for sharing credentials with verifiers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ShareCredentialDialog
                open={false}
                onOpenChange={() => {}}
                credentials={credentials.map(c => ({
                  id: c.credential_id,
                  type: c.type,
                  option: c.option,
                }))}
                onSubmit={(data) => console.log('Share:', data)}
              />
              <p className="text-sm text-gray-600 mt-4">
                Click the button below to open the share dialog
              </p>
              <Button className="mt-4">Open Share Dialog</Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Dashboard Tab */}
        <TabsContent value="dashboard" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Dashboard Overview Component</CardTitle>
              <CardDescription>
                Complete dashboard with stats and charts
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DashboardOverview
                stats={stats}
                recentActivity={recentActivity}
                onViewCredentials={() => navigate('/holder/credentials')}
                onViewRequests={() => navigate('/holder/verification-history')}
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Hooks Tab */}
        <TabsContent value="hooks" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>useCredentialManager Hook</CardTitle>
              <CardDescription>
                Custom hook for managing credentials
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-blue-50 rounded">
                  <p className="text-sm text-gray-600">Total</p>
                  <p className="text-2xl font-bold">{stats_data.total}</p>
                </div>
                <div className="p-4 bg-green-50 rounded">
                  <p className="text-sm text-gray-600">Active</p>
                  <p className="text-2xl font-bold">{stats_data.active}</p>
                </div>
                <div className="p-4 bg-red-50 rounded">
                  <p className="text-sm text-gray-600">Expired</p>
                  <p className="text-2xl font-bold">{stats_data.expired}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded">
                  <p className="text-sm text-gray-600">Revoked</p>
                  <p className="text-2xl font-bold">{stats_data.revoked}</p>
                </div>
              </div>

              <div className="mt-6 p-4 bg-gray-50 rounded">
                <h4 className="font-semibold mb-2">Available Methods:</h4>
                <ul className="space-y-1 text-sm">
                  <li>• <code className="bg-gray-200 px-2 py-1 rounded">handleDelete(id)</code> - Delete credential</li>
                  <li>• <code className="bg-gray-200 px-2 py-1 rounded">handleArchive(id)</code> - Archive credential</li>
                  <li>• <code className="bg-gray-200 px-2 py-1 rounded">handleRestore(id)</code> - Restore credential</li>
                  <li>• <code className="bg-gray-200 px-2 py-1 rounded">getCredentialsByStatus(status)</code> - Filter by status</li>
                  <li>• <code className="bg-gray-200 px-2 py-1 rounded">getCredentialStats()</code> - Get statistics</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>useRequestManager Hook</CardTitle>
              <CardDescription>
                Custom hook for managing credential requests
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-gray-50 rounded">
                <h4 className="font-semibold mb-2">Available Methods:</h4>
                <ul className="space-y-1 text-sm">
                  <li>• <code className="bg-gray-200 px-2 py-1 rounded">handleCreateRequest(data)</code> - Create request</li>
                  <li>• <code className="bg-gray-200 px-2 py-1 rounded">getPendingRequests()</code> - Get pending</li>
                  <li>• <code className="bg-gray-200 px-2 py-1 rounded">getApprovedRequests()</code> - Get approved</li>
                  <li>• <code className="bg-gray-200 px-2 py-1 rounded">getRejectedRequests()</code> - Get rejected</li>
                  <li>• <code className="bg-gray-200 px-2 py-1 rounded">setSelectedOrgType(id)</code> - Set org type</li>
                </ul>
              </div>

              <div className="p-4 bg-blue-50 rounded">
                <h4 className="font-semibold mb-2">State Properties:</h4>
                <ul className="space-y-1 text-sm">
                  <li>• <code className="bg-gray-200 px-2 py-1 rounded">orgTypes</code> - Organization types</li>
                  <li>• <code className="bg-gray-200 px-2 py-1 rounded">organizations</code> - Organizations</li>
                  <li>• <code className="bg-gray-200 px-2 py-1 rounded">credentialTypes</code> - Credential types</li>
                  <li>• <code className="bg-gray-200 px-2 py-1 rounded">requestHistory</code> - Request history</li>
                  <li>• <code className="bg-gray-200 px-2 py-1 rounded">isSubmitting</code> - Loading state</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
