import React, { useState } from 'react';
import { useAuth } from '@/app/providers/AuthProvider';
import { useCredentials } from '@/modules/issuer/features/credentials/credentials.hook';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Loader } from '@/shared/components/Loader';
import { EmptyState } from '@/shared/components/EmptyState';
import { Search, FileText, Eye, Ban, CheckCircle, XCircle, Clock, Filter, Download, Award, TrendingUp } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const statuses = ['all', 'active', 'revoked', 'expired'];

export function IssuerCredentialsPage() {
  const { user } = useAuth();
  const { credentials, isLoading, revokeCredential } = useCredentials(user?.organization_id ? String(user.organization_id) : undefined);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [viewOpen, setViewOpen] = useState(false);
  const [revokeOpen, setRevokeOpen] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [reason, setReason] = useState('');
  const [code, setCode] = useState('');
  const [revoking, setRevoking] = useState(false);

  const filtered = Array.isArray(credentials) ? credentials.filter((c: any) => {
    const matchSearch = !search || 
      c.id.toLowerCase().includes(search.toLowerCase()) || 
      c.credential_type?.toLowerCase().includes(search.toLowerCase()) ||
      c.holder_did?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filter === 'all' || c.status === filter;
    return matchSearch && matchStatus;
  }) : [];

  const stats = {
    total: credentials?.length || 0,
    active: credentials?.filter((c: any) => c.status === 'active').length || 0,
    revoked: credentials?.filter((c: any) => c.status === 'revoked').length || 0,
    expired: credentials?.filter((c: any) => c.status === 'expired').length || 0,
  };

  const openDetails = (c: any) => { setSelected(c); setViewOpen(true); };
  const openRevoke = (c: any) => { setSelected(c); setRevokeOpen(true); };
  const handleRevoke = async () => {
    if (!reason.trim() || !code.trim()) return toast.error('Provide reason and revocation code');
    setRevoking(true);
    try {
      await revokeCredential(selected.id, reason, code);
      toast.success('Credential revoked');
      setRevokeOpen(false); setReason(''); setCode(''); setSelected(null);
    } catch (e: any) { toast.error(e.message || 'Failed'); }
    finally { setRevoking(false); }
  };

  if (isLoading) return <Loader />;

  const statusConfig = (status: string) => {
    const configs: Record<string, { variant: any; icon: any; color: string }> = {
      active: { variant: 'default', icon: CheckCircle, color: 'bg-green-500' },
      revoked: { variant: 'destructive', icon: XCircle, color: 'bg-red-500' },
      expired: { variant: 'secondary', icon: Clock, color: 'bg-gray-500' },
    };
    return configs[status] || configs.expired;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50/30 to-slate-50">
      <div className="max-w-[1600px] mx-auto p-8 space-y-8">
        {/* Hero Header */}
        <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-violet-950 to-slate-900 rounded-2xl p-8 shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full -ml-24 -mb-24" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <Award className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-white">Credentials Management</h1>
                <p className="text-violet-100 mt-1">Track and manage all issued credentials</p>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <Button className="bg-white text-violet-700 hover:bg-violet-50 shadow-lg">
                <Download size={18} className="mr-2" />
                Export Report
              </Button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'Total Credentials', value: stats.total, color: 'from-violet-500 to-purple-600', icon: FileText, trend: '+12%' },
            { label: 'Active', value: stats.active, color: 'from-emerald-500 to-teal-600', icon: CheckCircle, trend: '+8%' },
            { label: 'Revoked', value: stats.revoked, color: 'from-rose-500 to-red-600', icon: XCircle, trend: '-3%' },
            { label: 'Expired', value: stats.expired, color: 'from-slate-500 to-slate-600', icon: Clock, trend: '+2%' },
          ].map((stat, i) => (
            <Card 
              key={i} 
              className="relative overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all duration-500 group cursor-pointer bg-white"
              onClick={() => setFilter(stat.label.toLowerCase().split(' ')[0])}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />
              <CardContent className="p-6 relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-4 bg-gradient-to-br ${stat.color} rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-500`}>
                    <stat.icon className="w-7 h-7 text-white" />
                  </div>
                  <div className="flex items-center gap-1 text-emerald-600 text-sm font-semibold">
                    <TrendingUp size={14} />
                    {stat.trend}
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-slate-600">{stat.label}</p>
                  <p className="text-4xl font-bold text-slate-800">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filters Card */}
        <Card className="border-0 shadow-xl bg-white">
          <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white pb-4">
            <CardTitle className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <div className="p-2 bg-violet-100 rounded-lg">
                <Filter className="w-5 h-5 text-violet-600" />
              </div>
              Filter & Search
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 bg-white">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <Input 
                  placeholder="Search by ID, type, or holder DID..." 
                  value={search} 
                  onChange={(e) => setSearch(e.target.value)} 
                  className="pl-12 h-12 text-slate-800 border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500" 
                />
              </div>
              <div className="flex gap-2 flex-wrap">
                {statuses.map(s => (
                  <Button 
                    key={s} 
                    variant={filter === s ? 'default' : 'outline'} 
                    onClick={() => setFilter(s)} 
                    className={`capitalize h-12 px-6 rounded-xl transition-all ${
                      filter === s 
                        ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-lg' 
                        : 'hover:bg-violet-50 hover:border-violet-300 hover:shadow-md'
                    }`}
                  >
                    {s}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Credentials Table */}
        {!filtered.length ? (
          <Card className="border-0 shadow-xl bg-white p-12">
            <EmptyState 
              icon={FileText} 
              title="No credentials found" 
              description={search || filter !== 'all' ? 'Try adjusting your filters' : 'No credentials have been issued yet'} 
            />
          </Card>
        ) : (
          <Card className="border-0 shadow-xl bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-violet-50 to-purple-50 border-b-2 border-violet-100">
                  <tr>
                    <th className="text-left px-6 py-4 text-sm font-bold text-slate-700">Credential</th>
                    <th className="text-left px-6 py-4 text-sm font-bold text-slate-700">Holder</th>
                    <th className="text-left px-6 py-4 text-sm font-bold text-slate-700">Issued</th>
                    <th className="text-left px-6 py-4 text-sm font-bold text-slate-700">Expires</th>
                    <th className="text-left px-6 py-4 text-sm font-bold text-slate-700">Status</th>
                    <th className="text-right px-6 py-4 text-sm font-bold text-slate-700">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((cred: any) => {
                    const config = statusConfig(cred.status);
                    const Icon = config.icon;
                    return (
                      <tr key={cred.id} className="hover:bg-violet-50/50 transition-colors group">
                        <td className="px-6 py-4">
                          <p className="font-semibold text-slate-800 group-hover:text-violet-700 transition-colors">
                            {cred.credential_type_name || 'Credential'}
                          </p>
                          <p className="text-xs text-slate-500 font-mono mt-1">{cred.id.slice(0, 24)}...</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-slate-700 truncate max-w-[200px]">{cred.holder_did || 'N/A'}</p>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-700">
                          {cred.issued_at ? new Date(cred.issued_at).toLocaleDateString() : '—'}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-700">
                          {cred.expires_at ? new Date(cred.expires_at).toLocaleDateString() : '—'}
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant={config.variant} className="flex items-center gap-1.5 w-fit px-3 py-1">
                            <Icon size={14} />
                            {cred.status}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex gap-2 justify-end">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => openDetails(cred)} 
                              className="hover:bg-violet-100 hover:text-violet-700 transition-all rounded-lg"
                            >
                              <Eye size={16} />
                            </Button>
                            {cred.status === 'active' && (
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => openRevoke(cred)} 
                                className="hover:bg-rose-100 hover:text-rose-700 transition-all rounded-lg"
                              >
                                <Ban size={16} />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {/* View Dialog */}
        <Dialog open={viewOpen} onOpenChange={setViewOpen}>
          <DialogContent className="max-w-3xl bg-white">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-slate-800">Credential Details</DialogTitle>
            </DialogHeader>
            {selected && (
              <div className="py-4 space-y-6">
                <div className="flex items-center gap-4 p-6 bg-gradient-to-r from-violet-50 to-purple-50 rounded-xl border-2 border-violet-100">
                  <div className={`p-4 rounded-2xl ${statusConfig(selected.status).color}/10 border-2 border-${statusConfig(selected.status).color}/20`}>
                    {React.createElement(statusConfig(selected.status).icon, { size: 32, className: statusConfig(selected.status).color })}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-xl text-slate-800">{selected.credential_type_name}</h3>
                    <p className="text-sm text-slate-600 mt-1">ID: {selected.id}</p>
                  </div>
                  <Badge variant={statusConfig(selected.status).variant} className="text-sm px-4 py-2">
                    {selected.status}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-xl">
                    <p className="text-sm font-semibold text-slate-600 mb-2">Holder DID</p>
                    <p className="font-mono text-sm text-slate-800 break-all">{selected.holder_did || 'N/A'}</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-xl">
                    <p className="text-sm font-semibold text-slate-600 mb-2">Organization</p>
                    <p className="text-slate-800">{selected.organization_name || 'N/A'}</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-xl">
                    <p className="text-sm font-semibold text-slate-600 mb-2">Issued Date</p>
                    <p className="text-slate-800">{selected.issued_at ? new Date(selected.issued_at).toLocaleString() : 'N/A'}</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-xl">
                    <p className="text-sm font-semibold text-slate-600 mb-2">Expiration</p>
                    <p className="text-slate-800">{selected.expires_at ? new Date(selected.expires_at).toLocaleString() : 'Never'}</p>
                  </div>
                  {selected.credential_data && (
                    <div className="col-span-2 p-4 bg-slate-50 rounded-xl">
                      <p className="text-sm font-semibold text-slate-600 mb-3">Credential Data</p>
                      <div className="space-y-2">
                        {Object.entries(selected.credential_data).map(([k, v]) => (
                          <div key={k} className="flex justify-between text-sm py-2 border-b border-slate-200 last:border-0">
                            <span className="font-medium text-slate-600">{k}</span>
                            <span className="text-slate-800">{String(v)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Revoke Dialog */}
        <Dialog open={revokeOpen} onOpenChange={setRevokeOpen}>
          <DialogContent className="bg-white">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-slate-800">Revoke Credential</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="p-4 bg-rose-50 rounded-xl border border-rose-200">
                <p className="text-sm text-slate-600">Credential ID:</p>
                <p className="font-mono text-sm text-slate-800 mt-1">{selected?.id}</p>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-700">Revocation Code *</Label>
                <Input 
                  value={code} 
                  onChange={(e) => setCode(e.target.value)} 
                  placeholder="e.g., TERM-456" 
                  className="h-11 text-slate-800 rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-700">Reason *</Label>
                <Input 
                  value={reason} 
                  onChange={(e) => setReason(e.target.value)} 
                  placeholder="Reason for revocation" 
                  className="h-11 text-slate-800 rounded-xl"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setRevokeOpen(false)} className="rounded-xl">
                Cancel
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleRevoke} 
                disabled={revoking}
                className="rounded-xl bg-gradient-to-r from-rose-600 to-red-600"
              >
                {revoking ? 'Revoking...' : 'Revoke Credential'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
