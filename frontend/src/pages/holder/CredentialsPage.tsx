/**
 * Credentials Page
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  useCredentials,
  useDeleteCredential,
  useRequestManager,
} from '@/modules/holder';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { 
  Eye, 
  Share2, 
  Trash2, 
  Plus, 
  FileText, 
  Wallet, 
  Clock, 
  ArrowRight,
  Search,
  Filter,
  ShieldCheck,
  Verified,
  Calendar,
  Building2,
} from 'lucide-react';
import { UnifiedShareCredentialDialog } from '@/modules/holder/features/shares/components/UnifiedShareCredentialDialog';
import type { CredentialStatus } from '@/modules/holder';
import { cn } from '@/shared/utils/cn';

export const CredentialsPage: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: credentials = [], isLoading } = useCredentials();
  const { mutate: deleteCredential } = useDeleteCredential();
  const { requestHistory = [] } = useRequestManager();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<CredentialStatus | 'all'>('all');
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [selectedCredentialForShare, setSelectedCredentialForShare] = useState<any>(null);

  const handleShareClick = (credential: any) => {
    setSelectedCredentialForShare(credential);
    setShareDialogOpen(true);
  };

  const pendingRequests = requestHistory.filter(r => r.status === 'pending');

  const filteredCredentials = credentials.filter((credential) => {
    const matchesSearch =
      (credential.type || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (credential.organization?.name || credential.issuer?.name || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || credential.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32 min-h-[70vh] bg-[#F7F5F0]">
        <div className="text-center space-y-6">
          <div className="relative">
            <div className="w-20 h-20 border-t-2 border-[#D4A953] rounded-full animate-spin mx-auto" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Wallet className="w-8 h-8 text-[#D4A953] animate-pulse" />
            </div>
          </div>
          <p className="text-[#7A8580] font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
            Fetching Secure Assets...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16 bg-[#F7F5F0] min-h-screen">
      
      {/* Header */}
      <div className="relative bg-white border-b border-[#E2DDD4] overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-[0.02] pointer-events-none rotate-12">
          <Wallet size={280} className="text-[#D4A953]" />
        </div>
        <div className="absolute bottom-0 left-10 p-4 opacity-[0.02] pointer-events-none -rotate-12">
          <FileText size={180} className="text-[#D4A953]" />
        </div>
        <div className="relative max-w-[1280px] mx-auto px-6 lg:px-10 pt-6 pb-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
            <div className="space-y-3 max-w-3xl flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4A953]/10 border border-[#D4A953]/20 shadow-inner">
                  <Wallet className="w-3.5 h-3.5 text-[#D4A953]" />
                  <span className="text-[9px] font-black text-[#D4A953] uppercase tracking-wider">Digital Portfolio</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A3A2A]/10 border border-[#1A3A2A]/20">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1A3A2A] animate-pulse" />
                  <span className="text-[9px] font-black text-[#1A3A2A] uppercase tracking-wider">System Online</span>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[#D4A953] text-[10px] font-bold uppercase tracking-widest leading-none">My Assets</p>
                <h1 className="text-2xl lg:text-3xl font-extrabold text-[#1A2820] tracking-tight">Verified Credentials</h1>
                <p className="text-[#7A8580] text-xs lg:text-sm font-medium leading-relaxed max-w-xl">
                  Access and manage your high-trust digital documents. Your portfolio is secured by device-level encryption.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 pt-0">
                <Button className="h-10 px-5 rounded-xl bg-[#D4A953] hover:bg-[#C49A45] text-[#1A2820] font-bold text-xs shadow-md transition-all hover:scale-[1.02] active:scale-95 group" onClick={() => navigate('/holder/request-credential')}>
                  <Plus className="w-3.5 h-3.5 mr-2 group-hover:rotate-90 transition-transform duration-300" />
                  Request New Credential
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 -mt-4 relative z-10 space-y-6">
        
        {/* Filter Bar */}
        <div className="bg-white border border-[#E2DDD4] rounded-2xl p-4 shadow-sm flex flex-col lg:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7A8580] w-5 h-5" />
            <Input placeholder="Search by type or issuer..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-12 h-12 rounded-xl bg-[#FAFAF7] border-[#E2DDD4] focus:bg-white transition-all text-[#1A2820] text-sm" />
          </div>
          <div className="flex items-center gap-3 w-full lg:w-auto">
            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as any)}>
              <SelectTrigger className="h-12 w-full lg:w-40 rounded-xl border-[#E2DDD4] bg-white font-bold text-[#1A2820]">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-[#E2DDD4]">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
                <SelectItem value="revoked">Revoked</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" className="h-12 w-12 rounded-xl border-[#E2DDD4] p-0 hover:bg-[#FAFAF7]">
              <Filter className="w-5 h-5 text-[#7A8580]" />
            </Button>
          </div>
        </div>

        {/* Pending Alerts */}
        {pendingRequests.length > 0 && (
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-600">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[#1A2820] font-bold text-sm">Pending Verifications</p>
                <p className="text-[#7A8580] text-xs font-medium">You have {pendingRequests.length} incoming verification requests.</p>
              </div>
            </div>
            <Button variant="outline" onClick={() => navigate('/holder/verification-history')} className="rounded-xl border-amber-500/30 text-[#1A2820] font-bold text-sm hover:bg-amber-500/20">
              Review Now <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        )}

        {/* Credentials Grid */}
        {filteredCredentials.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredCredentials.map((credential) => (
              <div key={credential.credential_id || credential.id} className="group relative">
                <Card className="bg-white border border-[#E2DDD4] rounded-2xl overflow-hidden h-full flex flex-col hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                  {/* Card Header */}
                  <div className="bg-gradient-to-r from-[#1A3A2A] to-[#234A38] p-5 flex items-center justify-between">
                    <div className="h-10 w-10 rounded-xl bg-[#D4A953]/15 flex items-center justify-center border border-[#D4A953]/30 shadow-sm">
                      <FileText className="text-[#D4A953]" size={20} />
                    </div>
                    <Badge className={cn("font-bold text-[10px] tracking-widest px-3 py-1 rounded-full border-0", credential.status === 'active' ? "bg-emerald-500/15 text-emerald-400" : "bg-rose-500/15 text-rose-400")}>
                      {(credential.status || 'UNKNOWN').toUpperCase()}
                    </Badge>
                  </div>

                  <CardContent className="p-5 space-y-4 flex-1 flex flex-col">
                    <div className="space-y-1">
                      <h3 className="text-xl font-extrabold text-[#1A2820] font-poppins leading-tight">{credential.type}</h3>
                      <div className="flex items-center gap-2 text-[#7A8580] font-bold text-xs">
                        <Building2 className="w-3.5 h-3.5" />
                        <span className="truncate">{credential.organization?.name || 'Verified Issuer'}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#E2DDD4] mt-auto">
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold text-[#7A8580] uppercase tracking-widest">Issued On</p>
                        <p className="text-sm font-bold text-[#1A2820]">{credential.issued_at ? new Date(credential.issued_at).toLocaleDateString() : 'N/A'}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold text-[#7A8580] uppercase tracking-widest">Document ID</p>
                        <p className="text-sm font-mono font-bold text-[#1A2820]">#{credential.credential_id?.substring(0, 8) || 'VAL-000'}</p>
                      </div>
                    </div>

                    <div className="pt-3 space-y-2">
                      <Button className="w-full h-10 rounded-xl bg-[#D4A953] hover:bg-[#C49A45] text-[#1A2820] font-bold text-xs" onClick={() => navigate(`/holder/credentials/${credential.credential_id || credential.id}`)}>
                        <Eye className="w-3.5 h-3.5 mr-2" />
                        View Document
                      </Button>
                      <div className="grid grid-cols-2 gap-2">
                        <Button variant="outline" className="h-10 rounded-xl border-[#E2DDD4] text-[#1A2820] font-bold text-xs hover:bg-[#FAFAF7]" onClick={() => handleShareClick(credential)}>
                          <Share2 className="w-3.5 h-3.5 mr-2" />
                          Share
                        </Button>
                        <Button variant="outline" className="h-10 rounded-xl border-[#E2DDD4] text-rose-500 font-bold text-xs hover:bg-rose-500/10" onClick={() => deleteCredential(credential.credential_id || credential.id)}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-24 text-center space-y-6 bg-white border-2 border-dashed border-[#E2DDD4] rounded-2xl">
            <div className="h-16 w-16 rounded-full bg-[#FAFAF7] flex items-center justify-center mx-auto text-[#E2DDD4]">
              <Verified size={32} />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-extrabold text-[#1A2820] font-poppins">No Verified Assets</h3>
              <p className="text-[#7A8580] max-w-sm mx-auto font-medium text-sm">Your digital portfolio is currently empty. Start by requesting a credential from an accredited institution.</p>
            </div>
            <Button className="h-11 px-6 rounded-xl bg-[#D4A953] hover:bg-[#C49A45] text-[#1A2820] font-bold text-sm" onClick={() => navigate('/holder/request-credential')}>
              Request Your First Credential
            </Button>
          </div>
        )}

        {/* Share Dialog */}
        <UnifiedShareCredentialDialog
          open={shareDialogOpen}
          onOpenChange={setShareDialogOpen}
          credential={selectedCredentialForShare}
          onSuccess={() => {
            setShareDialogOpen(false);
            toast({ title: "Success", description: "Secure share link generated." });
          }}
          defaultExpiryDays={7}
        />
      </div>
    </div>
  );
};