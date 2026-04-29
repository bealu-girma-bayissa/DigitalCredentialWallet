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
import { CheckCircle, XCircle, Clock, AlertCircle, Eye, Lock, TrendingUp, BarChart3, FileText, Shield, Clipboard, CheckCircle2, AlertTriangle, HourglassIcon } from 'lucide-react';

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
        <h1 className="text-4xl font-bold text-slate-900">Verification History</h1>
        <p className="text-slate-600">
          Track all verification requests and access history for your credentials.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-white border-2 border-indigo-100 hover:shadow-lg transition-all">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-indigo-600 font-semibold uppercase">Total Requests</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{pendingRequests.length + history.length}</p>
              </div>
              <div className="h-14 w-14 rounded-full bg-indigo-100 flex items-center justify-center">
                <Clipboard className="text-indigo-600" size={28} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-2 border-emerald-100 hover:shadow-lg transition-all">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-emerald-600 font-semibold uppercase">Verified</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{verifiedCount}</p>
              </div>
              <div className="h-14 w-14 rounded-full bg-emerald-100 flex items-center justify-center">
                <CheckCircle2 className="text-emerald-600" size={28} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-2 border-rose-100 hover:shadow-lg transition-all">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-rose-600 font-semibold uppercase">Failed</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{failedCount}</p>
              </div>
              <div className="h-14 w-14 rounded-full bg-rose-100 flex items-center justify-center">
                <AlertTriangle className="text-rose-600" size={28} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-2 border-amber-100 hover:shadow-lg transition-all">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-amber-600 font-semibold uppercase">Pending</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{pendingRequests.length}</p>
              </div>
              <div className="h-14 w-14 rounded-full bg-amber-100 flex items-center justify-center">
                <Clock className="text-amber-600" size={28} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue={pendingCredentialRequests.length > 0 ? 'pending' : 'approved'} className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-slate-100 p-1 rounded-lg">
          <TabsTrigger value="pending" className="gap-2 data-[state=active]:bg-white data-[state=active]:text-indigo-600">
            <Clock className="w-4 h-4" />
            Pending ({pendingCredentialRequests.length})
          </TabsTrigger>
          <TabsTrigger value="approved" className="gap-2 data-[state=active]:bg-white data-[state=active]:text-indigo-600">
            <CheckCircle className="w-4 h-4" />
            Approved ({approvedRequests.length})
          </TabsTrigger>
          <TabsTrigger value="history" className="gap-2 data-[state=active]:bg-white data-[state=active]:text-indigo-600">
            <Eye className="w-4 h-4" />
            History ({history.length})
          </TabsTrigger>
        </TabsList>

        {/* Pending Requests Tab */}
        <TabsContent value="pending" className="space-y-4 mt-6">
          {pendingCredentialRequests.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingCredentialRequests.map((request) => (
                <Card key={request.id} className="border-2 border-indigo-100 hover:shadow-lg transition-shadow bg-white">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <CardTitle className="text-base flex items-center gap-2 text-slate-900">
                          <AlertCircle className="w-4 h-4 text-indigo-600" />
                          {request.organization_name || 'Unknown Organization'}
                        </CardTitle>
                        <p className="text-sm text-slate-600 mt-1">
                          Credential Request
                        </p>
                      </div>
                      <Badge className="bg-indigo-100 text-indigo-800 font-semibold">Pending</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Requested credentials */}
                    <div>
                      <p className="text-sm font-semibold text-slate-700 mb-2 uppercase">Requested Credentials:</p>
                      <div className="flex flex-wrap gap-2">
                        {(request.credential_types || []).map((type) => (
                          <Badge key={type} variant="outline" className="text-xs bg-slate-50">
                            {type}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Purpose if available */}
                    {request.purpose && (
                      <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-lg">
                        <p className="text-xs font-semibold text-indigo-600 uppercase mb-1">Purpose:</p>
                        <p className="text-sm text-indigo-900">{request.purpose}</p>
                      </div>
                    )}

                    {/* Dates */}
                    <div className="space-y-2 text-sm text-slate-600 border-t pt-3">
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
                        className="flex-1 bg-indigo-600 hover:bg-indigo-700 gap-1 font-semibold"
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
                        className="flex-1 border-rose-300 text-rose-600 hover:bg-rose-50 gap-1 font-semibold"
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
            <Card className="border-2 border-dashed border-slate-300 bg-white">
              <CardContent className="py-16 text-center">
                <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 font-medium">No pending requests</p>
                <p className="text-sm text-slate-400 mt-1">All credential requests have been processed</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Approved Requests Tab */}
        <TabsContent value="approved" className="space-y-4 mt-6">
          {approvedRequests.length > 0 ? (
            <div className="space-y-3">
              {approvedRequests.map((request) => (
                <Card key={request.id} className="border-2 border-emerald-100 bg-white">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 flex-1">
                        <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <p className="font-semibold text-slate-900">
                              {request.organization_name || 'Unknown Organization'}
                            </p>
                            <Badge className="bg-emerald-100 text-emerald-800">
                              Approved
                            </Badge>
                          </div>
                          <p className="text-sm text-slate-600">
                            Credentials: <span className="font-medium">{(request.credential_types || []).join(', ')}</span>
                          </p>
                          {request.purpose && (
                            <p className="text-sm text-slate-600 mt-1">
                              Purpose: <span className="font-medium">{request.purpose}</span>
                            </p>
                          )}
                          <p className="text-xs text-slate-500 mt-2">
                            Approved on {new Date(request.updated_at || request.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <Lock className="w-5 h-5 text-slate-400 flex-shrink-0" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border-2 border-dashed border-slate-300">
              <CardContent className="py-16 text-center">
                <CheckCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 font-medium">No approved requests</p>
                <p className="text-sm text-slate-400 mt-1">Approved credential requests will appear here</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history" className="space-y-4 mt-6">
          {history.length > 0 ? (
            <div className="space-y-3">
              {history.map((entry) => {
                const statusColors: Record<string, { border: string; badge: string; icon: React.ReactNode }> = {
                  verified: {
                    border: 'border-emerald-100',
                    badge: 'bg-emerald-100 text-emerald-800',
                    icon: <CheckCircle className="w-5 h-5 text-emerald-600" />,
                  },
                  failed: {
                    border: 'border-rose-100',
                    badge: 'bg-rose-100 text-rose-800',
                    icon: <XCircle className="w-5 h-5 text-rose-600" />,
                  },
                  pending: {
                    border: 'border-amber-100',
                    badge: 'bg-amber-100 text-amber-800',
                    icon: <Clock className="w-5 h-5 text-amber-600" />,
                  },
                };

                const colors = statusColors[entry.status] || statusColors.pending;

                return (
                  <Card key={entry.id} className={`border-2 ${colors.border} bg-white`}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3 flex-1">
                          {colors.icon}
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <p className="font-semibold text-slate-900">
                                {entry.credential.type}
                              </p>
                              <Badge className={colors.badge}>
                                {entry.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-slate-600">
                              Verified by: <span className="font-medium">{entry.verifier.name}</span>
                            </p>
                            {entry.purpose && (
                              <p className="text-sm text-slate-600 mt-1">
                                Purpose: <span className="font-medium">{entry.purpose}</span>
                              </p>
                            )}
                            <p className="text-xs text-slate-500 mt-2">
                              {new Date(entry.verifiedAt).toLocaleDateString()} at {new Date(entry.verifiedAt).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                        <Lock className="w-5 h-5 text-slate-400 flex-shrink-0" />
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="border-2 border-dashed border-slate-300">
              <CardContent className="py-16 text-center">
                <Eye className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 font-medium">No verification history</p>
                <p className="text-sm text-slate-400 mt-1">Your verification history will appear here</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};
