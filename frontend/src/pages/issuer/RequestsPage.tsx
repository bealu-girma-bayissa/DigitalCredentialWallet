import { useState } from 'react';
import { useRequests } from '@/modules/issuer/features/requests/requests.hook';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Loader } from '@/shared/components/Loader';
import { EmptyState } from '@/shared/components/EmptyState';
import { Search, Inbox, CheckCircle, XCircle, Clock, Eye, ShieldCheck, FileText, Zap } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { FulfillRequestModal } from '@/modules/issuer/features/requests/components/FulfillRequestModal';

const statusFilters = [
  { id: 'all', label: 'All', icon: Inbox },
  { id: 'pending', label: 'Pending', icon: Clock },
  { id: 'approved', label: 'Approved', icon: CheckCircle },
  { id: 'issued', label: 'Issued', icon: Zap },
  { id: 'rejected', label: 'Rejected', icon: XCircle },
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
    try { await rejectRequest(selected.id, rejectReason); toast.success('Rejected'); setViewOpen(false); setRejectReason(''); }
    catch { toast.error('Failed'); }
    finally { setProcessing(false); }
  };

  const handleApprove = () => { setViewOpen(false); setFulfillOpen(true); };

  if (isLoading) return <Loader />;

  const getStatusConfig = (status: string) => {
    const configs: Record<string, any> = {
      pending: { badge: 'outline', icon: Clock, color: 'text-yellow-500', bg: 'bg-yellow-50', label: 'Pending Review' },
      approved: { badge: 'default', icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-50', label: 'Approved' },
      issued: { badge: 'secondary', icon: Zap, color: 'text-blue-500', bg: 'bg-blue-50', label: 'Issued' },
      rejected: { badge: 'destructive', icon: XCircle, color: 'text-red-500', bg: 'bg-red-50', label: 'Rejected' },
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
    <div className="p-3 xs:p-4 sm:p-6 md:p-8 space-y-4 xs:space-y-5 sm:space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl xs:text-2xl sm:text-3xl font-bold text-slate-900">Request Queue</h1>
        <p className="text-xs xs:text-sm sm:text-base text-slate-600 mt-0.5 xs:mt-1">Manage credential requests from holders</p>
      </div>

      {/* Status Overview Cards */}
      <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-5 gap-2 xs:gap-3">
        {statusFilters.map(({ id, label, icon: Icon }) => {
          const count = statusCounts[id as keyof typeof statusCounts];
          const isActive = filter === id;
          return (
            <button
              key={id}
              onClick={() => setFilter(id)}
              className={`p-3 xs:p-4 rounded-lg border-2 transition-all ${
                isActive
                  ? 'border-violet-600 bg-violet-50'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <Icon className={`w-4 h-4 xs:w-5 xs:h-5 mx-auto mb-1.5 xs:mb-2 ${isActive ? 'text-violet-600' : 'text-slate-400'}`} />
              <p className={`text-[10px] xs:text-xs font-semibold ${isActive ? 'text-violet-600' : 'text-slate-600'}`}>{label}</p>
              <p className={`text-xs xs:text-sm font-bold mt-1 ${isActive ? 'text-violet-600' : 'text-slate-900'}`}>{count}</p>
            </button>
          );
        })}
      </div>

      <Card className="border-slate-200 shadow-sm bg-white">
        <CardContent className="p-3 xs:p-4 sm:p-6">
          {/* Search */}
          <div className="relative max-w-full sm:max-w-md mb-4 xs:mb-5">
            <Search className="absolute left-2.5 xs:left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 xs:w-4.5 xs:h-4.5" />
            <Input 
              placeholder="Search by holder, type, or ID..." 
              value={search} 
              onChange={(e) => setSearch(e.target.value)} 
              className="pl-8 xs:pl-10 h-9 xs:h-10 text-xs xs:text-sm" 
            />
          </div>

          {!filtered.length ? (
            <EmptyState 
              icon={Inbox} 
              title="No requests" 
              description={search ? 'No matching requests found' : filter !== 'all' ? `No ${filter} requests` : 'No requests yet'} 
            />
          ) : (
            <div className="space-y-2 xs:space-y-3">
              {filtered.map((r: any) => {
                const config = getStatusConfig(r.status);
                const Icon = config.icon;
                return (
                  <div 
                    key={r.id} 
                    className={`p-3 xs:p-4 border-2 rounded-lg xs:rounded-xl transition-all ${config.bg} border-slate-200 hover:border-violet-600/30 hover:shadow-md`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      {/* Left: Icon, Type, Holder */}
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className={`p-2 rounded-lg ${config.bg} flex-shrink-0`}>
                          <Icon className={`w-4 h-4 xs:w-5 xs:h-5 ${config.color}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm xs:text-base text-slate-900 truncate">{r.credential_type_name || 'Credential Request'}</p>
                          <p className="text-xs xs:text-sm text-slate-600 mt-0.5 truncate">Holder: {r.holder_name || 'Unknown'}</p>
                          <p className="text-[10px] xs:text-xs text-slate-500 mt-1 font-mono truncate">ID: {r.id}</p>
                        </div>
                      </div>

                      {/* Right: Status, Date, Actions */}
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 xs:gap-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant={config.badge} className="text-[10px] xs:text-xs whitespace-nowrap">
                            {config.label}
                          </Badge>
                          <span className="text-[10px] xs:text-xs text-slate-500 whitespace-nowrap">
                            {new Date(r.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex gap-1.5 xs:gap-2 flex-wrap sm:flex-nowrap">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => { setSelected(r); setViewOpen(true); }} 
                            className="h-8 xs:h-9 px-2 xs:px-3 text-xs"
                          >
                            <Eye className="w-3.5 h-3.5 xs:w-4 xs:h-4" />
                            <span className="ml-1.5 hidden xs:inline">View</span>
                          </Button>
                          {r.status === 'pending' && (
                            <>
                              <Button 
                                size="sm" 
                                onClick={() => { setSelected(r); setFulfillOpen(true); }} 
                                className="h-8 xs:h-9 px-2 xs:px-3 text-xs bg-violet-600 hover:bg-violet-700"
                              >
                                <CheckCircle className="w-3.5 h-3.5 xs:w-4 xs:h-4" />
                                <span className="ml-1.5 hidden xs:inline">Approve</span>
                              </Button>
                              <Button 
                                variant="destructive" 
                                size="sm" 
                                onClick={() => { setSelected(r); setViewOpen(true); setRejectReason(''); }} 
                                className="h-8 xs:h-9 px-2 xs:px-3 text-xs"
                              >
                                <XCircle className="w-3.5 h-3.5 xs:w-4 xs:h-4" />
                                <span className="ml-1.5 hidden xs:inline">Reject</span>
                              </Button>
                            </>
                          )}
                        </div>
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
        <DialogContent className="max-w-full xs:max-w-lg sm:max-w-2xl mx-3 xs:mx-auto">
          <DialogHeader>
            <DialogTitle className="text-base xs:text-lg sm:text-xl text-slate-900">Request Details</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4 py-2">
              {/* Status and Basic Info */}
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-600">Status</span>
                  <Badge variant={getStatusConfig(selected.status).badge} className="text-xs">
                    {getStatusConfig(selected.status).label}
                  </Badge>
                </div>
                <div className="grid grid-cols-1 xs:grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-slate-600 text-xs font-semibold mb-1">Request ID</p>
                    <p className="font-mono text-[10px] xs:text-xs break-all text-slate-900">{selected.id}</p>
                  </div>
                  <div>
                    <p className="text-slate-600 text-xs font-semibold mb-1">Credential Type</p>
                    <p className="text-slate-900">{selected.credential_type_name}</p>
                  </div>
                  <div>
                    <p className="text-slate-600 text-xs font-semibold mb-1">Holder</p>
                    <p className="text-slate-900">{selected.holder_name || 'Unknown'}</p>
                  </div>
                  <div>
                    <p className="text-slate-600 text-xs font-semibold mb-1">Requested</p>
                    <p className="text-slate-900">{new Date(selected.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>

              {/* Identity Claims */}
              {selected.identity_claims && Object.keys(selected.identity_claims).length > 0 && (
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 space-y-2">
                  <p className="text-sm font-semibold text-slate-900">Holder Identity</p>
                  <div className="grid grid-cols-1 xs:grid-cols-2 gap-2 text-xs">
                    {Object.entries(selected.identity_claims).map(([key, value]: [string, any]) => (
                      <div key={key}>
                        <span className="text-slate-600 font-semibold">{key}:</span>
                        <p className="text-slate-900 break-words">{String(value)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Additional Claims */}
              {selected.additional_claims && Object.keys(selected.additional_claims).length > 0 && (
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200 space-y-2">
                  <p className="text-sm font-semibold text-slate-900">Additional Information</p>
                  <div className="grid grid-cols-1 xs:grid-cols-2 gap-2 text-xs">
                    {Object.entries(selected.additional_claims).map(([key, value]: [string, any]) => (
                      <div key={key}>
                        <span className="text-slate-600 font-semibold">{key}:</span>
                        <p className="text-slate-900 break-words">{String(value)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Rejection Reason Input */}
              {selected.status === 'pending' && (
                <div className="space-y-2 pt-3 border-t border-slate-200">
                  <label className="text-sm font-semibold text-slate-900">Rejection Reason (if rejecting)</label>
                  <Input 
                    placeholder="Explain why this request is being rejected..." 
                    value={rejectReason} 
                    onChange={(e) => setRejectReason(e.target.value)} 
                    className="h-9 xs:h-10 text-xs xs:text-sm"
                  />
                </div>
              )}

              {/* Rejection Reason Display */}
              {selected.status === 'rejected' && selected.rejection_reason && (
                <div className="bg-rose-50 p-4 rounded-lg border border-rose-200 space-y-2">
                  <p className="text-sm font-semibold text-slate-900">Rejection Reason</p>
                  <p className="text-sm text-slate-700">{selected.rejection_reason}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter className="flex-col xs:flex-row gap-2">
            <Button variant="outline" onClick={() => setViewOpen(false)} className="w-full xs:w-auto h-9 xs:h-10 text-xs xs:text-sm">
              Close
            </Button>
            {selected?.status === 'pending' && (
              <>
                <Button 
                  onClick={handleApprove} 
                  className="w-full xs:w-auto h-9 xs:h-10 text-xs xs:text-sm bg-violet-600 hover:bg-violet-700"
                >
                  <CheckCircle className="w-3.5 h-3.5 xs:w-4 xs:h-4 mr-1.5 xs:mr-2" />
                  Approve
                </Button>
                <Button 
                  variant="destructive" 
                  onClick={handleReject} 
                  disabled={processing}
                  className="w-full xs:w-auto h-9 xs:h-10 text-xs xs:text-sm"
                >
                  {processing ? 'Processing...' : <>
                    <XCircle className="w-3.5 h-3.5 xs:w-4 xs:h-4 mr-1.5 xs:mr-2" />
                    Reject
                  </>}
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Fulfill Dialog */}
      <FulfillRequestModal isOpen={fulfillOpen} onClose={() => setFulfillOpen(false)} request={selected} onSuccess={() => setFulfillOpen(false)} />
    </div>
  );
}