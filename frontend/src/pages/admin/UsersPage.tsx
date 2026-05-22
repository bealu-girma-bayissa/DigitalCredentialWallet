import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { 
  Search, 
  UserCheck, 
  UserX, 
  Filter,
  RefreshCw,
  Users as UsersIcon,
  Shield,
  Activity,
  Layers,
  Zap,
  Cpu,
  Lock,
  Unlock,
  Smartphone,
  Globe,
  MoreVertical,
  Fingerprint,
  Mail,
  Phone,
  ArrowRight,
  ShieldCheck,
  ShieldAlert
} from 'lucide-react';
import { useUsers } from '@/modules/admin/features/users/users.hook';
import { usersApi } from '@/modules/admin/features/users/users.api';
import { Loader } from '@/shared/components/Loader';
import { toast } from 'sonner';
import { cn } from '@/shared/utils/cn';

export function AdminUsersPage() {
  const [selectedRole, setSelectedRole] = useState<string | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [suspendConfirmDialog, setSuspendConfirmDialog] = useState<{ open: boolean; userId: string; userName: string }>({ open: false, userId: '', userName: '' });
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [reactivateConfirmDialog, setReactivateConfirmDialog] = useState<{ open: boolean; userId: string; userName: string }>({ open: false, userId: '', userName: '' });
  const [isSuspending, setIsSuspending] = useState(false);
  
  const { users, isLoading, reload } = useUsers(selectedRole);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      toast.error('Please enter a National ID or Keyword to search');
      return;
    }
    
    setIsSearching(true);
    try {
      const result = await usersApi.searchHolderByNationalId(searchQuery);
      toast.success('Identity node located');
      console.log('Search result:', result);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Identity not found in registry');
    } finally {
      setIsSearching(false);
    }
  };

  const handleActivate = async (userId: string, nationalId: string) => {
    try {
      await usersApi.activateHolder(userId);
      toast.success(`Identity ${nationalId} activated`);
      reload();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Activation protocol failed');
    }
  };

  const handleDeactivate = async (userId: string, nationalId: string) => {
    try {
      await usersApi.deactivateHolder(userId);
      toast.success(`Identity ${nationalId} restricted`);
      reload();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Restriction protocol failed');
    }
  };

  const handleSuspendUser = async () => {
    if (!suspendConfirmDialog.userId) return;
    
    setIsSuspending(true);
    try {
      await usersApi.suspendUser(suspendConfirmDialog.userId);
      toast.success(`User ${suspendConfirmDialog.userName} suspended`);
      setSuspendConfirmDialog({ open: false, userId: '', userName: '' });
      reload();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Suspension protocol failed');
    } finally {
      setIsSuspending(false);
    }
  };

  const handleReactivateUser = async () => {
    if (!reactivateConfirmDialog.userId) return;
    
    setIsSuspending(true);
    try {
      await usersApi.reactivateUser(reactivateConfirmDialog.userId);
      toast.success(`User ${reactivateConfirmDialog.userName} reactivated`);
      setReactivateConfirmDialog({ open: false, userId: '', userName: '' });
      reload();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Reactivation protocol failed');
    } finally {
      setIsSuspending(false);
    }
  };

  const openSuspendDialog = (userId: string, userName: string) => {
    setSuspendConfirmDialog({ open: true, userId, userName });
  };

  const openReactivateDialog = (userId: string, userName: string) => {
    setReactivateConfirmDialog({ open: true, userId, userName });
  };

  const roleFilters = [
    { value: undefined, label: 'All Identities', count: users.length },
    { value: 'holder', label: 'Holders' },
    { value: 'issuer', label: 'Issuers' },
    { value: 'verifier', label: 'Verifiers' },
    { value: 'admin', label: 'Admins' },
  ];

  const filteredUsers = users.filter(user => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      user.username?.toLowerCase().includes(query) ||
      user.email?.toLowerCase().includes(query) ||
      user.national_id?.toLowerCase().includes(query) ||
      user.phone_number?.toLowerCase().includes(query)
    );
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32 min-h-[70vh] bg-[#F7F5F0]">
        <div className="text-center space-y-6">
          <div className="relative">
            <div className="w-20 h-20 border-t-2 border-[#D4A953] rounded-full animate-spin mx-auto" />
            <div className="absolute inset-0 flex items-center justify-center">
              <UsersIcon className="w-8 h-8 text-[#D4A953] animate-pulse" />
            </div>
          </div>
          <p className="text-[#7A8580] font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
            Synchronizing Global Identity Index...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F5F0] pb-12 space-y-8 font-poppins">
      
      {/* Header */}
      <div className="relative bg-white border-b border-[#E2DDD4] overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-[0.02] pointer-events-none rotate-12">
          <Fingerprint size={280} className="text-[#D4A953]" />
        </div>
        <div className="absolute bottom-0 left-10 p-4 opacity-[0.02] pointer-events-none -rotate-12">
          <UsersIcon size={180} className="text-[#D4A953]" />
        </div>

        <div className="relative max-w-[1500px] mx-auto px-6 lg:px-10 pt-12 pb-16">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
            <div className="space-y-6 max-w-3xl flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4A953]/10 border border-[#D4A953]/20 shadow-inner">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#D4A953]" />
                  <span className="text-[9px] font-black text-[#D4A953] uppercase tracking-wider">Global Access Control Terminal</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A3A2A]/10 border border-[#1A3A2A]/20">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1A3A2A] animate-pulse" />
                  <span className="text-[9px] font-black text-[#1A3A2A] uppercase tracking-wider">System Online</span>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[#D4A953] text-xs font-bold uppercase tracking-widest leading-none">User Management</p>
                <h1 className="text-3xl lg:text-4xl font-extrabold text-[#1A2820] tracking-tight">
                  Identity Vault
                </h1>
                <p className="text-[#7A8580] text-sm lg:text-base font-medium leading-relaxed max-w-xl">
                  Comprehensive oversight of all platform participants. Manage lifecycle, 
                  verify national IDs, and enforce ecosystem-wide access protocols.
                </p>
              </div>

              <div className="flex flex-wrap gap-4 pt-1">
                <Button 
                  onClick={reload}
                  variant="outline"
                  className="h-11 px-6 rounded-xl border-[#E2DDD4] bg-[#FAFAF7] hover:bg-[#F5F0E8] text-[#1A2820] font-bold text-sm shadow-sm transition-all"
                >
                  <RefreshCw className={cn("w-4 h-4 mr-2", isSuspending && "animate-spin")} />
                  Refresh Index
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-6 lg:px-10 -mt-6 relative z-10 space-y-8">
        
        {/* Registry Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'Total Identities', val: users.length, icon: UsersIcon, accent: 'bg-[#D4A953]/10 text-[#D4A953] border-[#D4A953]/20' },
            { label: 'Active Sessions', val: users.filter(u => u.is_active).length, icon: UserCheck, accent: 'bg-[#1A3A2A]/10 text-[#1A3A2A] border-[#1A3A2A]/20' },
            { label: 'Restricted Nodes', val: users.filter(u => !u.is_active).length, icon: UserX, accent: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
            { label: 'System Admins', val: users.filter(u => u.role === 'admin').length, icon: Shield, accent: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
          ].map((stat, i) => (
            <div key={i} className="bg-white border border-[#E2DDD4] rounded-2xl p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden">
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

        {/* Identity Search & Filter HUD */}
        <Card className="bg-white/80 border border-gray-100 rounded-[48px] p-10 shadow-3xl backdrop-blur-3xl">
           <div className="space-y-8">
              <div className="flex flex-col lg:flex-row gap-6 items-center">
                 <div className="flex-1 w-full relative group">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-400 transition-colors w-5 h-5" />
                    <Input
                      placeholder="Trace by National ID, Email, Phone, or Cryptographic ID..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                      className="h-16 pl-16 rounded-[24px] bg-gray-50 border-gray-100 focus:ring-indigo-500/20 text-gray-900 font-medium shadow-inner"
                    />
                 </div>
                 <Button 
                   onClick={handleSearch} 
                   disabled={isSearching}
                   className="h-16 px-10 rounded-[24px] bg-indigo-600 hover:bg-indigo-500 text-gray-900 font-bold transition-all shadow-xl shadow-indigo-600/20"
                 >
                    {isSearching ? <RefreshCw className="h-5 w-5 animate-spin" /> : 'Execute Trace'}
                 </Button>
              </div>

              <div className="flex flex-wrap gap-3">
                 {roleFilters.map((filter) => (
                    <Button
                      key={filter.label}
                      onClick={() => setSelectedRole(filter.value)}
                      className={cn(
                        "h-12 px-6 rounded-2xl font-bold transition-all",
                        selectedRole === filter.value 
                          ? "bg-indigo-600 text-gray-900 shadow-lg shadow-indigo-600/20" 
                          : "bg-gray-50 border border-gray-100 text-gray-500 hover:text-gray-900"
                      )}
                    >
                      {filter.label}
                      {filter.count !== undefined && (
                        <Badge className="ml-3 bg-white/10 text-gray-900 border-0 text-[10px]">
                          {filter.count}
                        </Badge>
                      )}
                    </Button>
                 ))}
              </div>
           </div>
        </Card>

        {/* Identity Grid */}
        <div className="grid grid-cols-1 gap-6">
          {filteredUsers.length === 0 ? (
            <div className="py-32 text-center space-y-6 bg-white/80 rounded-[48px] border-2 border-dashed border-gray-100">
              <div className="h-24 w-24 rounded-[32px] bg-gray-50 flex items-center justify-center mx-auto text-slate-700 shadow-inner">
                <UsersIcon size={48} />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-gray-900">Registry Entry Not Found</h3>
                <p className="text-gray-400 max-w-sm mx-auto font-medium">No identities match your current trace parameters in the global index.</p>
              </div>
            </div>
          ) : (
            filteredUsers.map((user) => (
              <div key={user.id} className="group relative">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-white/10 to-transparent rounded-[40px] opacity-0 group-hover:opacity-100 transition-opacity" />
                <Card className="relative bg-white/80 border border-gray-100 rounded-[40px] overflow-hidden backdrop-blur-xl shadow-2xl transition-all group-hover:translate-y-[-2px]">
                  <CardContent className="p-10">
                    <div className="flex flex-col xl:flex-row items-center justify-between gap-12">
                      
                      {/* Identity Profile Block */}
                      <div className="flex flex-col md:flex-row items-center gap-10 flex-1 w-full">
                         <div className="h-24 w-24 rounded-[32px] bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 group-hover:scale-110 group-hover:rotate-3 shadow-inner transition-all flex-shrink-0">
                            <Fingerprint size={40} />
                         </div>
                         <div className="space-y-4 flex-1 text-center md:text-left min-w-0">
                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                               <h3 className="text-2xl font-bold text-gray-900 truncate max-w-md">{user.identity?.full_name || user.username}</h3>
                               <Badge className={cn(
                                 "px-4 py-1 rounded-full border-0 font-black text-[9px] uppercase tracking-[0.2em] shadow-lg",
                                 user.is_active ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
                               )}>
                                  {user.is_active ? 'Active Node' : 'Restricted'}
                               </Badge>
                               <Badge variant="outline" className={cn(
                                 "border-gray-200 text-[9px] font-black uppercase tracking-widest px-3 py-1",
                                 user.role === 'admin' ? "text-rose-400" : "text-gray-400"
                               )}>
                                 {user.role}
                               </Badge>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                               <div className="flex items-center justify-center md:justify-start gap-3 text-gray-500 font-medium">
                                  <Mail className="w-4 h-4 text-indigo-400" />
                                  <span className="truncate">{user.email}</span>
                               </div>
                               <div className="flex items-center justify-center md:justify-start gap-3 text-gray-500 font-medium">
                                  <Smartphone className="w-4 h-4 text-indigo-400" />
                                  <span className="truncate">{user.phone_number || 'N/A'}</span>
                               </div>
                               <div className="flex items-center justify-center md:justify-start gap-3 text-gray-500 font-medium">
                                  <Shield className="w-4 h-4 text-indigo-400" />
                                  <span className="truncate">ID: {user.national_id || 'N/A'}</span>
                               </div>
                            </div>
                         </div>
                      </div>

                      {/* Access Control HUD */}
                      <div className="flex items-center gap-4 flex-shrink-0 w-full xl:w-auto border-t xl:border-t-0 pt-8 xl:pt-0 border-gray-100">
                        {user.role === 'holder' && (
                          <Button
                            variant="outline"
                            className={cn(
                              "flex-1 xl:flex-none h-14 px-8 rounded-2xl border-gray-100 font-bold transition-all",
                              user.is_active 
                                ? "bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 hover:border-rose-500/30" 
                                : "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 hover:border-emerald-500/30"
                            )}
                            onClick={() => user.is_active ? handleDeactivate(user.id, user.national_id || '') : handleActivate(user.id, user.national_id || '')}
                          >
                             {user.is_active ? <UserX className="w-5 h-5 mr-3" /> : <UserCheck className="w-5 h-5 mr-3" />}
                             {user.is_active ? 'Restrict Node' : 'Activate Node'}
                          </Button>
                        )}
                        {user.role !== 'holder' && (
                           <Button
                             variant="outline"
                             className={cn(
                               "flex-1 xl:flex-none h-14 px-8 rounded-2xl border-gray-100 font-bold transition-all",
                               user.is_active 
                                 ? "bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 hover:border-rose-500/30" 
                                 : "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 hover:border-emerald-500/30"
                             )}
                             onClick={() => user.is_active ? openSuspendDialog(user.id, user.username || user.email || '') : openReactivateDialog(user.id, user.username || user.email || '')}
                           >
                              {user.is_active ? <Lock className="w-5 h-5 mr-3" /> : <Unlock className="w-5 h-5 mr-3" />}
                              {user.is_active ? 'Suspend Access' : 'Restore Access'}
                           </Button>
                        )}
                        <Button
                          variant="outline"
                          className="flex-1 xl:flex-none h-14 px-8 rounded-2xl border-gray-100 hover:bg-gray-50 text-slate-700 font-bold transition-all"
                          onClick={() => {
                            setSelectedUser(user);
                            setIsDetailsDialogOpen(true);
                          }}
                        >
                          <Search className="w-5 h-5 mr-3 text-indigo-500" />
                          View Details
                        </Button>
                        <Button
                          variant="ghost"
                          className="h-14 w-14 p-0 rounded-2xl border border-gray-100 bg-gray-50 text-gray-400 hover:text-gray-900"
                        >
                           <MoreVertical size={20} />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modern Holographic Alerts */}
      <AlertDialog open={suspendConfirmDialog.open} onOpenChange={(open) => setSuspendConfirmDialog({ ...suspendConfirmDialog, open })}>
        <AlertDialogContent className="bg-white border border-gray-200 rounded-[40px] shadow-3xl text-gray-900 font-poppins p-0 overflow-hidden">
          <div className="bg-rose-600 p-8 text-gray-900 relative">
             <div className="absolute top-0 right-0 p-6 opacity-20 rotate-12">
                <ShieldAlert size={80} />
             </div>
             <AlertDialogHeader className="relative z-10">
                <AlertDialogTitle className="text-2xl font-bold tracking-tight">Identity Suspension</AlertDialogTitle>
                <AlertDialogDescription className="text-rose-100/70 font-medium">
                  Protocol: Revoking all active access tokens for <strong className="text-gray-900">{suspendConfirmDialog.userName}</strong>.
                </AlertDialogDescription>
             </AlertDialogHeader>
          </div>
          <div className="p-8 space-y-6">
            <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 shadow-inner space-y-3">
              {[
                'Invalidate all active sessions immediately',
                'Block all future authentication attempts',
                'Maintain forensic audit trail for this identity'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 text-xs font-bold text-rose-400">
                   <Lock size={14} />
                   <span>{item}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-4">
              <AlertDialogCancel disabled={isSuspending} className="flex-1 h-14 rounded-2xl border-gray-100 bg-gray-50 text-gray-900 hover:bg-gray-100 font-bold">Cancel</AlertDialogCancel>
              <AlertDialogAction 
                onClick={handleSuspendUser} 
                disabled={isSuspending}
                className="flex-1 h-14 rounded-2xl bg-rose-600 hover:bg-rose-500 text-gray-900 font-bold border-0 shadow-lg shadow-rose-600/20"
              >
                {isSuspending ? 'Executing...' : 'Suspend Node'}
              </AlertDialogAction>
            </div>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={reactivateConfirmDialog.open} onOpenChange={(open) => setReactivateConfirmDialog({ ...reactivateConfirmDialog, open })}>
        <AlertDialogContent className="bg-white border border-gray-200 rounded-[40px] shadow-3xl text-gray-900 font-poppins p-0 overflow-hidden">
          <div className="bg-emerald-600 p-8 text-gray-900 relative">
             <div className="absolute top-0 right-0 p-6 opacity-20 rotate-12">
                <ShieldCheck size={80} />
             </div>
             <AlertDialogHeader className="relative z-10">
                <AlertDialogTitle className="text-2xl font-bold tracking-tight">Identity Restoration</AlertDialogTitle>
                <AlertDialogDescription className="text-emerald-100/70 font-medium">
                  Protocol: Restoring cryptographic access for <strong className="text-gray-900">{reactivateConfirmDialog.userName}</strong>.
                </AlertDialogDescription>
             </AlertDialogHeader>
          </div>
          <div className="p-8 space-y-6">
            <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 shadow-inner space-y-3">
              {[
                'Enable authentication protocols',
                'Restore access to credential vaults',
                'Log restoration event in forensic stream'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 text-xs font-bold text-emerald-400">
                   <Unlock size={14} />
                   <span>{item}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-4">
              <AlertDialogCancel disabled={isSuspending} className="flex-1 h-14 rounded-2xl border-gray-100 bg-gray-50 text-gray-900 hover:bg-gray-100 font-bold">Cancel</AlertDialogCancel>
              <AlertDialogAction 
                onClick={handleReactivateUser} 
                disabled={isSuspending}
                className="flex-1 h-14 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-gray-900 font-bold border-0 shadow-lg shadow-emerald-600/20"
              >
                {isSuspending ? 'Executing...' : 'Restore Node'}
              </AlertDialogAction>
            </div>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      {/* User Details Dossier Dialog */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="max-w-2xl bg-white border border-gray-200 rounded-[32px] shadow-3xl text-gray-900 font-poppins p-0 overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-800 p-8 text-white relative">
            <div className="absolute top-0 right-0 p-6 opacity-10 rotate-12">
               <Fingerprint size={120} />
            </div>
            <div className="relative z-10 space-y-2">
               <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20">
                 <ShieldCheck className="w-3.5 h-3.5 text-indigo-200" />
                 <span className="text-[9px] font-black text-indigo-100 uppercase tracking-widest">Identity Dossier</span>
               </div>
               <DialogTitle className="text-3xl font-bold tracking-tight">
                 {selectedUser?.identity?.full_name || selectedUser?.username}
               </DialogTitle>
               <DialogDescription className="text-indigo-200/80 font-medium">
                 Ecosystem Node Reference: <code className="bg-white/10 px-2 py-0.5 rounded text-white text-xs">{selectedUser?.id}</code>
               </DialogDescription>
            </div>
          </div>

          <div className="p-8 space-y-6 max-h-[60vh] overflow-y-auto">
            {/* Profile Information */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Profile Information</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-6 rounded-2xl border border-gray-100 shadow-inner">
                <div>
                  <span className="block text-[10px] text-gray-400 font-black uppercase">Email Address</span>
                  <span className="text-sm font-semibold text-slate-800 flex items-center gap-1.5 mt-1">
                    <Mail className="w-4 h-4 text-indigo-500" />
                    {selectedUser?.email}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-gray-400 font-black uppercase">Phone Number</span>
                  <span className="text-sm font-semibold text-slate-800 flex items-center gap-1.5 mt-1">
                    <Smartphone className="w-4 h-4 text-indigo-500" />
                    {selectedUser?.phone_number || 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-gray-400 font-black uppercase">National Identity ID</span>
                  <span className="text-sm font-semibold text-slate-800 flex items-center gap-1.5 mt-1">
                    <Shield className="w-4 h-4 text-indigo-500" />
                    {selectedUser?.national_id || 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-gray-400 font-black uppercase">National ID Status</span>
                  <span className="inline-flex items-center gap-1 mt-1">
                    <Badge className={cn(
                      "px-2.5 py-0.5 rounded-full border-0 text-[10px] font-black uppercase tracking-wider",
                      selectedUser?.national_id_verified ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400"
                    )}>
                      {selectedUser?.national_id_verified ? 'VERIFIED' : 'PENDING'}
                    </Badge>
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-gray-400 font-black uppercase">Ecosystem Role</span>
                  <span className="inline-flex items-center gap-1 mt-1">
                    <Badge className="px-2.5 py-0.5 rounded-full bg-indigo-50/10 text-indigo-400 border-0 text-[10px] font-black uppercase tracking-wider">
                      {selectedUser?.role}
                    </Badge>
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-gray-400 font-black uppercase">Node Status</span>
                  <span className="inline-flex items-center gap-1 mt-1">
                    <Badge className={cn(
                      "px-2.5 py-0.5 rounded-full border-0 text-[10px] font-black uppercase tracking-wider",
                      selectedUser?.is_active ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
                    )}>
                      {selectedUser?.is_active ? 'ACTIVE' : 'RESTRICTED'}
                    </Badge>
                  </span>
                </div>
              </div>
            </div>

            {/* Cryptographic DID */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Decentralized Identifier (DID)</h4>
              <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 flex items-center justify-between gap-4">
                <code className="text-xs font-mono text-indigo-700 break-all select-all flex-1">{selectedUser?.did || 'did:key:not_provisioned_yet'}</code>
                <Badge variant="outline" className="border-indigo-200 text-indigo-500 bg-white uppercase text-[8px] font-black tracking-wider flex-shrink-0">
                  did:key
                </Badge>
              </div>
            </div>

            {/* Wallet Integration Details */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Active Wallet Profile</h4>
              {selectedUser?.wallet ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-6 rounded-2xl border border-gray-100 shadow-inner">
                  <div>
                    <span className="block text-[10px] text-gray-400 font-black uppercase">Wallet Name</span>
                    <span className="text-sm font-semibold text-slate-800 mt-1 block">{selectedUser.wallet.name}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-gray-400 font-black uppercase">Device Association ID</span>
                    <span className="text-sm font-semibold text-slate-800 mt-1 block truncate">{selectedUser.wallet.device_id}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-gray-400 font-black uppercase">Wallet Node UUID</span>
                    <span className="text-xs font-mono text-gray-500 mt-1 block truncate">{selectedUser.wallet.id}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-gray-400 font-black uppercase">Wallet Provisioned</span>
                    <span className="text-sm font-semibold text-slate-800 mt-1 block">
                      {new Date(selectedUser.wallet.created_at).toLocaleString()}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-6 text-center rounded-2xl border border-dashed border-gray-200 bg-white text-gray-400 font-medium text-sm">
                  No active hardware/mobile wallet registered to this node.
                </div>
              )}
            </div>

            {/* System Events */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Ecosystem Timeline</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-6 rounded-2xl border border-gray-100 shadow-inner">
                <div>
                  <span className="block text-[10px] text-gray-400 font-black uppercase">Registration Date</span>
                  <span className="text-sm font-semibold text-slate-800 mt-1 block">
                    {selectedUser?.created_at ? new Date(selectedUser.created_at).toLocaleString() : 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-gray-400 font-black uppercase">Last Registry Synchronization</span>
                  <span className="text-sm font-semibold text-slate-800 mt-1 block">
                    {selectedUser?.last_sync_at ? new Date(selectedUser.last_sync_at).toLocaleString() : 'Never Sync'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="bg-gray-50 p-6 border-t border-gray-100">
            <Button onClick={() => setIsDetailsDialogOpen(false)} className="w-full sm:w-auto h-12 px-8 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">
              Close Dossier
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
