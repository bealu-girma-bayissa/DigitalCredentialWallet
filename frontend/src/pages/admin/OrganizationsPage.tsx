import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Clock, 
  CheckCircle, 
  XCircle, 
  Building2, 
  Tag, 
  Mail, 
  Phone,
  Search, 
  Eye, 
  MapPin, 
  ArrowRight, 
  Filter, 
  Users, 
  Shield,
  AlertCircle, 
  Loader2,
  Globe,
  Plus,
  MoreVertical,
  Activity,
  Layers,
  Zap,
  Cpu,
  Verified,
  Lock,
  Smartphone,
  ExternalLink
} from 'lucide-react';
import { useOrganizations } from '@/modules/admin/features/organizations/organizations.hook';
import { Loader } from '@/shared/components/Loader';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { cn } from '@/shared/utils/cn';

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: any }> = {
  draft: { label: 'Draft', color: 'text-gray-500', bg: 'bg-slate-500/10', icon: Clock },
  account_creation: { label: 'Account Created', color: 'text-blue-400', bg: 'bg-blue-500/10', icon: Users },
  org_details: { label: 'Org Details', color: 'text-blue-400', bg: 'bg-blue-500/10', icon: Building2 },
  use_case: { label: 'Use Case', color: 'text-indigo-400', bg: 'bg-indigo-500/10', icon: Tag },
  authorization: { label: 'Authorization', color: 'text-purple-400', bg: 'bg-purple-500/10', icon: Shield },
  submitted: { label: 'Submitted', color: 'text-amber-400', bg: 'bg-amber-500/10', icon: Clock },
  pending: { label: 'Pending', color: 'text-amber-400', bg: 'bg-amber-500/10', icon: Clock },
  under_review: { label: 'Under Review', color: 'text-orange-400', bg: 'bg-orange-500/10', icon: Eye },
  verified: { label: 'Verified', color: 'text-teal-400', bg: 'bg-teal-500/10', icon: CheckCircle },
  approved: { label: 'Approved', color: 'text-emerald-400', bg: 'bg-emerald-500/10', icon: CheckCircle },
  rejected: { label: 'Rejected', color: 'text-rose-400', bg: 'bg-rose-500/10', icon: XCircle },
  suspended: { label: 'Suspended', color: 'text-red-400', bg: 'bg-red-500/10', icon: AlertCircle },
  sandbox_enabled: { label: 'Sandbox', color: 'text-cyan-400', bg: 'bg-cyan-500/10', icon: Shield },
  production_enabled: { label: 'Production', color: 'text-green-400', bg: 'bg-green-500/10', icon: CheckCircle },
};

const FILTER_TABS = [
  { key: 'all', label: 'All Entities' },
  { key: 'submitted', label: 'Pending Review' },
  { key: 'approved', label: 'Authorized' },
  { key: 'rejected', label: 'Revoked' },
  { key: 'draft', label: 'Incomplete' },
];

