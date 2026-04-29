/**
 * Verification History Page
 * 
 * Professional verification history and pending requests management
 * Track all verification requests and access history
 */

import React from 'react';
import {
  useVerificationHistory,
  usePendingVerificationRequests,
  useApproveVerificationRequest,
  useRejectVerificationRequest,
  useRequestManager,
} from '@/modules/holder';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CheckCircle, XCircle, Clock, AlertCircle, Eye, Lock, TrendingUp, BarChart3 } from 'lucide-react';

export const VerificationHistoryPage: React.FC = () => {
  const { data: history = [], isLoading: historyLoading } =
    useVerificationHistory();
  const { data: pendingRequests = [], isLoading: requestsLoading } =
    usePendingVerificationRequests();
  const { requestHistory = [], isLoadingHistory } = useRequestManager();
  const { mutate: approveRequest } = useApproveVerificationRequest();
  const { mutate: rejectRequest } = useRejectVerificationRequest();

  // Get approved credential requests
  const approvedRequests = requestHistory.filter(r => r.status === 'approved');
  const pendingCredentialRequests = requestHistory.filter(r => r.status === 'pending');

  if (historyLoading || requestsLoading || isLoadingHistory) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-gray-500 text-center">
          <div className="animate-spin mb-3">⏳</div>
          <p>Loading verification data...</p>
        </div>
      </div>
    );
  }

  const verifiedCount = history.filter(h => h.status === 'verified').length;
  const failedCount = history.filter(h => h.status === 'failed').length;

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="space-y-2">
        <h1 className="text-4xl font-bold text-gray-900">Verification History</h1>
        <p className="text-gray-600">
          Track all verification requests and access history for your credentials.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100/50 border border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-semibold uppercase">Total Requests</p>
                <p className="text-3xl font-bold text-blue-900 mt-2">{pendingRequests.length + history.length}</p>
              </div>
              <div className="text-4xl text-blue-200">📋</div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100/50 border border-green-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-semibold uppercase">Verified</p>
                <p className="text-3xl font-bold text-green-900 mt-2">{verifiedCount}</p>
              </div>
              <div className="text-4xl text-green-200">✅</div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-red-100/50 border border-red-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-600 font-semibold uppercase">Failed</p>
                <p className="text-3xl font-bold text-red-900 mt-2">{failedCount}</p>
              </div>
              <div className="text-4xl text-red-200">❌</div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100/50 border border-purple-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-semibold uppercase">Pending</p>
                <p className="text-3xl font-bold text-purple-900 mt-2">{pendingRequests.length}</p>
              </div>
              <div className="text-4xl text-purple-200">⏳</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue={pendingCredentialRequests.length > 0 ? 'pending' : 'approved'} className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-gray-100 p-1 rounded-lg">
          <TabsTrigger value="pending" className="gap-2 data-[state=active]:bg-white data-[state=active]:text-[#2EC4B6]">
            <Clock className="w-4 h-4" />
            Pending ({pendingCredentialRequests.length})
          </TabsTrigger>
          <TabsTrigger value="approved" className="gap-2 data-[state=active]:bg-white data-[state=active]:text-[#2EC4B6]">
            <CheckCircle className="w-4 h-4" />
            Approved ({approvedRequests.length})
          </TabsTrigger>
          <TabsTrigger value="history" className="gap-2 data-[state=active]:bg-white data-[state=active]:text-[#2EC4B6]">
            <Eye className="w-4 h-4" />
            History ({history.length})
          </TabsTrigger>
        </TabsList>

        {/* Pending Requests Tab */}
        <TabsContent value="pending" className="space-y-4 mt-6">
          {pendingCredentialRequests.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingCredentialRequests.map((request) => (
                <Card key={request.id} className="border-l-4 border-l-[#2EC4B6] hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <CardTitle className="text-base flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 text-[#2EC4B6]" />
                          {request.organization_name || 'Unknown Organization'}
                        </CardTitle>
                        <p className="text-sm text-gray-600 mt-1">
                          Credential Request
                        </p>
                      </div>
                      <Badge className="bg-blue-100 text-blue-800 font-semibold">Pending</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Requested credentials */}
                    <div>
                      <p className="text-sm font-semibold text-gray-700 mb-2 uppercase">Requested Credentials:</p>
                      <div className="flex flex-wrap gap-2">
                        {(request.credential_types || []).map((type) => (
                          <Badge key={type} variant="outline" className="text-xs bg-gray-50">
                            {type}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Purpose if available */}
                    {request.purpose && (
                      <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-xs font-semibold text-blue-600 uppercase mb-1">Purpose:</p>
                        <p className="text-sm text-blue-900">{request.purpose}</p>
                      </div>
                    )}

                    {/* Dates */}
                    <div className="space-y-2 text-sm text-gray-600 border-t pt-3">
                      <div className="flex justify-between">
                        <span className="font-medium">Requested:</span>
                        <span>{new Date(request.created_at).toLocaleDateString()}</span>
                      </div>
                      {request.expires_at && (
                        <div className="flex justify-between">
                          <span className="font-medium">Expires:</span>
                          <span>{new Date(request.expires_at).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="flex gap-2 pt-3 border-t">
                      <Button
                        size="sm"
                        onClick={() =>
                          approveRequest({
                            requestId: request.id,
                            credentialIds: [],
                          })
                        }
                        className="flex-1 bg-[#2EC4B6] hover:bg-[#1ABC9C] gap-1 font-semibold"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          rejectRequest({
                            requestId: request.id,
                          })
                        }
                        className="flex-1 border-red-300 text-red-600 hover:bg-red-50 gap-1 font-semibold"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border-2 border-dashed border-gray-300">
              <CardContent className="py-16 text-center">
                <Clock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 font-medium">No pending requests</p>
                <p className="text-sm text-gray-400 mt-1">All credential requests have been processed</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Approved Requests Tab */}
        <TabsContent value="approved" className="space-y-4 mt-6">
          {approvedRequests.length > 0 ? (
            <div className="space-y-3">
              {approvedRequests.map((request) => (
                <Card key={request.id} className="border-l-4 border-l-green-500 bg-green-50">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 flex-1">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <p className="font-semibold text-gray-900">
                              {request.organization_name || 'Unknown Organization'}
                            </p>
                            <Badge className="bg-green-100 text-green-800">
                              Approved
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600">
                            Credentials: <span className="font-medium">{(request.credential_types || []).join(', ')}</span>
                          </p>
                          {request.purpose && (
                            <p className="text-sm text-gray-600 mt-1">
                              Purpose: <span className="font-medium">{request.purpose}</span>
                            </p>
                          )}
                          <p className="text-xs text-gray-500 mt-2">
                            Approved on {new Date(request.updated_at || request.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <Lock className="w-5 h-5 text-gray-400 flex-shrink-0" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border-2 border-dashed border-gray-300">
              <CardContent className="py-16 text-center">
                <CheckCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 font-medium">No approved requests</p>
                <p className="text-sm text-gray-400 mt-1">Approved credential requests will appear here</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history" className="space-y-4 mt-6">
          {history.length > 0 ? (
            <div className="space-y-3">
              {history.map((entry) => {
                const statusColors: Record<string, { bg: string; text: string; badge: string; icon: React.ReactNode }> = {
                  verified: {
                    bg: 'bg-green-50',
                    text: 'text-green-900',
                    badge: 'bg-green-100 text-green-800',
                    icon: <CheckCircle className="w-5 h-5 text-green-600" />,
                  },
                  failed: {
                    bg: 'bg-red-50',
                    text: 'text-red-900',
                    badge: 'bg-red-100 text-red-800',
                    icon: <XCircle className="w-5 h-5 text-red-600" />,
                  },
                  pending: {
                    bg: 'bg-yellow-50',
                    text: 'text-yellow-900',
                    badge: 'bg-yellow-100 text-yellow-800',
                    icon: <Clock className="w-5 h-5 text-yellow-600" />,
                  },
                };

                const colors = statusColors[entry.status] || statusColors.pending;

                return (
                  <Card key={entry.id} className={`border-l-4 border-l-[#2EC4B6] ${colors.bg}`}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3 flex-1">
                          {colors.icon}
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <p className="font-semibold text-gray-900">
                                {entry.credential.type}
                              </p>
                              <Badge className={colors.badge}>
                                {entry.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600">
                              Verified by: <span className="font-medium">{entry.verifier.name}</span>
                            </p>
                            {entry.purpose && (
                              <p className="text-sm text-gray-600 mt-1">
                                Purpose: <span className="font-medium">{entry.purpose}</span>
                              </p>
                            )}
                            <p className="text-xs text-gray-500 mt-2">
                              {new Date(entry.verifiedAt).toLocaleDateString()} at {new Date(entry.verifiedAt).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                        <Lock className="w-5 h-5 text-gray-400 flex-shrink-0" />
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="border-2 border-dashed border-gray-300">
              <CardContent className="py-16 text-center">
                <Eye className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 font-medium">No verification history</p>
                <p className="text-sm text-gray-400 mt-1">Your verification history will appear here</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};
