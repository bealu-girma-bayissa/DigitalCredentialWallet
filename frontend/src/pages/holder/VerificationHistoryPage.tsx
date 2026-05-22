/**
 * Verification History Page
 */

import React from 'react';
import {
  useVerificationHistory,
  usePendingVerificationRequests,
  useRequestManager,
} from '@/modules/holder';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CheckCircle, XCircle, Clock, AlertCircle, Eye, Lock, Clipboard, CheckCircle2, AlertTriangle, History, ShieldCheck } from 'lucide-react';
import { cn } from '@/shared/utils/cn';

export const VerificationHistoryPage: React.FC = () => {
  const { data: history = [], isLoading: historyLoading } = useVerificationHistory();
  const { data: pendingRequests = [], isLoading: requestsLoading } = usePendingVerificationRequests();
  const { requestHistory = [], isLoadingHistory } = useRequestManager();

  const approvedRequests = requestHistory.filter(r => r.status === 'approved');
  const pendingCredentialRequests = requestHistory.filter(r => r.status === 'pending');

  if (historyLoading || requestsLoading || isLoadingHistory) {
    return (
      <div className="flex items-center justify-center py-32 min-h-[70vh] bg-[#F7F5F0]">
        <div className="text-center space-y-6">
          <div className="relative">
            <div className="w-20 h-20 border-t-2 border-[#D4A953] rounded-full animate-spin mx-auto" />
            <div className="absolute inset-0 flex items-center justify-center">
              <History className="w-8 h-8 text-[#D4A953] animate-pulse" />
            </div>
          </div>
          <p className="text-[#7A8580] font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">Loading verification data...</p>
        </div>
      </div>
    );
  }

  const verifiedCount = history.filter(h => h.status === 'verified').length;
  const failedCount = history.filter(h => h.status === 'failed').length;

  return (
    <div className="space-y-8 pb-16 bg-[#F7F5F0] min-h-screen">
      
      {/* Header */}
      <div className="relative bg-white border-b border-[#E2DDD4] overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-[0.02] pointer-events-none rotate-12">
          <History size={280} className="text-[#D4A953]" />
        </div>
        <div className="absolute bottom-0 left-10 p-4 opacity-[0.02] pointer-events-none -rotate-12">
          <ShieldCheck size={180} className="text-[#D4A953]" />
        </div>
        <div className="relative max-w-[1280px] mx-auto px-6 lg:px-10 pt-6 pb-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
            <div className="space-y-3 max-w-3xl flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4A953]/10 border border-[#D4A953]/20 shadow-inner">
                  <History className="w-3.5 h-3.5 text-[#D4A953]" />
                  <span className="text-[9px] font-black text-[#D4A953] uppercase tracking-wider">Verification Logs</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A3A2A]/10 border border-[#1A3A2A]/20">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1A3A2A] animate-pulse" />
                  <span className="text-[9px] font-black text-[#1A3A2A] uppercase tracking-wider">System Online</span>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[#D4A953] text-[10px] font-bold uppercase tracking-widest leading-none">Audit Trail</p>
                <h1 className="text-2xl lg:text-3xl font-extrabold text-[#1A2820] tracking-tight">Verification History</h1>
                <p className="text-[#7A8580] text-xs lg:text-sm font-medium leading-relaxed max-w-xl">
                  Track all verification requests and access history for your credentials.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 -mt-4 relative z-10 space-y-6">
        
        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Requests', val: pendingRequests.length + history.length, icon: Clipboard, accent: 'bg-[#D4A953]/10 text-[#D4A953] border-[#D4A953]/20' },
            { label: 'Verified', val: verifiedCount, icon: CheckCircle2, accent: 'bg-[#1A3A2A]/10 text-[#1A3A2A] border-[#1A3A2A]/20' },
            { label: 'Failed', val: failedCount, icon: AlertTriangle, accent: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
            { label: 'Pending', val: pendingRequests.length, icon: Clock, accent: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
          ].map((stat, i) => (
            <div key={i} className="bg-white border border-[#E2DDD4] rounded-2xl p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-[#D4A953]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none rounded-bl-full" />
              <div className="flex items-center justify-between mb-6">
                <div className={cn("h-12 w-12 rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-110", stat.accent)}>
                  <stat.icon size={22} className="stroke-[2.25]" />
                </div>
              </div>
              <div className="space-y-1 font-poppins">
                <p className="text-4xl font-extrabold text-[#1A2820] tracking-tight">{stat.val}</p>
                <p className="text-[11px] font-bold text-[#7A8580] uppercase tracking-wider mt-0.5">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <Tabs defaultValue={pendingCredentialRequests.length > 0 ? 'pending' : 'approved'} className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-[#FAFAF7] p-1 rounded-xl border border-[#E2DDD4]">
            <TabsTrigger value="pending" className="gap-2 data-[state=active]:bg-[#D4A953] data-[state=active]:text-[#1A2820] rounded-lg text-sm font-bold text-[#7A8580]">
              <Clock className="w-4 h-4" />
              Pending ({pendingCredentialRequests.length})
            </TabsTrigger>
            <TabsTrigger value="approved" className="gap-2 data-[state=active]:bg-[#D4A953] data-[state=active]:text-[#1A2820] rounded-lg text-sm font-bold text-[#7A8580]">
              <CheckCircle className="w-4 h-4" />
              Approved ({approvedRequests.length})
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-2 data-[state=active]:bg-[#D4A953] data-[state=active]:text-[#1A2820] rounded-lg text-sm font-bold text-[#7A8580]">
              <Eye className="w-4 h-4" />
              History ({history.length})
            </TabsTrigger>
          </TabsList>

          {/* Pending Requests Tab */}
          <TabsContent value="pending" className="space-y-4 mt-6">
            {pendingCredentialRequests.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pendingCredentialRequests.map((request) => (
                  <Card key={request.id} className="bg-white border border-[#E2DDD4] rounded-2xl hover:shadow-lg transition-all">
                    <CardHeader className="pb-3 p-5 border-b border-[#E2DDD4]">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <CardTitle className="text-base flex items-center gap-2 text-[#1A2820] font-bold">
                            <AlertCircle className="w-4 h-4 text-[#D4A953]" />
                            {request.organization_name || 'Authority Node'}
                          </CardTitle>
                          <p className="text-sm text-[#7A8580] mt-1 font-medium">Credential Request</p>
                        </div>
                        <Badge className="bg-amber-500/10 text-amber-500 border border-amber-500/20 font-bold">Pending</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="p-5 space-y-4">
                      <div>
                        <p className="text-xs font-bold text-[#7A8580] uppercase mb-2">Requested Credentials:</p>
                        <div className="flex flex-wrap gap-2">
                          {(request.credential_types || []).map((type: string) => (
                            <Badge key={type} variant="outline" className="text-xs bg-[#FAFAF7] border-[#E2DDD4] text-[#1A2820]">
                              {type}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      {request.purpose && (
                        <div className="p-3 bg-[#D4A953]/10 border border-[#D4A953]/20 rounded-xl">
                          <p className="text-xs font-bold text-[#D4A953] uppercase mb-1">Purpose:</p>
                          <p className="text-sm text-[#1A2820] font-medium">{request.purpose}</p>
                        </div>
                      )}
                      <div className="space-y-2 text-sm text-[#7A8580] border-t border-[#E2DDD4] pt-3">
                        <div className="flex justify-between">
                          <span className="font-bold">Requested:</span>
                          <span className="font-medium">{request.created_at ? new Date(request.created_at).toLocaleDateString() : 'N/A'}</span>
                        </div>
                        {request.expires_at && (
                          <div className="flex justify-between">
                            <span className="font-bold">Expires:</span>
                            <span className="font-medium">{new Date(request.expires_at).toLocaleDateString()}</span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="border-2 border-dashed border-[#E2DDD4] bg-white rounded-2xl">
                <CardContent className="py-16 text-center">
                  <Clock className="w-12 h-12 text-[#E2DDD4] mx-auto mb-3" />
                  <p className="text-[#7A8580] font-bold">No pending requests</p>
                  <p className="text-sm text-[#7A8580] mt-1 font-medium">All credential requests have been processed</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Approved Requests Tab */}
          <TabsContent value="approved" className="space-y-4 mt-6">
            {approvedRequests.length > 0 ? (
              <div className="space-y-3">
                {approvedRequests.map((request) => (
                  <Card key={request.id} className="bg-white border border-[#E2DDD4] rounded-2xl">
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3 flex-1">
                          <div className="h-8 w-8 rounded-full bg-[#1A3A2A]/10 flex items-center justify-center flex-shrink-0">
                            <CheckCircle className="w-4 h-4 text-[#1A3A2A]" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <p className="font-bold text-[#1A2820]">{request.organization_name || 'Unknown Organization'}</p>
                              <Badge className="bg-[#1A3A2A]/10 text-[#1A3A2A] border border-[#1A3A2A]/20 font-bold">Approved</Badge>
                            </div>
                            <p className="text-sm text-[#7A8580] font-medium">
                              Credentials: <span className="font-bold text-[#1A2820]">{(request.credential_types || []).join(', ')}</span>
                            </p>
                            {request.purpose && (
                              <p className="text-sm text-[#7A8580] mt-1 font-medium">
                                Purpose: <span className="font-bold text-[#1A2820]">{request.purpose}</span>
                              </p>
                            )}
                            <p className="text-xs text-[#7A8580] mt-2 font-medium">
                              Approved on {new Date(request.updated_at || request.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <Lock className="w-5 h-5 text-[#E2DDD4] flex-shrink-0" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="border-2 border-dashed border-[#E2DDD4] bg-white rounded-2xl">
                <CardContent className="py-16 text-center">
                  <CheckCircle className="w-12 h-12 text-[#E2DDD4] mx-auto mb-3" />
                  <p className="text-[#7A8580] font-bold">No approved requests</p>
                  <p className="text-sm text-[#7A8580] mt-1 font-medium">Approved credential requests will appear here</p>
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
                      border: 'border-[#1A3A2A]/20',
                      badge: 'bg-[#1A3A2A]/10 text-[#1A3A2A] border border-[#1A3A2A]/20',
                      icon: <div className="h-8 w-8 rounded-full bg-[#1A3A2A]/10 flex items-center justify-center"><CheckCircle className="w-4 h-4 text-[#1A3A2A]" /></div>,
                    },
                    failed: {
                      border: 'border-rose-500/20',
                      badge: 'bg-rose-500/10 text-rose-500 border border-rose-500/20',
                      icon: <div className="h-8 w-8 rounded-full bg-rose-500/10 flex items-center justify-center"><XCircle className="w-4 h-4 text-rose-500" /></div>,
                    },
                    pending: {
                      border: 'border-amber-500/20',
                      badge: 'bg-amber-500/10 text-amber-500 border border-amber-500/20',
                      icon: <div className="h-8 w-8 rounded-full bg-amber-500/10 flex items-center justify-center"><Clock className="w-4 h-4 text-amber-500" /></div>,
                    },
                  };

                  const colors = statusColors[entry.status] || statusColors.pending;

                  return (
                    <Card key={entry.id} className={`bg-white border ${colors.border} rounded-2xl`}>
                      <CardContent className="p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-3 flex-1">
                            {colors.icon}
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <p className="font-bold text-[#1A2820]">{entry.credential.type}</p>
                                <Badge className={colors.badge}>{entry.status}</Badge>
                              </div>
                              <p className="text-sm text-[#7A8580] font-medium">
                                Verified by: <span className="font-bold text-[#1A2820]">{entry.verifier.name}</span>
                              </p>
                              {entry.purpose && (
                                <p className="text-sm text-[#7A8580] mt-1 font-medium">
                                  Purpose: <span className="font-bold text-[#1A2820]">{entry.purpose}</span>
                                </p>
                              )}
                              <p className="text-xs text-[#7A8580] mt-2 font-medium">
                                {entry.verifiedAt ? `${new Date(entry.verifiedAt).toLocaleDateString()} at ${new Date(entry.verifiedAt).toLocaleTimeString()}` : 'N/A'}
                              </p>
                            </div>
                          </div>
                          <Lock className="w-5 h-5 text-[#E2DDD4] flex-shrink-0" />
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Card className="border-2 border-dashed border-[#E2DDD4] bg-white rounded-2xl">
                <CardContent className="py-16 text-center">
                  <Eye className="w-12 h-12 text-[#E2DDD4] mx-auto mb-3" />
                  <p className="text-[#7A8580] font-bold">No verification history</p>
                  <p className="text-sm text-[#7A8580] mt-1 font-medium">Your verification history will appear here</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};