export function AdminOrganizationsPage() {
  const navigate = useNavigate();
  const {
    organizations, allOrganizations, isLoading,
    statusFilter, setStatusFilter,
    approveOrganization, rejectOrganization, reload
  } = useOrganizations();

  const [searchQuery, setSearchQuery] = useState('');
  const [quickApproveOrg, setQuickApproveOrg] = useState<any>(null);
  const [quickRejectOrg, setQuickRejectOrg] = useState<any>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const filteredOrgs = organizations.filter(org =>
    org.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    org.official_email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    org.organization_type_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    org.created_by_email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusConfig = (status: string) => {
    return STATUS_CONFIG[status] || { label: status, color: 'text-gray-500', bg: 'bg-slate-500/10', icon: Clock };
  };

  const handleQuickApprove = async () => {
    if (!quickApproveOrg) return;
    setIsProcessing(true);
    try {
      await approveOrganization(quickApproveOrg.id, 'medium');
      setQuickApproveOrg(null);
      toast.success('Organization approved successfully');
    } catch (e) {
      // Error already handled by hook
    } finally {
      setIsProcessing(false);
    }
  };

  const handleQuickReject = async () => {
    if (!quickRejectOrg || !rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }
    setIsProcessing(true);
    try {
      await rejectOrganization(quickRejectOrg.id, rejectionReason);
      setQuickRejectOrg(null);
      setRejectionReason('');
      toast.success('Organization application rejected');
    } catch (e) {
      // Error already handled by hook
    } finally {
      setIsProcessing(false);
    }
  };

  const statusCounts = {
    all: allOrganizations.length,
    submitted: allOrganizations.filter(o => ['submitted', 'under_review', 'pending'].includes(o.status)).length,
    approved: allOrganizations.filter(o => o.status === 'approved').length,
    rejected: allOrganizations.filter(o => o.status === 'rejected').length,
    draft: allOrganizations.filter(o => ['draft', 'account_creation', 'org_details', 'use_case', 'authorization'].includes(o.status)).length,
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32 min-h-[70vh] bg-gray-50">
        <div className="text-center space-y-6">
          <div className="relative">
            <div className="w-20 h-20 border-t-2 border-indigo-500 rounded-full animate-spin mx-auto" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Building2 className="w-8 h-8 text-indigo-400 animate-pulse" />
            </div>
          </div>
          <p className="text-gray-500 font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
            Scanning Entity Registry...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-32 space-y-12 font-poppins">
      
      {/* High-Fidelity Header */}
      <div className="relative group">
        <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-indigo-500/10 rounded-[60px] blur-3xl opacity-50 transition-opacity duration-1000" />
        
        <div className="relative overflow-hidden rounded-b-[64px] bg-white border-b border-gray-200 pt-20 pb-28 px-10 lg:px-16 shadow-2xl backdrop-blur-3xl">
          <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none rotate-12">
             <Layers size={400} className="text-indigo-400" />
          </div>
          
          <div className="max-w-[1500px] mx-auto relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-12">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 shadow-inner">
                <Building2 className="w-4 h-4 text-indigo-400" />
                <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Global Entity Registry</span>
              </div>
              <h1 className="text-5xl lg:text-7xl font-bold text-gray-900 tracking-tight leading-[1.1]">
                Institutional <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-indigo-400">Index.</span>
              </h1>
              <p className="text-gray-500 text-xl font-medium leading-relaxed max-w-2xl">
                Comprehensive oversight of all organizations within the trust ecosystem. 
                Manage authorization states, review compliance, and audit institutional nodes.
              </p>
            </div>
            <div className="flex gap-4">
              <Button 
                onClick={reload}
                variant="outline"
                className="h-14 px-8 rounded-2xl border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-900 font-bold backdrop-blur-xl transition-all"
              >
                <Loader2 className={cn("w-5 h-5 mr-3", isProcessing && "animate-spin")} />
                Refresh Registry
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-10 lg:px-16 space-y-12">
        
        {/* Registry Health Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { label: 'Total Entities', val: allOrganizations.length, icon: Building2, color: 'indigo' },
            { label: 'Pending Review', val: statusCounts.submitted, icon: Clock, color: 'amber' },
            { label: 'Authorized', val: statusCounts.approved, icon: Verified, color: 'emerald' },
            { label: 'Revoked/Rejected', val: statusCounts.rejected, icon: XCircle, color: 'rose' },
          ].map((stat, i) => (
            <div key={i} className="relative group p-8 rounded-[40px] bg-white border border-gray-100 hover:border-gray-200 transition-all shadow-inner overflow-hidden">
               <div className={cn(
                 "absolute top-0 right-0 p-8 opacity-5 pointer-events-none translate-x-4 translate-y-[-4px]",
                 stat.color === 'indigo' && "text-indigo-400",
                 stat.color === 'amber' && "text-amber-400",
                 stat.color === 'emerald' && "text-emerald-400",
                 stat.color === 'rose' && "text-rose-400"
               )}>
                  <stat.icon size={80} />
               </div>
               <div className="relative z-10 space-y-2">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{stat.label}</p>
                  <p className="text-4xl font-bold text-gray-900">{stat.val}</p>
               </div>
            </div>
          ))}
        </div>

        {/* Search and Filter HUD */}
        <div className="flex flex-col lg:flex-row gap-6 items-center">
          <div className="flex-1 w-full relative group">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-400 transition-colors w-5 h-5" />
            <Input
              placeholder="Filter by organization name, email, or registry ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-16 pl-16 rounded-[24px] bg-white border-gray-100 focus:ring-indigo-500/20 text-gray-900 font-medium"
            />
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 w-full lg:w-auto no-scrollbar">
            {FILTER_TABS.map(tab => (
              <Button
                key={tab.key}
                onClick={() => setStatusFilter(tab.key)}
                className={cn(
                  "h-14 px-6 rounded-2xl font-bold transition-all whitespace-nowrap",
                  statusFilter === tab.key 
                    ? "bg-indigo-600 text-gray-900 shadow-lg shadow-indigo-600/20" 
                    : "bg-white border border-gray-100 text-gray-500 hover:text-gray-900"
                )}
              >
                {tab.label}
                <Badge className="ml-3 bg-white/10 text-gray-900 border-0 text-[10px]">
                  {statusCounts[tab.key as keyof typeof statusCounts] ?? 0}
                </Badge>
              </Button>
            ))}
          </div>
        </div>

        {/* Registry Feed */}
        <div className="grid grid-cols-1 gap-6">
          {filteredOrgs.length === 0 ? (
            <div className="py-32 text-center space-y-6 bg-white/80 rounded-[48px] border-2 border-dashed border-gray-100">
              <div className="h-24 w-24 rounded-[32px] bg-gray-50 flex items-center justify-center mx-auto text-slate-700 shadow-inner">
                <Building2 size={48} />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-gray-900">Registry Empty</h3>
                <p className="text-gray-400 max-w-sm mx-auto font-medium">No entities matched your current filter parameters in the global registry.</p>
              </div>
            </div>
          ) : (
            filteredOrgs.map((org) => {
              const config = getStatusConfig(org.status);
              const StatusIcon = config.icon;
              const isActionable = ['submitted', 'pending', 'under_review', 'verified'].includes(org.status);

              return (
                <div 
                  key={org.id}
                  className="group relative"
                >
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-white/10 to-transparent rounded-[40px] opacity-0 group-hover:opacity-100 transition-opacity" />
                  <Card className="relative bg-white/80 border border-gray-100 rounded-[40px] overflow-hidden backdrop-blur-xl shadow-2xl transition-all group-hover:translate-y-[-2px]">
                    <CardContent className="p-10">
                      <div className="flex flex-col xl:flex-row items-center justify-between gap-12">
                        {/* Info Block */}
                        <div className="flex flex-col md:flex-row items-center gap-10 flex-1 w-full">
                           <div className={cn(
                             "h-24 w-24 rounded-[32px] flex items-center justify-center border transition-all group-hover:scale-110 group-hover:rotate-3 shadow-2xl",
                             config.bg.replace('10', '20'), config.color, "border-gray-100 shadow-inner"
                           )}>
                              <Building2 size={40} />
                           </div>
                           <div className="space-y-4 flex-1 text-center md:text-left min-w-0">
                              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                                 <h3 className="text-2xl font-bold text-gray-900 truncate max-w-md">{org.name}</h3>
                                 <Badge className={cn("px-4 py-1 rounded-full border-0 font-black text-[9px] uppercase tracking-[0.2em] shadow-lg", config.bg, config.color)}>
                                    {config.label}
                                 </Badge>
                                 {org.registration_role && (
                                   <Badge variant="outline" className="border-gray-200 text-gray-400 text-[9px] font-black uppercase tracking-widest px-3 py-1">
                                     {org.registration_role}
                                   </Badge>
                                 )}
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                 <div className="flex items-center justify-center md:justify-start gap-3 text-gray-500 font-medium">
                                    <Tag className="w-4 h-4 text-indigo-400" />
                                    <span className="truncate">{org.organization_type_name || 'N/A'}</span>
                                 </div>
                                 <div className="flex items-center justify-center md:justify-start gap-3 text-gray-500 font-medium">
                                    <Mail className="w-4 h-4 text-indigo-400" />
                                    <span className="truncate">{org.official_email}</span>
                                 </div>
                                 <div className="flex items-center justify-center md:justify-start gap-3 text-gray-500 font-medium">
                                    <MapPin className="w-4 h-4 text-indigo-400" />
                                    <span className="truncate">{org.city ? `${org.city}, ` : ''}{org.country}</span>
                                 </div>
                              </div>
                           </div>
                        </div>

                        {/* Actions Block */}
                        <div className="flex items-center gap-4 flex-shrink-0 w-full xl:w-auto border-t xl:border-t-0 pt-8 xl:pt-0 border-gray-100">
                          <Button
                            variant="outline"
                            className="flex-1 xl:flex-none h-14 px-8 rounded-2xl border-gray-100 bg-gray-50 hover:bg-gray-100 text-gray-900 font-bold transition-all"
                            onClick={() => {
                              if (org.status === 'approved' || org.status === 'suspended') {
                                navigate(`/admin/organizations/${org.id}/details`);
                              } else {
                                navigate(`/admin/organizations/${org.id}/review`);
                              }
                            }}
                          >
                            <Eye className="w-5 h-5 mr-3" />
                            {org.status === 'approved' || org.status === 'suspended' ? 'Manage Entity' : 'Full Audit'}
                          </Button>
                          {isActionable && (
                            <>
                              <Button
                                className="flex-1 xl:flex-none h-14 px-8 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-gray-900 font-bold shadow-lg shadow-emerald-600/20 transition-all"
                                onClick={() => setQuickApproveOrg(org)}
                              >
                                <CheckCircle className="w-5 h-5 mr-3" />
                                Approve
                              </Button>
                              <Button
                                variant="outline"
                                className="h-14 w-14 p-0 rounded-2xl border-gray-100 bg-gray-50 hover:bg-rose-500/10 hover:text-rose-400 hover:border-rose-500/30 text-gray-400 transition-all"
                                onClick={() => setQuickRejectOrg(org)}
                              >
                                <XCircle className="w-5 h-5" />
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Modern Holographic Dialogs */}
      <Dialog open={!!quickApproveOrg} onOpenChange={() => setQuickApproveOrg(null)}>
        <DialogContent className="max-w-md bg-white border border-gray-200 rounded-[40px] shadow-3xl backdrop-blur-3xl overflow-hidden p-0 font-poppins">
          <div className="bg-emerald-600 p-8 text-gray-900 relative">
             <div className="absolute top-0 right-0 p-6 opacity-20 rotate-12">
                <CheckCircle size={80} />
             </div>
             <DialogHeader className="relative z-10">
                <DialogTitle className="text-2xl font-bold tracking-tight">Entity Authorization</DialogTitle>
             </DialogHeader>
          </div>
          <div className="p-8 space-y-8 text-gray-900">
            <p className="text-gray-600 font-medium">
              You are about to authorize <strong className="text-gray-900">{quickApproveOrg?.name}</strong> as a verified participant in the national digital identity ecosystem.
            </p>
            <div className="space-y-4 bg-gray-50 p-6 rounded-3xl border border-gray-100 shadow-inner">
               {[
                 'Activates all cryptographic endpoints',
                 'Enables credential issuance capabilities',
                 'Syncs organization profile with registry'
               ].map((item, i) => (
                 <div key={i} className="flex items-center gap-3 text-xs font-bold text-emerald-400">
                    <CheckCircle size={14} />
                    <span>{item}</span>
                 </div>
               ))}
            </div>
            <div className="flex gap-4">
              <Button variant="outline" onClick={() => setQuickApproveOrg(null)} className="flex-1 h-14 rounded-2xl border-gray-100 bg-gray-50 hover:bg-gray-100 text-gray-900 font-bold">Cancel</Button>
              <Button
                className="flex-1 h-14 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-gray-900 font-bold shadow-lg shadow-emerald-600/20"
                onClick={handleQuickApprove}
                disabled={isProcessing}
              >
                {isProcessing ? 'Processing...' : 'Authorize Entity'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!quickRejectOrg} onOpenChange={() => { setQuickRejectOrg(null); setRejectionReason(''); }}>
        <DialogContent className="max-w-md bg-white border border-gray-200 rounded-[40px] shadow-3xl backdrop-blur-3xl overflow-hidden p-0 font-poppins">
          <div className="bg-rose-600 p-8 text-gray-900 relative">
             <div className="absolute top-0 right-0 p-6 opacity-20 rotate-12">
                <XCircle size={80} />
             </div>
             <DialogHeader className="relative z-10">
                <DialogTitle className="text-2xl font-bold tracking-tight">Application Rejection</DialogTitle>
             </DialogHeader>
          </div>
          <div className="p-8 space-y-8 text-gray-900">
            <div className="p-6 bg-gray-50 border border-gray-100 rounded-3xl space-y-1">
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Rejecting Application For</p>
              <p className="text-xl font-bold text-gray-900">{quickRejectOrg?.name}</p>
            </div>
            <div className="space-y-3">
              <Label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">Forensic Rejection Reason</Label>
              <textarea
                placeholder="Detail the compliance failure or policy violation..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="w-full h-32 px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-gray-900 font-medium focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500/30 transition-all outline-none resize-none"
              />
            </div>
            <div className="flex gap-4">
              <Button variant="outline" onClick={() => { setQuickRejectOrg(null); setRejectionReason(''); }} className="flex-1 h-14 rounded-2xl border-gray-100 bg-gray-50 hover:bg-gray-100 text-gray-900 font-bold">Cancel</Button>
              <Button
                className="flex-1 h-14 rounded-2xl bg-rose-600 hover:bg-rose-500 text-gray-900 font-bold shadow-lg shadow-rose-600/20"
                onClick={handleQuickReject}
                disabled={isProcessing || !rejectionReason.trim()}
              >
                {isProcessing ? 'Processing...' : 'Confirm Rejection'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
