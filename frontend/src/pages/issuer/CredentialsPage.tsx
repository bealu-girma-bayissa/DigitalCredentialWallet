import React, { useState } from 'react';
import { useAuth } from '@/core/auth/useAuth';
import { useCredentials } from '@/modules/issuer/features/credentials/credentials.hook';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Loader } from '@/shared/components/Loader';
import { EmptyState } from '@/shared/components/EmptyState';
import { Search, FileText, Eye, Ban, CheckCircle, XCircle, Clock, Filter, Download, MoreVertical } from 'lucide-react';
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div><h1 className="text-2xl font-bold text-slate-900">Credentials</h1><p className="text-slate-600">Manage issued credentials</p></div>
        <div className="flex gap-2">
          <Button variant="outline"><Download size={16} className="mr-2" />Export</Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total', value: stats.total, color: 'text-slate-900', icon: FileText },
          { label: 'Active', value: stats.active, color: 'text-emerald-600', icon: CheckCircle },
          { label: 'Revoked', value: stats.revoked, color: 'text-rose-600', icon: XCircle },
          { label: 'Expired', value: stats.expired, color: 'text-slate-500', icon: Clock },
        ].map((stat, i) => (
          <Card key={i} className="hover:shadow-md transition-shadow cursor-pointer bg-white" onClick={() => setFilter(stat.label.toLowerCase())}>
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div><p className="text-sm text-slate-600">{stat.label}</p><p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p></div>
                <stat.icon size={20} className={stat.color} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card className="bg-white">
        <CardContent className="pt-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <Input placeholder="Search by ID, type or holder..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 text-slate-900" />
            </div>
            <div className="flex gap-2">
              {statuses.map(s => (
                <Button key={s} variant={filter === s ? 'default' : 'outline'} onClick={() => setFilter(s)} className="capitalize">{s}</Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Credentials Table */}
      {!filtered.length ? (
        <EmptyState icon={FileText} title="No credentials" description={search || filter !== 'all' ? 'Adjust filters' : 'No credentials issued yet'} />
      ) : (
        <Card className="bg-white">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">Credential</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">Holder</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">Issued</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">Expires</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">Status</th>
                  <th className="text-right px-4 py-3 text-sm font-medium text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((cred: any) => {
                  const config = statusConfig(cred.status);
                  const Icon = config.icon;
                  return (
                    <tr key={cred.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{cred.credential_type_name || 'Credential'}</p>
                        <p className="text-xs text-slate-400 font-mono">{cred.id.slice(0, 20)}...</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-slate-700 truncate max-w-[150px]">{cred.holder_did || 'N/A'}</p>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-700">
                        {cred.issued_at ? new Date(cred.issued_at).toLocaleDateString() : '—'}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-700">
                        {cred.expires_at ? new Date(cred.expires_at).toLocaleDateString() : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={config.variant} className="flex items-center gap-1 w-fit">
                          <Icon size={12} />{cred.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button variant="ghost" size="sm" onClick={() => openDetails(cred)}>
                          <Eye size={14} />
                        </Button>
                        {cred.status === 'active' && (
                          <Button variant="ghost" size="sm" onClick={() => openRevoke(cred)}>
                            <Ban size={14} className="text-red-500" />
                          </Button>
                        )}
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
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle className="text-slate-900">Credential Details</DialogTitle></DialogHeader>
          {selected && (
            <div className="py-2">
              <div className="flex items-center gap-4 mb-6 p-4 bg-slate-50 rounded-lg">
                <div className={`p-3 rounded-full ${statusConfig(selected.status).color}/10`}>
                  {React.createElement(statusConfig(selected.status).icon, { size: 24, className: statusConfig(selected.status).color })}
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-slate-900">{selected.credential_type_name}</h3>
                  <p className="text-sm text-slate-600">ID: {selected.id}</p>
                </div>
                <Badge variant={statusConfig(selected.status).variant} className="ml-auto">{selected.status}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1"><p className="text-sm text-slate-600">Holder DID</p><p className="font-mono text-sm text-slate-900 break-all">{selected.holder_did || 'N/A'}</p></div>
                <div className="space-y-1"><p className="text-sm text-slate-600">Organization</p><p className="text-slate-900">{selected.organization_name || 'N/A'}</p></div>
                <div className="space-y-1"><p className="text-sm text-slate-600">Issued Date</p><p className="text-slate-900">{selected.issued_at ? new Date(selected.issued_at).toLocaleString() : 'N/A'}</p></div>
                <div className="space-y-1"><p className="text-sm text-slate-600">Expiration</p><p className="text-slate-900">{selected.expires_at ? new Date(selected.expires_at).toLocaleString() : 'Never'}</p></div>
                {selected.credential_data && (
                  <>
                    <p className="text-sm text-slate-600 col-span-2">Credential Data</p>
                    <div className="col-span-2 bg-slate-50 p-3 rounded-lg border border-slate-200">
                      {Object.entries(selected.credential_data).map(([k, v]) => (
                        <div key={k} className="flex justify-between text-sm py-1"><span className="text-slate-600">{k}</span><span className="text-slate-900">{String(v)}</span></div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Revoke Dialog */}
      <Dialog open={revokeOpen} onOpenChange={setRevokeOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle className="text-slate-900">Revoke Credential</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-sm text-slate-600">ID: {selected?.id}</p>
            <div className="space-y-2"><Label>Revocation Code *</Label><Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g., TERM-456" /></div>
            <div className="space-y-2"><Label>Reason *</Label><Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason for revocation" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRevokeOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleRevoke} disabled={revoking}>{revoking ? 'Revoking...' : 'Revoke'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}