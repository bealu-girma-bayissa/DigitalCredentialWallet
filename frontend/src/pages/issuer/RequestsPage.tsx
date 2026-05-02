import { useState } from 'react';
import { useRequests } from '@/modules/issuer/features/requests/requests.hook';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Loader } from '@/shared/components/Loader';
import { EmptyState } from '@/shared/components/EmptyState';
import { Search, Inbox, CheckCircle, XCircle, Clock, Eye, Zap, UserCheck, AlertCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { FulfillRequestModal } from '@/modules/issuer/features/requests/components/FulfillRequestModal';

const statusFilters = [
  { id: 'all', label: 'All', icon: Inbox, gradient: 'from-slate-500 to-slate-600' },
  { id: 'pending', label: 'Pending', icon: Clock, gradient: 'from-amber-500 to-orange-600' },
  { id: 'approved', label: 'Approved', icon: CheckCircle, gradient: 'from-emerald-500 to-teal-600' },
  { id: 'issued', label: 'Issued', icon: Zap, gradient: 'from-blue-500 to-indigo-600' },
  { id: 'rejected', label: 'Rejected', icon: XCircle, gradient: 'from-rose-500 to-red-600' },
];

export function IssuerRequestsPage() {
  const { requests, isLoading, approveRequest, rejectRequest } = useRequests();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [viewOpen, setViewOpen] = useState(false);
  const [fulfillOpen, setFulfillOpen] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [processing, setProcessing] = useState(false);

  const filtered = requests?.filter((r: any) => {
    const matchSearch = !search || 
      r.id.toLowerCase().includes(search.toLowerCase()) || 
      r.holder_name?.toLowerCase().includes(search.toLowerCase()) ||
      r.credential_type_name?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filter === 'all' || r.status === filter;
    return matchSearch && matchStatus;
  }) || [];

  const handleReject = async () => {
    if (!rejectReason.trim()) return toast.error('Provide a reason');
    setProcessing(true);
    try { 
      await rejectRequest(selected.id, rejectReason); 
      toast.success('Rejected'); 
      setViewOpen(false); 
      setRejectReason(''); 
    }
    catch { toast.error('Failed'); }
    finally { setProcessing(false); }
  };

  const handleApprove = () => { setViewOpen(false); setFulfillOpen(true); };

  if (isLoading) return <Loader />;

  const getStatusConfig = (status: string) => {
    const configs: Record<string, any> = {
      pending: { badge: 'outline', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200', label: 'Pending Review' },
      approved: { badge: 'default', icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200', label: 'Approved' },
      issued: { badge: 'secondary', icon: Zap, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200', label: 'Issued' },
      rejected: { badge: 'destructive', icon: XCircle, color: 'text-rose-600', bg: 'bg-rose-50', border: 'border-rose-200', label: 'Rejected' },
    };
    return configs[status] || configs.pending;
  };

  const statusCounts = {
    all: requests?.length || 0,
    pending: requests?.filter((r: any) => r.status === 'pending').length || 0,
    approved: requests?.filter((r: any) => r.status === 'approved').length || 0,
    issued: requests?.filter((r: any) => r.status === 'issued').length || 0,
    rejected: requests?.filter((r: any) => r.status === 'rejected').length || 0,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50/30 to-slate-50">
      <div className="max-w-[1600px] mx-auto p-8 space-y-8">
        {/* Hero Header */}
        <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-violet-950 to-slate-900 rounded-2xl p-8 shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full -ml-24 -mb-24" />
          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <UserCheck className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-white">Request Queue</h1>
                <p className="text-violet-100 mt-1">Manage credential requests from holders</p>
              </div>
            </div>
          </div>
        </div>

        {/* Status Filter Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {statusFilters.map(({ id, label, icon: Icon, gradient }) => {
            const count = statusCounts[id as keyof typeof statusCounts];
            const isActive = filter === id;
            return (
              <button
                key={id}
                onClick={() => setFilter(id)}
                className={`relative overflow-hidden p-6 rounded-2xl border-0 shadow-xl hover:shadow-2xl transition-all duration-500 group ${
                  isActive
                    ? `bg-gradient-to-br ${gradient} text-white`
                    : 'bg-white hover:scale-105'
                }`}
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -mr-12 -mt-12" />
                <div className="relative z-10 text-center">
                  <Icon className={`w-8 h-8 mx-auto mb-3 ${isActive ? 'text-white' : 'text-violet-600'}`} />
                  <p className={`text-sm font-semibold mb-2 ${isActive ? 'text-white' : 'text-slate-700'}`}>{label}</p>
                  <p className={`text-3xl font-bold ${isActive ? 'text-white' : 'text-slate-800'}`}>{count}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Requests List */}
        <Card className="border-0 shadow-xl bg-white">
          <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white pb-4">
            <CardTitle className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <div className="p-2 bg-violet-100 rounded-lg">
                <Inbox className="w-5 h-5 text-violet-600" />
              </div>
              All Requests
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 bg-white">
            {/* Search */}
            <div className="relative max-w-md mb-6">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              <Input 
                placeholder="Search by holder, type, or ID..." 
                value={search} 
                onChange={(e) => setSearch(e.target.value)} 
                className="pl-12 h-12 text-slate-800 border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500" 
              />
            </div>

            {!filtered.length ? (
              <div className="py-12">
                <EmptyState 
                  icon={Inbox} 
                  title="No requests" 
                  description={search ? 'No matching requests found' : filter !== 'all' ? `No ${filter} requests` : 'No requests yet'} 
                />
              </div>
            ) : (
              <div className="space-y-4">
                {filtered.map((r: any) => {
                  const config = getStatusConfig(r.status);
                  const Icon = config.icon;
                  return (
                    <div 
                      key={r.id} 
                      className={`group relative p-6 rounded-2xl border-2 ${config.border} ${config.bg} hover:shadow-xl transition-all duration-300`}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        {/* Left: Icon, Type, Holder */}
                        <div className="flex items-start gap-4 flex-1 min-w-0">
                          <div className={`p-3 ${config.bg} rounded-xl border-2 ${config.border} flex-shrink-0`}>
                            <Icon className={`w-6 h-6 ${config.color}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-lg text-slate-800 truncate mb-1">
                              {r.credential_type_name || 'Credential Request'}
                            </p>
                            <p className="text-sm text-slate-600 truncate mb-2">
                              Holder: {r.holder_name || 'Unknown'}
                            </p>
                            <div className="flex items-center gap-3 flex-wrap">
                              <Badge className={`${config.bg} ${config.color} border ${config.border} px-3 py-1`}>
                                {config.label}
                              </Badge>
                              <span className="text-xs text-slate-500">
                                {new Date(r.created_at).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Right: Actions */}
                        <div className="flex gap-2 flex-wrap">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => { setSelected(r); setViewOpen(true); }} 
                            className="hover:bg-violet-100 hover:border-violet-300 transition-all rounded-xl h-10 px-4"
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            View
                          </Button>
                          {r.status === 'pending' && (
                            <>
                              <Button 
                                size="sm" 
                                onClick={() => { setSelected(r); setFulfillOpen(true); }} 
                                className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl h-10 px-4 shadow-lg"
                              >
                                <CheckCircle className="w-4 h-4 mr-2" />
                                Approve
                              </Button>
                              <Button 
                                variant="destructive" 
                                size="sm" 
                                onClick={() => { setSelected(r); setViewOpen(true); setRejectReason(''); }} 
                                className="bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 rounded-xl h-10 px-4 shadow-lg"
                              >
                                <XCircle className="w-4 h-4 mr-2" />
                                Reject
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* View Dialog */}
        <Dialog open={viewOpen} onOpenChange={setViewOpen}>
          <DialogContent className="max-w-3xl bg-white">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-slate-800">Request Details</DialogTitle>
            </DialogHeader>
            {selected && (
              <div className="space-y-6 py-4">
                {/* Status Header */}
                <div className={`p-6 rounded-2xl border-2 ${getStatusConfig(selected.status).border} ${getStatusConfig(selected.status).bg}`}>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-semibold text-slate-600">Status</span>
                    <Badge className={`${getStatusConfig(selected.status).bg} ${getStatusConfig(selected.status).color} border ${getStatusConfig(selected.status).border} px-4 py-2`}>
                      {getStatusConfig(selected.status).label}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-semibold text-slate-600 mb-1">Request ID</p>
                      <p className="font-mono text-xs text-slate-800 break-all">{selected.id}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-600 mb-1">Credential Type</p>
                      <p className="text-slate-800">{selected.credential_type_name}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-600 mb-1">Holder</p>
                      <p className="text-slate-800">{selected.holder_name || 'Unknown'}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-600 mb-1">Requested</p>
                      <p className="text-slate-800">{new Date(selected.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>

                {/* Identity Claims */}
                {selected.identity_claims && Object.keys(selected.identity_claims).length > 0 && (
                  <div className="p-6 bg-blue-50 rounded-2xl border-2 border-blue-200">
                    <p className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-blue-600" />
                      Holder Identity
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      {Object.entries(selected.identity_claims).map(([key, value]: [string, any]) => (
                        <div key={key} className="p-3 bg-white rounded-lg border border-blue-100">
                          <span className="text-xs font-semibold text-slate-600 block mb-1">{key}</span>
                          <p className="text-sm text-slate-800 break-words">{String(value)}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Additional Claims */}
                {selected.additional_claims && Object.keys(selected.additional_claims).length > 0 && (
                  <div className="p-6 bg-purple-50 rounded-2xl border-2 border-purple-200">
                    <p className="text-sm font-bold text-slate-800 mb-4">Additional Information</p>
                    <div className="grid grid-cols-2 gap-3">
                      {Object.entries(selected.additional_claims).map(([key, value]: [string, any]) => (
                        <div key={key} className="p-3 bg-white rounded-lg border border-purple-100">
                          <span className="text-xs font-semibold text-slate-600 block mb-1">{key}</span>
                          <p className="text-sm text-slate-800 break-words">{String(value)}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Rejection Reason Input */}
                {selected.status === 'pending' && (
                  <div className="space-y-3 p-6 bg-slate-50 rounded-2xl border-2 border-slate-200">
                    <label className="text-sm font-bold text-slate-800">Rejection Reason (if rejecting)</label>
                    <Input 
                      placeholder="Explain why this request is being rejected..." 
                      value={rejectReason} 
                      onChange={(e) => setRejectReason(e.target.value)} 
                      className="h-11 text-slate-800 rounded-xl"
                    />
                  </div>
                )}

                {/* Rejection Reason Display */}
                {selected.status === 'rejected' && selected.rejection_reason && (
                  <div className="p-6 bg-rose-50 rounded-2xl border-2 border-rose-200">
                    <p className="text-sm font-bold text-slate-800 mb-3">Rejection Reason</p>
                    <p className="text-sm text-slate-700">{selected.rejection_reason}</p>
                  </div>
                )}
              </div>
            )}
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => setViewOpen(false)} className="rounded-xl">
                Close
              </Button>
              {selected?.status === 'pending' && (
                <>
                  <Button 
                    onClick={handleApprove} 
                    className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-lg"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Approve
                  </Button>
                  <Button 
                    variant="destructive" 
                    onClick={handleReject} 
                    disabled={processing}
                    className="rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 shadow-lg"
                  >
                    {processing ? 'Processing...' : (
                      <>
                        <XCircle className="w-4 h-4 mr-2" />
                        Reject
                      </>
                    )}
                  </Button>
                </>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Fulfill Dialog */}
        <FulfillRequestModal 
          isOpen={fulfillOpen} 
          onClose={() => setFulfillOpen(false)} 
          request={selected} 
          onSuccess={() => setFulfillOpen(false)} 
        />
      </div>
    </div>
  );
}
