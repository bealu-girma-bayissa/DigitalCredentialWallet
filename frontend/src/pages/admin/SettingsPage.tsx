import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Settings, 
  Shield, 
  Bell, 
  User, 
  Lock, 
  Eye, 
  EyeOff, 
  Save, 
  Mail,
  Phone,
  Calendar,
  Key,
  Smartphone,
  LogOut,
  Activity,
  Layers,
  Zap,
  Cpu,
  Verified,
  Globe,
  MoreVertical,
  Fingerprint,
  Building2,
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  Terminal,
  History,
  Database,
  Monitor,
  Search,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { useNavigate } from 'react-router-dom';
import { Loader } from '@/shared/components/Loader';
import {
  useAdminProfile,
  useUpdateProfile,
  useChangePassword,
  useNotificationPreferences,
  useUpdateNotificationPreferences,
  useSecuritySettings,
  useDisableTwoFactor,
  useEnableTwoFactor,
  useActiveSessions,
} from '@/modules/admin/features/settings';
import { cn } from '@/shared/utils/cn';

export function AdminSettingsPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('profile');
  const [showPassword, setShowPassword] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [twoFactorOpen, setTwoFactorOpen] = useState(false);

  // API Hooks
  const { data: profileData, isLoading: profileLoading } = useAdminProfile();
  const { data: notificationsData } = useNotificationPreferences();
  const { data: securityData } = useSecuritySettings();
  const { data: sessionsData } = useActiveSessions();
  const updateProfileMutation = useUpdateProfile();
  const changePasswordMutation = useChangePassword();
  const updateNotificationsMutation = useUpdateNotificationPreferences();
  const enableTwoFactorMutation = useEnableTwoFactor();
  const disableTwoFactorMutation = useDisableTwoFactor();

  // Profile state
  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    organization: '',
    role: '',
    joinDate: '',
  });

  // Password change state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Notification preferences
  const [notifications, setNotifications] = useState({
    emailOnNewIssuer: true,
    emailOnCredentialIssued: true,
    emailOnVerification: true,
    emailOnUserActivity: false,
    emailOnSecurityAlert: true,
    smsOnSecurityAlert: true,
    pushNotifications: true,
  });

  // Security settings
  const [security, setSecurity] = useState({
    twoFactorEnabled: false,
    lastPasswordChange: '',
    loginAttempts: 0,
    sessionTimeout: 30,
    ipWhitelist: false,
  });

  // Update local state when API data loads
  useEffect(() => {
    if (profileData) {
      setProfile({
        firstName: profileData.firstName || '',
        lastName: profileData.lastName || '',
        email: profileData.email || '',
        phone: profileData.phone || '',
        organization: profileData.organization || '',
        role: profileData.role || '',
        joinDate: profileData.joinDate || '',
      });
    }
  }, [profileData]);

  useEffect(() => {
    if (notificationsData) {
      setNotifications(notificationsData);
    }
  }, [notificationsData]);

  useEffect(() => {
    if (securityData) {
      setSecurity(securityData);
    }
  }, [securityData]);

  const handleProfileUpdate = async () => {
    try {
      await updateProfileMutation.mutateAsync({
        firstName: profile.firstName,
        lastName: profile.lastName,
        email: profile.email,
        phone: profile.phone,
      });
      toast.success('Root profile synchronized');
    } catch (error) {
      // Error handled by mutation
    }
  };

  const handlePasswordChange = async () => {
    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      toast.error('Please fill in all protocol fields');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('Cryptographic keys do not match');
      return;
    }
    if (passwordForm.newPassword.length < 8) {
      toast.error('Key entropy insufficient (min 8 chars)');
      return;
    }
    try {
      await changePasswordMutation.mutateAsync({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setChangePasswordOpen(false);
      toast.success('Root access key rotated successfully');
    } catch (error) {
      // Error handled by mutation
    }
  };

  const handleNotificationUpdate = async () => {
    try {
      await updateNotificationsMutation.mutateAsync(notifications);
      toast.success('Broadcast preferences updated');
    } catch (error) {
      // Error handled by mutation
    }
  };

  const handleTwoFactorToggle = async () => {
    try {
      if (security.twoFactorEnabled) {
        await disableTwoFactorMutation.mutateAsync();
        setSecurity({ ...security, twoFactorEnabled: false });
        toast.success('MFA protocol deactivated');
      } else {
        await enableTwoFactorMutation.mutateAsync();
        toast.success('MFA protocol activated');
      }
      setTwoFactorOpen(false);
    } catch (error) {
      // Error handled by mutation
    }
  };

  if (profileLoading) {
    return (
      <div className="flex items-center justify-center py-32 min-h-[70vh] bg-gray-50">
        <div className="text-center space-y-6">
          <div className="relative">
            <div className="w-20 h-20 border-t-2 border-indigo-500 rounded-full animate-spin mx-auto" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Settings className="w-8 h-8 text-indigo-400 animate-pulse" />
            </div>
          </div>
          <p className="text-gray-500 font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
            Loading System Configuration...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-slate-200 pb-32 space-y-12 font-poppins">
      
      {/* Root Config Header HUD */}
      <div className="relative group">
        <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-indigo-500/10 rounded-[60px] blur-3xl opacity-50 transition-opacity duration-1000" />
        
        <div className="relative overflow-hidden rounded-b-[64px] bg-white border-b border-gray-200 pt-20 pb-28 px-10 lg:px-16 shadow-2xl backdrop-blur-3xl">
          <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none rotate-12">
             <Settings size={400} className="text-indigo-400" />
          </div>
          
          <div className="max-w-[1500px] mx-auto relative z-10">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 shadow-inner">
                <Lock className="w-4 h-4 text-indigo-400" />
                <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Root Configuration Hub</span>
              </div>
              <h1 className="text-5xl lg:text-7xl font-bold text-gray-900 tracking-tight leading-[1.1]">
                System <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-indigo-400">Control.</span>
              </h1>
              <p className="text-gray-500 text-xl font-medium leading-relaxed max-w-2xl">
                Configure administrative profile, manage security protocols, and orchestrate global notification parameters.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-10 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Navigation Matrix */}
          <div className="lg:col-span-3 space-y-8">
             <div className="bg-white border border-gray-100 rounded-[40px] p-4 shadow-xl backdrop-blur-xl">
                <div className="space-y-2">
                   {[
                     { id: 'profile', label: 'Root Profile', icon: User },
                     { id: 'security', label: 'Security Matrix', icon: Shield },
                     { id: 'notifications', label: 'Broadcast Logic', icon: Bell },
                   ].map(tab => (
                     <button
                       key={tab.id}
                       onClick={() => setActiveTab(tab.id)}
                       className={cn(
                         "w-full flex items-center gap-4 p-5 rounded-[24px] font-bold transition-all group",
                         activeTab === tab.id
                           ? 'bg-indigo-600 text-gray-900 shadow-lg shadow-indigo-600/20'
                           : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                       )}
                     >
                        <tab.icon className={cn("w-5 h-5 transition-transform group-hover:scale-110", activeTab === tab.id ? "text-gray-900" : "text-indigo-400")} />
                        <span className="text-sm">{tab.label}</span>
                     </button>
                   ))}
                </div>
             </div>

             {/* Quick Health Stats */}
             <div className="bg-white border border-gray-100 rounded-[40px] p-8 space-y-6 shadow-xl backdrop-blur-xl">
                <div className="flex items-center justify-between">
                   <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Account Health</p>
                   <CheckCircle size={14} className="text-emerald-400" />
                </div>
                <div className="space-y-4">
                   <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-500">2FA Status</span>
                      <Badge className={cn("text-[9px] font-black border-0 px-2 py-0.5", security.twoFactorEnabled ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400")}>
                         {security.twoFactorEnabled ? 'PROTECTED' : 'AT RISK'}
                      </Badge>
                   </div>
                   <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-500">Sessions</span>
                      <span className="text-xs font-black text-gray-900">{sessionsData?.length || 1} ACTIVE</span>
                   </div>
                </div>
             </div>
          </div>

          {/* Configuration Workspace */}
          <div className="lg:col-span-9 space-y-12">
            
            {/* Profile Workspace */}
            {activeTab === 'profile' && (
              <Card className="bg-white/80 border border-gray-100 rounded-[48px] overflow-hidden shadow-3xl backdrop-blur-3xl">
                <CardHeader className="p-10 border-b border-gray-100 bg-gray-50">
                   <CardTitle className="text-2xl font-bold text-gray-900 flex items-center gap-4">
                      <User className="w-7 h-7 text-indigo-400" />
                      Administrative Profile
                   </CardTitle>
                </CardHeader>
                <CardContent className="p-10 space-y-12">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">First Name</Label>
                      <Input
                        value={profile.firstName}
                        onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                        className="h-16 px-6 rounded-[24px] bg-gray-50 border-gray-100 text-gray-900 font-bold"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">Last Name</Label>
                      <Input
                        value={profile.lastName}
                        onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                        className="h-16 px-6 rounded-[24px] bg-gray-50 border-gray-100 text-gray-900 font-bold"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">Ecosystem Email</Label>
                      <div className="relative group">
                         <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-400 transition-colors w-5 h-5" />
                         <Input
                           type="email"
                           value={profile.email}
                           onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                           className="h-16 pl-16 rounded-[24px] bg-gray-50 border-gray-100 text-gray-900 font-bold"
                         />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">Secure Line (Phone)</Label>
                      <div className="relative group">
                         <Phone className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-400 transition-colors w-5 h-5" />
                         <Input
                           value={profile.phone}
                           onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                           className="h-16 pl-16 rounded-[24px] bg-gray-50 border-gray-100 text-gray-900 font-bold"
                         />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-gray-100">
                     {[
                       { label: 'Authority Organization', val: profile.organization, icon: Building2 },
                       { label: 'System Role', val: profile.role, icon: Shield, badge: true },
                       { label: 'Anchor Date', val: new Date(profile.joinDate).toLocaleDateString(), icon: Calendar },
                       { label: 'Integrity State', val: 'Verified', icon: Verified, green: true },
                     ].map((item, i) => (
                       <div key={i} className="flex items-center justify-between p-6 rounded-[32px] bg-gray-50 border border-gray-100 shadow-inner">
                          <div className="flex items-center gap-4">
                             <item.icon size={20} className="text-indigo-400" />
                             <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{item.label}</span>
                          </div>
                          {item.badge ? (
                            <Badge className="bg-indigo-600/20 text-indigo-400 border-indigo-600/30 px-3 py-1 text-[10px] font-black uppercase tracking-widest">{item.val}</Badge>
                          ) : (
                            <span className={cn("text-sm font-bold", item.green ? "text-emerald-400" : "text-gray-900")}>{item.val}</span>
                          )}
                       </div>
                     ))}
                  </div>

                  <div className="flex gap-4 pt-4">
                    <Button
                      onClick={handleProfileUpdate}
                      disabled={updateProfileMutation.isPending}
                      className="h-16 px-10 rounded-[24px] bg-indigo-600 hover:bg-indigo-500 text-gray-900 font-bold shadow-lg shadow-indigo-600/20 transition-all group"
                    >
                      <Save className="w-5 h-5 mr-3 group-hover:rotate-12 transition-transform" />
                      Synchronize Root Profile
                    </Button>
                    <Button variant="outline" className="h-16 px-10 rounded-[24px] border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-900 font-bold">Discard Changes</Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Security Matrix Workspace */}
            {activeTab === 'security' && (
              <div className="space-y-12">
                <Card className="bg-white/80 border border-gray-100 rounded-[48px] overflow-hidden shadow-3xl backdrop-blur-3xl">
                  <CardHeader className="p-10 border-b border-gray-100 bg-gray-50">
                     <CardTitle className="text-2xl font-bold text-gray-900 flex items-center gap-4">
                        <Lock className="w-7 h-7 text-indigo-400" />
                        Access Protocols
                     </CardTitle>
                  </CardHeader>
                  <CardContent className="p-10 space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       <div className="p-10 rounded-[40px] bg-gray-50 border border-gray-100 space-y-6 flex flex-col justify-between group hover:border-indigo-500/30 transition-all shadow-inner">
                          <div className="space-y-2">
                             <div className="h-14 w-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 mb-4">
                                <Key size={28} />
                             </div>
                             <h4 className="text-xl font-bold text-gray-900">Root Access Key</h4>
                             <p className="text-xs text-gray-400 font-medium leading-relaxed">Last rotated: {security.lastPasswordChange || 'Never'}</p>
                          </div>
                          <Button
                            variant="outline"
                            onClick={() => setChangePasswordOpen(true)}
                            className="h-14 rounded-2xl border-gray-100 bg-gray-50 hover:bg-gray-100 text-gray-900 font-bold"
                          >
                            Rotate Protocol Key
                          </Button>
                       </div>

                       <div className="p-10 rounded-[40px] bg-gray-50 border border-gray-100 space-y-6 flex flex-col justify-between group hover:border-emerald-500/30 transition-all shadow-inner">
                          <div className="space-y-2">
                             <div className={cn(
                               "h-14 w-14 rounded-2xl flex items-center justify-center border mb-4",
                               security.twoFactorEnabled ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                             )}>
                                <Smartphone size={28} />
                             </div>
                             <h4 className="text-xl font-bold text-gray-900">Multi-Factor Protocol</h4>
                             <p className="text-xs text-gray-400 font-medium leading-relaxed">
                               State: {security.twoFactorEnabled ? 'ENFORCED' : 'UNPROTECTED'}
                             </p>
                          </div>
                          <Button
                            onClick={() => setTwoFactorOpen(true)}
                            className={cn(
                              "h-14 rounded-2xl font-bold transition-all",
                              security.twoFactorEnabled 
                                ? "bg-rose-500/10 border-rose-500/30 text-rose-400 hover:bg-rose-500/20" 
                                : "bg-emerald-600 hover:bg-emerald-500 text-gray-900 shadow-lg shadow-emerald-600/20"
                            )}
                          >
                            {security.twoFactorEnabled ? 'Deactivate MFA' : 'Activate MFA'}
                          </Button>
                       </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Session Forensics */}
                <Card className="bg-white/80 border border-gray-100 rounded-[48px] overflow-hidden shadow-3xl backdrop-blur-3xl">
                  <CardHeader className="p-10 border-b border-gray-100 bg-gray-50 flex flex-row items-center justify-between">
                     <CardTitle className="text-2xl font-bold text-gray-900 flex items-center gap-4">
                        <Monitor className="w-7 h-7 text-indigo-400" />
                        Active Forensics (Sessions)
                     </CardTitle>
                     <Badge variant="outline" className="border-indigo-500/30 text-indigo-400 px-3 py-1 font-black text-[9px] uppercase tracking-widest">Global Sync</Badge>
                  </CardHeader>
                  <CardContent className="p-10 space-y-6">
                    {sessionsData && sessionsData.length > 0 ? (
                      sessionsData.map((session) => (
                        <div key={session.id} className={cn(
                          "relative group p-8 rounded-[32px] border transition-all flex flex-col md:flex-row items-center justify-between gap-8",
                          session.isCurrent 
                            ? 'bg-emerald-500/5 border-emerald-500/20' 
                            : 'bg-gray-50 border-gray-100 hover:border-gray-200'
                        )}>
                          <div className="flex items-center gap-6 flex-1 min-w-0 w-full">
                             <div className={cn(
                               "h-14 w-14 rounded-2xl flex items-center justify-center border",
                               session.isCurrent ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-gray-50 text-gray-400 border-gray-100"
                             )}>
                                {session.device.toLowerCase().includes('phone') ? <Smartphone size={24} /> : <Monitor size={24} />}
                             </div>
                             <div className="space-y-1 flex-1 min-w-0">
                                <p className="font-bold text-gray-900 text-lg">{session.device} • {session.browser}</p>
                                <p className="text-xs text-gray-400 font-medium flex items-center gap-2">
                                   <Globe size={12} /> {session.ipAddress}
                                </p>
                             </div>
                          </div>
                          <div className="flex items-center gap-4 w-full md:w-auto border-t md:border-t-0 pt-6 md:pt-0 border-gray-100">
                             {session.isCurrent ? (
                               <Badge className="bg-emerald-500 text-gray-900 border-0 px-4 py-1.5 rounded-full font-black text-[9px] uppercase tracking-widest shadow-lg shadow-emerald-500/20">Active Node</Badge>
                             ) : (
                               <Button variant="outline" className="h-12 px-6 rounded-xl border-gray-100 bg-gray-50 hover:bg-rose-500/10 hover:text-rose-400 hover:border-rose-500/30 text-gray-400 transition-all font-bold text-xs">
                                  Terminate
                               </Button>
                             )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="py-20 text-center space-y-4">
                         <div className="h-20 w-20 rounded-3xl bg-gray-50 border border-gray-100 flex items-center justify-center mx-auto text-slate-700 shadow-inner">
                            <Activity size={32} />
                         </div>
                         <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Awaiting session telemetry...</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Broadcast Logic Workspace */}
            {activeTab === 'notifications' && (
              <Card className="bg-white/80 border border-gray-100 rounded-[48px] overflow-hidden shadow-3xl backdrop-blur-3xl">
                <CardHeader className="p-10 border-b border-gray-100 bg-gray-50">
                   <CardTitle className="text-2xl font-bold text-gray-900 flex items-center gap-4">
                      <Bell className="w-7 h-7 text-indigo-400" />
                      Global Broadcast Logic
                   </CardTitle>
                </CardHeader>
                <CardContent className="p-10 space-y-12">
                  <div className="space-y-6">
                    <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] px-2 mb-8">Email Distribution Vectors</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {[
                        { key: 'emailOnNewIssuer', label: 'Issuer Applications', desc: 'Alert upon new authority node requests' },
                        { key: 'emailOnCredentialIssued', label: 'Issuance Protocol', desc: 'Sync with global issuance events' },
                        { key: 'emailOnVerification', label: 'Verification Trace', desc: 'Monitor cryptographic handshakes' },
                        { key: 'emailOnUserActivity', label: 'Node Activity', desc: 'Track participant lifecycle events' },
                        { key: 'emailOnSecurityAlert', label: 'Security Breaches', desc: 'Critical infrastructure alerts' },
                      ].map((item) => (
                        <button 
                          key={item.key} 
                          onClick={() => setNotifications({ ...notifications, [item.key]: !notifications[item.key as keyof typeof notifications] })}
                          className={cn(
                            "group p-6 rounded-[32px] border-2 text-left transition-all flex items-center justify-between",
                            notifications[item.key as keyof typeof notifications] 
                              ? "bg-indigo-500/5 border-indigo-500/30" 
                              : "bg-gray-50 border-gray-100 hover:border-gray-200"
                          )}
                        >
                          <div className="space-y-1 flex-1 pr-4">
                            <p className={cn("font-bold text-sm transition-colors", notifications[item.key as keyof typeof notifications] ? "text-gray-900" : "text-gray-500")}>{item.label}</p>
                            <p className="text-[10px] text-gray-400 font-medium leading-relaxed">{item.desc}</p>
                          </div>
                          <div className={cn(
                            "h-6 w-11 rounded-full p-1 transition-colors relative flex-shrink-0",
                            notifications[item.key as keyof typeof notifications] ? "bg-indigo-600" : "bg-slate-800"
                          )}>
                             <div className={cn(
                               "h-4 w-4 rounded-full bg-white transition-transform shadow-md",
                               notifications[item.key as keyof typeof notifications] ? "translate-x-5" : "translate-x-0"
                             )} />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-6 pt-12 border-t border-gray-100">
                    <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] px-2 mb-8">Secondary Signal Vectors</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       {[
                         { key: 'smsOnSecurityAlert', label: 'SMS Security Gate', desc: 'Critical signal via cellular protocol' },
                         { key: 'pushNotifications', label: 'Real-time Browser Push', desc: 'Instant desktop terminal alerts' },
                       ].map((item) => (
                         <button 
                           key={item.key} 
                           onClick={() => setNotifications({ ...notifications, [item.key]: !notifications[item.key as keyof typeof notifications] })}
                           className={cn(
                             "group p-6 rounded-[32px] border-2 text-left transition-all flex items-center justify-between",
                             notifications[item.key as keyof typeof notifications] 
                               ? "bg-purple-500/5 border-purple-500/30" 
                               : "bg-gray-50 border-gray-100 hover:border-gray-200"
                           )}
                         >
                           <div className="space-y-1 flex-1 pr-4">
                             <p className={cn("font-bold text-sm transition-colors", notifications[item.key as keyof typeof notifications] ? "text-gray-900" : "text-gray-500")}>{item.label}</p>
                             <p className="text-[10px] text-gray-400 font-medium leading-relaxed">{item.desc}</p>
                           </div>
                           <div className={cn(
                             "h-6 w-11 rounded-full p-1 transition-colors relative flex-shrink-0",
                             notifications[item.key as keyof typeof notifications] ? "bg-purple-600" : "bg-slate-800"
                           )}>
                              <div className={cn(
                                "h-4 w-4 rounded-full bg-white transition-transform shadow-md",
                                notifications[item.key as keyof typeof notifications] ? "translate-x-5" : "translate-x-0"
                              )} />
                           </div>
                         </button>
                       ))}
                    </div>
                  </div>

                  <div className="flex gap-4 pt-8">
                    <Button
                      onClick={handleNotificationUpdate}
                      disabled={updateNotificationsMutation.isPending}
                      className="h-16 px-10 rounded-[24px] bg-indigo-600 hover:bg-indigo-500 text-gray-900 font-bold shadow-lg shadow-indigo-600/20 transition-all group"
                    >
                      <Save className="w-5 h-5 mr-3 group-hover:rotate-12 transition-transform" />
                      Save Preferences
                    </Button>
                    <Button variant="outline" className="h-16 px-10 rounded-[24px] border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-900 font-bold">Discard</Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Modern Holographic Dialogs */}
      <Dialog open={changePasswordOpen} onOpenChange={setChangePasswordOpen}>
        <DialogContent className="max-w-md bg-white border border-gray-200 rounded-[40px] shadow-3xl backdrop-blur-3xl overflow-hidden p-0 font-poppins">
           <div className="bg-indigo-600 p-8 text-gray-900 relative">
              <div className="absolute top-0 right-0 p-6 opacity-20 rotate-12">
                 <Lock size={80} />
              </div>
              <DialogHeader className="relative z-10">
                 <DialogTitle className="text-2xl font-bold tracking-tight">Rotate Access Key</DialogTitle>
              </DialogHeader>
           </div>
           <div className="p-8 space-y-6">
              <div className="space-y-2">
                 <Label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">Current Protocol Key</Label>
                 <div className="relative group">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                      placeholder="Enter current password"
                      className="w-full h-14 px-5 bg-gray-50 border border-gray-100 rounded-2xl text-gray-900 font-medium focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none"
                    />
                    <button onClick={() => setShowPassword(!showPassword)} className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-900 transition-colors">
                       {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                 </div>
              </div>
              <div className="space-y-2">
                 <Label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">New Protocol Key</Label>
                 <input
                   type="password"
                   value={passwordForm.newPassword}
                   onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                   placeholder="Enter new password"
                   className="w-full h-14 px-5 bg-gray-50 border border-gray-100 rounded-2xl text-gray-900 font-medium focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none"
                 />
              </div>
              <div className="space-y-2">
                 <Label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">Confirm New Key</Label>
                 <input
                   type="password"
                   value={passwordForm.confirmPassword}
                   onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                   placeholder="Confirm new password"
                   className="w-full h-14 px-5 bg-gray-50 border border-gray-100 rounded-2xl text-gray-900 font-medium focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none"
                 />
              </div>
              <div className="flex gap-4 pt-4">
                 <Button variant="outline" onClick={() => setChangePasswordOpen(false)} className="flex-1 h-14 rounded-2xl border-gray-100 bg-gray-50 text-gray-900 font-bold">Abort</Button>
                 <Button onClick={handlePasswordChange} disabled={changePasswordMutation.isPending} className="flex-1 h-14 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-gray-900 font-bold shadow-lg shadow-indigo-600/20">
                    {changePasswordMutation.isPending ? 'Rotating...' : 'Rotate Key'}
                 </Button>
              </div>
           </div>
        </DialogContent>
      </Dialog>

      <Dialog open={twoFactorOpen} onOpenChange={setTwoFactorOpen}>
        <DialogContent className="max-w-md bg-white border border-gray-200 rounded-[40px] shadow-3xl backdrop-blur-3xl overflow-hidden p-0 font-poppins">
           <div className={cn("p-8 text-gray-900 relative", security.twoFactorEnabled ? "bg-rose-600" : "bg-emerald-600")}>
              <div className="absolute top-0 right-0 p-6 opacity-20 rotate-12">
                 <ShieldCheck size={80} />
              </div>
              <DialogHeader className="relative z-10">
                 <DialogTitle className="text-2xl font-bold tracking-tight">
                    {security.twoFactorEnabled ? 'Deactivate MFA' : 'Enforce MFA'}
                 </DialogTitle>
              </DialogHeader>
           </div>
           <div className="p-8 space-y-6">
              <div className={cn("p-6 rounded-[32px] border text-sm leading-relaxed", security.twoFactorEnabled ? "bg-rose-500/10 border-rose-500/20 text-rose-200" : "bg-emerald-500/10 border-emerald-500/20 text-emerald-200")}>
                 {security.twoFactorEnabled
                   ? 'Warning: Deactivating MFA will reduce the security level of the root authority node. This is not recommended.'
                   : 'MFA adds a second layer of cryptographic verification. You will be required to provide a temporal token from your authenticator device.'}
              </div>
              {!security.twoFactorEnabled && (
                <div className="space-y-4">
                   <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">Enforcement Sequence</p>
                   <ol className="space-y-3">
                      {[
                        'Synchronize with Authenticator Protocol (Google/Authy)',
                        'Scan Holographic QR Code on next screen',
                        'Verify Synchronized Time-based Token'
                      ].map((step, i) => (
                        <li key={i} className="flex items-center gap-4 text-xs font-bold text-gray-900 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                           <span className="h-6 w-6 rounded-full bg-indigo-600 flex items-center justify-center text-[10px]">{i+1}</span>
                           {step}
                        </li>
                      ))}
                   </ol>
                </div>
              )}
              <div className="flex gap-4 pt-4">
                 <Button variant="outline" onClick={() => setTwoFactorOpen(false)} className="flex-1 h-14 rounded-2xl border-gray-100 bg-gray-50 text-gray-900 font-bold">Cancel</Button>
                 <Button
                   onClick={handleTwoFactorToggle}
                   disabled={enableTwoFactorMutation.isPending || disableTwoFactorMutation.isPending}
                   className={cn(
                     "flex-1 h-14 rounded-2xl font-bold shadow-lg transition-all",
                     security.twoFactorEnabled ? "bg-rose-600 hover:bg-rose-500 shadow-rose-600/20" : "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20"
                   )}
                 >
                    {security.twoFactorEnabled ? 'Disable MFA' : 'Enable MFA'}
                 </Button>
              </div>
           </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
