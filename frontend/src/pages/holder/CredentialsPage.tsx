/**
 * My Credentials Page - Premium Edition
 * 
 * A high-fidelity "Digital Asset Gallery" for credential management.
 * Features: Passport-style cards, advanced filtering, and instant sharing.
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  useCredentials,
  useDeleteCredential,
  useRequestManager,
} from '@/modules/holder';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
  AlertCircle, 
  CheckCircle, 
  XCircle, 
  ArrowRight,
  Search,
  Filter,
  ShieldCheck,
  Verified,
  MoreVertical,
  Calendar,
  Building2,
  ExternalLink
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
  const [typeFilter, setTypeFilter] = useState<string>('all');
  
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

    const matchesStatus =
      statusFilter === 'all' || credential.status === statusFilter;

    const matchesType =
      typeFilter === 'all' || (credential.type || '').toLowerCase().includes(typeFilter.toLowerCase());

    return matchesSearch && matchesStatus && matchesType;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24 min-h-[60vh]">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-t-2 border-indigo-500 rounded-full animate-spin mx-auto" />
          <p className="text-gray-500 font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
            Fetching Secure Assets...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-20">
      
      {/* Premium Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20">
            <Wallet className="w-4 h-4 text-indigo-400" />
            <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Digital Portfolio</span>
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold text-slate-900 font-poppins tracking-tight">
            Verified Credentials
          </h1>
          <p className="text-gray-400 text-lg font-medium max-w-xl">
            Access and manage your high-trust digital documents. Your portfolio is secured by device-level encryption.
          </p>
        </div>
        <Button 
          className="h-16 px-8 rounded-[24px] bg-indigo-600 hover:bg-indigo-700 text-gray-900 font-bold text-lg shadow-xl shadow-indigo-600/20 transition-all active:scale-95"
          onClick={() => navigate('/holder/request-credential')}
        >
          <Plus className="w-6 h-6 mr-3" />
          Request New Credential
        </Button>
      </div>

      {/* Advanced Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-[32px] p-4 shadow-sm flex flex-col lg:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
          <Input
            placeholder="Search by type or issuer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 h-14 rounded-2xl border-transparent bg-slate-50 focus:bg-white transition-all text-base"
          />
        </div>
        <div className="flex items-center gap-3 w-full lg:w-auto">
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as any)}>
            <SelectTrigger className="h-14 w-full lg:w-44 rounded-2xl border-slate-200 bg-white font-bold text-slate-700">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent className="rounded-2xl border-slate-200">
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
              <SelectItem value="revoked">Revoked</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" className="h-14 w-14 rounded-2xl border-slate-200 p-0 hover:bg-slate-50">
            <Filter className="w-5 h-5 text-slate-600" />
          </Button>
        </div>
      </div>

      {/* Pending Alerts */}
      {pendingRequests.length > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-[32px] p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-amber-500/20 flex items-center justify-center text-amber-600">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-amber-900 font-bold">Pending Verifications</p>
              <p className="text-amber-800/70 text-sm font-medium">You have {pendingRequests.length} incoming verification requests.</p>
            </div>
          </div>
          <Button 
            variant="outline" 
            onClick={() => navigate('/holder/verification-history')}
            className="rounded-xl border-amber-500/30 text-amber-900 font-bold hover:bg-amber-500/20"
          >
            Review Now <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      )}

      {/* Credentials Grid - Passport Style */}
      {filteredCredentials.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {filteredCredentials.map((credential) => (
            <div 
              key={credential.credential_id || credential.id}
              className="relative group h-full"
            >
              {/* Holographic Border Effect */}
              <div className="absolute -inset-0.5 bg-gradient-to-br from-indigo-500 via-indigo-500/50 to-purple-500 rounded-[40px] opacity-10 group-hover:opacity-30 blur transition-all duration-500" />
              
              <Card className="relative bg-white border border-slate-200 rounded-[40px] shadow-sm overflow-hidden h-full flex flex-col group-hover:shadow-2xl group-hover:-translate-y-1 transition-all duration-500">
                
                {/* Visual Header */}
                <div className="h-24 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-6 flex items-center justify-between relative">
                   <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                     <ShieldCheck size={80} className="text-gray-900" />
                   </div>
                   <div className="h-12 w-12 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-gray-200">
                     <FileText className="text-indigo-400" size={24} />
                   </div>
                   <Badge className={cn(
                     "font-black text-[10px] tracking-widest px-3 py-1 rounded-full border-0",
                     credential.status === 'active' ? "bg-emerald-500 text-gray-900" : "bg-rose-500 text-gray-900"
                   )}>
                     {(credential.status || 'UNKNOWN').toUpperCase()}
                   </Badge>
                </div>

                <CardContent className="p-8 space-y-8 flex-1 flex flex-col">
                  <div className="space-y-1">
                    <h3 className="text-2xl font-bold text-slate-900 font-poppins leading-tight line-clamp-2">
                      {credential.type}
                    </h3>
                    <div className="flex items-center gap-2 text-gray-400 font-bold text-sm">
                      <Building2 className="w-4 h-4" />
                      <span className="truncate">{credential.organization?.name || 'Verified Issuer'}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6 pt-6 border-t border-slate-100 mt-auto">
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Issued On</p>
                      <p className="text-sm font-bold text-slate-700">{credential.issued_at ? new Date(credential.issued_at).toLocaleDateString() : 'N/A'}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Document ID</p>
                      <p className="text-sm font-mono font-bold text-slate-700">#{credential.credential_id?.substring(0, 8) || 'VAL-000'}</p>
                    </div>
                  </div>

                  {/* Actions Area */}
                  <div className="pt-8 space-y-3">
                    <Button 
                      className="w-full h-14 rounded-2xl bg-white text-gray-900 hover:bg-slate-800 font-bold"
                      onClick={() => navigate(`/holder/credentials/${credential.credential_id || credential.id}`)}
                    >
                      <Eye className="w-5 h-5 mr-3" />
                      View Document
                    </Button>
                    <div className="grid grid-cols-2 gap-3">
                      <Button 
                        variant="outline" 
                        className="h-14 rounded-2xl border-slate-200 text-slate-900 font-bold hover:bg-slate-50"
                        onClick={() => handleShareClick(credential)}
                      >
                        <Share2 className="w-4 h-4 mr-2" />
                        Share
                      </Button>
                      <Button 
                        variant="outline" 
                        className="h-14 rounded-2xl border-slate-200 text-rose-600 font-bold hover:bg-rose-50 hover:border-rose-200"
                        onClick={() => deleteCredential(credential.credential_id || credential.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-32 text-center space-y-6 bg-slate-50 rounded-[40px] border-2 border-dashed border-slate-200">
          <div className="h-20 w-20 rounded-full bg-slate-200 flex items-center justify-center mx-auto text-gray-500">
            <Verified size={40} />
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-bold text-slate-900 font-poppins">No Verified Assets</h3>
            <p className="text-gray-400 max-w-sm mx-auto font-medium">Your digital portfolio is currently empty. Start by requesting a credential from an accredited institution.</p>
          </div>
          <Button 
            className="h-14 px-8 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-gray-900 font-bold"
            onClick={() => navigate('/holder/request-credential')}
          >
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
  );
};
