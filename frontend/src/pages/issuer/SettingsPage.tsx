import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Loader } from '@/shared/components/Loader';
import { toast } from 'sonner';
import {
  useIssuerSettings,
  useUpdateBranding,
  useUpdateContactInfo,
  useNotificationPreferences,
  useUpdateNotificationPreferences,
  useSecuritySettings,
  useUpdateSecuritySettings,
  useApiCredentials,
  useRegenerateApiCredentials,
  useAuditLog,
} from '@/modules/issuer/features/settings';
import {
  Settings,
  Palette,
  Mail,
  Lock,
  Key,
  Bell,
  Shield,
  Copy,
  RefreshCw,
  Eye,
  EyeOff,
  ChevronRight,
  AlertCircle,
  CheckCircle,
  Clock,
  Cpu,
  Globe,
  Zap,
  Fingerprint,
  Terminal,
  Grid,
  ShieldCheck,
  MoreVertical,
  Activity
} from 'lucide-react';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { cn } from '@/shared/utils/cn';

export function IssuerSettingsPage() {
  const [activeTab, setActiveTab] = useState('branding');
  const [showSecret, setShowSecret] = useState(false);

  // Queries
  const { data: settings, isLoading: settingsLoading } = useIssuerSettings();
  const { data: notifications } = useNotificationPreferences();
  const { data: security } = useSecuritySettings();
  const { data: apiCredentials } = useApiCredentials();
  const { data: auditLog } = useAuditLog();

  // Mutations
  const updateBrandingMutation = useUpdateBranding();
  const updateContactMutation = useUpdateContactInfo();
  const updateNotificationsMutation = useUpdateNotificationPreferences();
  const updateSecurityMutation = useUpdateSecuritySettings();
  const regenerateCredentialsMutation = useRegenerateApiCredentials();

  // Form states
  const [brandingForm, setBrandingForm] = useState({
    logo_url: settings?.branding.logo_url || '',
    seal_url: settings?.branding.seal_url || '',
    brand_color: settings?.branding.brand_color || '#000000',
  });

  const [contactForm, setContactForm] = useState({
    official_email: settings?.contact.email || '',
    official_phone: settings?.contact.phone || '',
    website_url: settings?.contact.website || '',
  });

  const handleUpdateBranding = async () => {
    try {
      await updateBrandingMutation.mutateAsync(brandingForm);
      toast.success('Branding Architecture Updated');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update branding');
    }
  };

  const handleUpdateContact = async () => {
    try {
      await updateContactMutation.mutateAsync(contactForm);
      toast.success('Official Contact Record Updated');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update contact info');
    }
  };

  const handleRegenerateCredentials = async () => {
    if (!window.confirm('WARNING: Regenerating credentials will immediately invalidate existing access tokens. Authorize?')) {
      return;
    }
    try {
      await regenerateCredentialsMutation.mutateAsync();
      toast.success('API Access Keys Rotated');
    } catch (error: any) {
      toast.error(error.message || 'Credential rotation failed');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to secure buffer');
  };

  if (settingsLoading) return (
    <div className="flex items-center justify-center py-32 min-h-[70vh] bg-slate-950">
      <div className="text-center space-y-6">
        <div className="relative">
          <div className="w-20 h-20 border-t-2 border-indigo-500 rounded-full animate-spin mx-auto" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Settings className="w-8 h-8 text-indigo-400 animate-pulse" />
          </div>
        </div>
        <p className="text-slate-400 font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
          Accessing Command Center...
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-32 space-y-12 font-poppins">
      
      {/* Command Center HUD Header */}
      <div className="relative group">
        <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-indigo-500/10 rounded-[60px] blur-3xl opacity-50 pointer-events-none" />
        
        <div className="relative overflow-hidden rounded-b-[64px] bg-slate-900 border-b border-white/10 pt-20 pb-28 px-10 lg:px-16 shadow-2xl backdrop-blur-3xl">
          <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none rotate-12">
             <Settings size={400} className="text-indigo-400" />
          </div>
          
          <div className="max-w-[1500px] mx-auto relative z-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-16">
              <div className="space-y-8 max-w-3xl">
                <div className="flex items-center gap-4">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 shadow-inner">
                    <Terminal className="w-4 h-4 text-indigo-400" />
                    <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Command Center v2.0</span>
                  </div>
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span className="text-[10px] font-black text-emerald-300 uppercase tracking-widest">Root Authorized</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <h1 className="text-5xl lg:text-7xl font-bold text-white tracking-tight leading-[1.1]">
                    Command <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-indigo-300 to-purple-400">Center.</span>
                  </h1>
                  <p className="text-slate-400 text-xl font-medium leading-relaxed max-w-2xl">
                    Configure your organization's digital identity infrastructure. 
                    Manage branding, security protocols, and API orchestration.
                  </p>
                </div>
              </div>

              {/* Status Telemetry */}
              <div className="flex-shrink-0 grid grid-cols-1 sm:grid-cols-3 gap-6">
                 {[
                   { label: 'Infrastructure Status', val: settings?.status.issuer_status || 'Operational', icon: Activity, color: 'emerald' },
                   { label: 'Authorized Since', val: settings?.status.approval_date ? new Date(settings.status.approval_date).toLocaleDateString() : 'N/A', icon: Clock, color: 'indigo' },
                   { label: 'Root Organization', val: settings?.profile.name || 'N/A', icon: Globe, color: 'purple' },
                 ].map((stat, i) => (
                   <div key={i} className="bg-slate-800/30 p-8 rounded-[40px] border border-white/5 backdrop-blur-2xl shadow-inner min-w-[200px] space-y-2 group hover:border-indigo-500/30 transition-all">
                     <stat.icon className={cn("w-6 h-6 mb-2", 
                       stat.color === 'emerald' ? 'text-emerald-400' : 
                       stat.color === 'indigo' ? 'text-indigo-400' : 'text-purple-400'
                     )} />
                     <p className="text-2xl font-black text-white truncate">{stat.val}</p>
                     <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{stat.label}</p>
                   </div>
                 ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-10 lg:px-16">
         <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
            
            {/* Navigation HUD */}
            <div className="xl:col-span-3 space-y-6">
               <div className="bg-slate-900 border border-white/5 rounded-[48px] p-6 backdrop-blur-xl shadow-2xl">
                  <div className="space-y-2">
                     {[
                       { id: 'branding', label: 'Identity Branding', icon: Palette },
                       { id: 'contact', label: 'Official Records', icon: Mail },
                       { id: 'notifications', label: 'Alert Protocols', icon: Bell },
                       { id: 'security', label: 'Root Security', icon: Shield },
                       { id: 'api', label: 'Access Keys', icon: Key },
                     ].map((item) => (
                       <button
                         key={item.id}
                         onClick={() => setActiveTab(item.id)}
                         className={cn(
                           "w-full flex items-center justify-between p-5 rounded-3xl transition-all duration-300 group font-bold text-sm",
                           activeTab === item.id 
                             ? "bg-indigo-600 text-white shadow-2xl shadow-indigo-600/20" 
                             : "text-slate-500 hover:text-white hover:bg-white/5"
                         )}
                       >
                         <div className="flex items-center gap-4">
                           <item.icon className="w-5 h-5" />
                           {item.label}
                         </div>
                         <ChevronRight className={cn("w-4 h-4 transition-transform", activeTab === item.id ? "translate-x-1" : "opacity-0")} />
                       </button>
                     ))}
                  </div>
               </div>
            </div>

            {/* Config Workspace */}
            <div className="xl:col-span-9 space-y-12">
               <Card className="bg-slate-900/80 border border-white/5 rounded-[64px] overflow-hidden shadow-3xl backdrop-blur-3xl min-h-[600px] relative">
                  <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none rotate-12">
                     <Grid size={300} />
                  </div>

                  <CardContent className="p-12 relative z-10 h-full">
                     <Tabs value={activeTab} className="w-full">
                        
                        {/* Branding Tab */}
                        <TabsContent value="branding" className="mt-0 space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
                           <div className="space-y-2">
                              <h2 className="text-3xl font-bold text-white tracking-tight">Identity Branding</h2>
                              <p className="text-slate-500 font-medium leading-relaxed">Configure the visual signature for your organization's digital certificates.</p>
                           </div>

                           <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                              <div className="space-y-4">
                                 <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Official Logo Interface (URL)</Label>
                                 <Input
                                   type="url"
                                   placeholder="https://vault.io/logo.png"
                                   value={brandingForm.logo_url}
                                   onChange={(e) => setBrandingForm({ ...brandingForm, logo_url: e.target.value })}
                                   className="h-16 bg-slate-950 border-white/5 focus:border-indigo-500/50 rounded-2xl text-white px-6 font-bold shadow-inner"
                                 />
                              </div>

                              <div className="space-y-4">
                                 <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Seal of Authenticity (URL)</Label>
                                 <Input
                                   type="url"
                                   placeholder="https://vault.io/seal.png"
                                   value={brandingForm.seal_url}
                                   onChange={(e) => setBrandingForm({ ...brandingForm, seal_url: e.target.value })}
                                   className="h-16 bg-slate-950 border-white/5 focus:border-indigo-500/50 rounded-2xl text-white px-6 font-bold shadow-inner"
                                 />
                              </div>

                              <div className="lg:col-span-2 space-y-4">
                                 <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Brand Signature Color</Label>
                                 <div className="flex gap-4">
                                    <div className="relative group">
                                       <input
                                         type="color"
                                         value={brandingForm.brand_color}
                                         onChange={(e) => setBrandingForm({ ...brandingForm, brand_color: e.target.value })}
                                         className="w-24 h-16 rounded-2xl cursor-pointer bg-slate-950 border border-white/5 appearance-none overflow-hidden"
                                       />
                                       <div className="absolute inset-0 rounded-2xl border-2 border-white/10 pointer-events-none group-hover:border-indigo-500/50 transition-all" />
                                    </div>
                                    <Input
                                      type="text"
                                      placeholder="#4F46E5"
                                      value={brandingForm.brand_color}
                                      onChange={(e) => setBrandingForm({ ...brandingForm, brand_color: e.target.value })}
                                      className="flex-1 h-16 bg-slate-950 border-white/5 focus:border-indigo-500/50 rounded-2xl text-white px-6 font-mono text-lg font-bold shadow-inner uppercase"
                                    />
                                 </div>
                              </div>
                           </div>

                           <Button
                             onClick={handleUpdateBranding}
                             disabled={updateBrandingMutation.isPending}
                             className="h-16 px-10 rounded-[24px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-2xl shadow-indigo-600/30 transition-all"
                           >
                             {updateBrandingMutation.isPending ? <RefreshCw className="animate-spin mr-3" /> : <Save className="mr-3" />}
                             Apply Branding Architecture
                           </Button>
                        </TabsContent>

                        {/* Contact Tab */}
                        <TabsContent value="contact" className="mt-0 space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
                           <div className="space-y-2">
                              <h2 className="text-3xl font-bold text-white tracking-tight">Official Records</h2>
                              <p className="text-slate-500 font-medium leading-relaxed">Update the institutional communication records for this issuer profile.</p>
                           </div>

                           <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                              <div className="space-y-4">
                                 <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Administrative Email</Label>
                                 <Input
                                   type="email"
                                   placeholder="authority@institution.org"
                                   value={contactForm.official_email}
                                   onChange={(e) => setContactForm({ ...contactForm, official_email: e.target.value })}
                                   className="h-16 bg-slate-950 border-white/5 focus:border-indigo-500/50 rounded-2xl text-white px-6 font-bold shadow-inner"
                                 />
                              </div>

                              <div className="space-y-4">
                                 <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Secure Line (Phone)</Label>
                                 <Input
                                   type="tel"
                                   placeholder="+1 (555) 000-0000"
                                   value={contactForm.official_phone}
                                   onChange={(e) => setContactForm({ ...contactForm, official_phone: e.target.value })}
                                   className="h-16 bg-slate-950 border-white/5 focus:border-indigo-500/50 rounded-2xl text-white px-6 font-bold shadow-inner"
                                 />
                              </div>

                              <div className="lg:col-span-2 space-y-4">
                                 <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Authority Domain (URL)</Label>
                                 <Input
                                   type="url"
                                   placeholder="https://institution.org"
                                   value={contactForm.website_url}
                                   onChange={(e) => setContactForm({ ...contactForm, website_url: e.target.value })}
                                   className="h-16 bg-slate-950 border-white/5 focus:border-indigo-500/50 rounded-2xl text-white px-6 font-bold shadow-inner"
                                 />
                              </div>
                           </div>

                           <Button
                             onClick={handleUpdateContact}
                             disabled={updateContactMutation.isPending}
                             className="h-16 px-10 rounded-[24px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-2xl shadow-indigo-600/30 transition-all"
                           >
                             {updateContactMutation.isPending ? <RefreshCw className="animate-spin mr-3" /> : <Save className="mr-3" />}
                             Authorize Record Update
                           </Button>
                        </TabsContent>

                        {/* Notifications Tab */}
                        <TabsContent value="notifications" className="mt-0 space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
                           <div className="space-y-2">
                              <h2 className="text-3xl font-bold text-white tracking-tight">Alert Protocols</h2>
                              <p className="text-slate-500 font-medium leading-relaxed">Configure system-wide notification hooks for critical issuance events.</p>
                           </div>

                           {notifications && (
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                               {[
                                 { key: 'email_on_credential_issued', label: 'Issuance Confirmation', icon: Zap },
                                 { key: 'email_on_credential_revoked', label: 'Revocation Alerts', icon: AlertCircle },
                                 { key: 'email_on_bulk_job_complete', label: 'Batch Process Signal', icon: Grid },
                                 { key: 'email_on_verification_activity', label: 'External Verifier Signal', icon: Eye },
                                 { key: 'email_on_account_status_change', label: 'Infrastructure Status', icon: Settings },
                                 { key: 'email_on_security_alert', label: 'Threat Intelligence', icon: Shield },
                                 { key: 'push_notifications', label: 'Real-time Socket Alerts', icon: Bell },
                               ].map((pref) => (
                                 <label 
                                   key={pref.key} 
                                   className="flex items-center justify-between p-6 rounded-3xl bg-slate-950/50 border border-white/5 hover:border-indigo-500/30 cursor-pointer group transition-all"
                                 >
                                   <div className="flex items-center gap-4">
                                      <div className="p-3 bg-white/5 rounded-2xl text-slate-500 group-hover:text-indigo-400 transition-colors">
                                         <pref.icon className="w-5 h-5" />
                                      </div>
                                      <span className="text-sm font-bold text-slate-300 group-hover:text-white transition-colors">{pref.label}</span>
                                   </div>
                                   <div className="relative">
                                      <input
                                        type="checkbox"
                                        checked={notifications[pref.key as keyof typeof notifications] as boolean}
                                        onChange={(e) =>
                                          updateNotificationsMutation.mutate({
                                            [pref.key]: e.target.checked,
                                          })
                                        }
                                        className="sr-only peer"
                                      />
                                      <div className="w-12 h-6 bg-slate-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600 shadow-inner" />
                                   </div>
                                 </label>
                               ))}
                             </div>
                           )}
                        </TabsContent>

                        {/* Security Tab */}
                        <TabsContent value="security" className="mt-0 space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
                           <div className="space-y-2">
                              <h2 className="text-3xl font-bold text-white tracking-tight">Root Security</h2>
                              <p className="text-slate-500 font-medium leading-relaxed">System-level security protocols and forensic audit retention policies.</p>
                           </div>

                           {security && (
                             <div className="space-y-10">
                               <div className="p-8 bg-indigo-500/10 border border-indigo-500/20 rounded-[40px] relative overflow-hidden">
                                 <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                                    <Shield size={100} />
                                 </div>
                                 <div className="flex gap-6 relative z-10">
                                   <div className="h-14 w-14 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-md">
                                      <AlertCircle className="w-8 h-8 text-indigo-400" />
                                   </div>
                                   <div className="flex-1 space-y-2">
                                     <p className="text-lg font-bold text-white">API Orchestration Security</p>
                                     <p className="text-sm text-indigo-200/60 leading-relaxed max-w-2xl">
                                       These parameters control the systemic traffic and retention policies. 
                                       Modifying these may impact production throughput and regulatory compliance.
                                     </p>
                                   </div>
                                 </div>
                               </div>

                               <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                  <div className="space-y-4">
                                     <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Traffic Quota (Requests/Hour)</Label>
                                     <div className="relative">
                                        <Cpu className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                                        <Input
                                          type="number"
                                          value={security.api_rate_limit}
                                          onChange={(e) =>
                                            updateSecurityMutation.mutate({
                                              api_rate_limit: parseInt(e.target.value),
                                            })
                                          }
                                          className="h-16 pl-14 bg-slate-950 border-white/5 focus:border-indigo-500/50 rounded-2xl text-white font-bold shadow-inner"
                                        />
                                     </div>
                                  </div>

                                  <div className="space-y-4">
                                     <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Log Retention Life (Days)</Label>
                                     <div className="relative">
                                        <Clock className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                                        <Input
                                          type="number"
                                          value={security.audit_log_retention_days}
                                          onChange={(e) =>
                                            updateSecurityMutation.mutate({
                                              audit_log_retention_days: parseInt(e.target.value),
                                            })
                                          }
                                          className="h-16 pl-14 bg-slate-950 border-white/5 focus:border-indigo-500/50 rounded-2xl text-white font-bold shadow-inner"
                                        />
                                     </div>
                                  </div>
                               </div>
                             </div>
                           )}
                        </TabsContent>

                        {/* API Tab */}
                        <TabsContent value="api" className="mt-0 space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
                           <div className="space-y-2">
                              <h2 className="text-3xl font-bold text-white tracking-tight">Access Orchestration</h2>
                              <p className="text-slate-500 font-medium leading-relaxed">Cryptographic keys for automated issuance and external system integration.</p>
                           </div>

                           {apiCredentials && (
                             <div className="space-y-8">
                               <div className="p-8 bg-rose-500/10 border border-rose-500/20 rounded-[40px] relative overflow-hidden">
                                 <div className="flex gap-6">
                                   <div className="h-14 w-14 bg-rose-500/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
                                      <Lock className="w-8 h-8 text-rose-400" />
                                   </div>
                                   <div className="flex-1 space-y-1">
                                     <p className="text-lg font-bold text-white">Sensitive Access Protocol</p>
                                     <p className="text-sm text-rose-200/60 leading-relaxed">
                                       Client secrets are cryptographically sensitive. Rotation will immediately 
                                       sever active API connections. Handle with extreme caution.
                                     </p>
                                   </div>
                                 </div>
                               </div>

                               <div className="space-y-8">
                                 <div className="space-y-3">
                                   <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Client Infrastructure ID</Label>
                                   <div className="flex gap-3">
                                     <Input
                                       type="text"
                                       value={apiCredentials.client_id}
                                       readOnly
                                       className="h-16 bg-slate-950 border-white/5 rounded-2xl text-slate-400 px-6 font-mono font-bold shadow-inner flex-1"
                                     />
                                     <Button
                                       size="icon"
                                       variant="ghost"
                                       onClick={() => copyToClipboard(apiCredentials.client_id)}
                                       className="h-16 w-16 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all shadow-lg"
                                     >
                                       <Copy className="w-5 h-5 text-slate-400" />
                                     </Button>
                                   </div>
                                 </div>

                                 <div className="space-y-3">
                                   <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Encrypted Client Secret</Label>
                                   <div className="flex gap-3">
                                     <Input
                                       type={showSecret ? 'text' : 'password'}
                                       value={apiCredentials.client_secret}
                                       readOnly
                                       className="h-16 bg-slate-950 border-white/5 rounded-2xl text-slate-400 px-6 font-mono font-bold shadow-inner flex-1"
                                     />
                                     <Button
                                       size="icon"
                                       variant="ghost"
                                       onClick={() => setShowSecret(!showSecret)}
                                       className="h-16 w-16 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all shadow-lg"
                                     >
                                       {showSecret ? <EyeOff className="w-5 h-5 text-slate-400" /> : <Eye className="w-5 h-5 text-slate-400" />}
                                     </Button>
                                     <Button
                                       size="icon"
                                       variant="ghost"
                                       onClick={() => copyToClipboard(apiCredentials.client_secret)}
                                       className="h-16 w-16 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all shadow-lg"
                                     >
                                       <Copy className="w-5 h-5 text-slate-400" />
                                     </Button>
                                   </div>
                                 </div>
                               </div>

                               <div className="pt-6 border-t border-white/5">
                                  <Button
                                    onClick={handleRegenerateCredentials}
                                    disabled={regenerateCredentialsMutation.isPending}
                                    className="h-16 px-10 rounded-[24px] bg-rose-600 hover:bg-rose-500 text-white font-bold shadow-2xl shadow-rose-600/30 transition-all"
                                  >
                                    <RefreshCw className={cn("mr-3 w-5 h-5", regenerateCredentialsMutation.isPending && "animate-spin")} />
                                    Rotate API Access Credentials
                                  </Button>
                               </div>
                             </div>
                           )}
                        </TabsContent>
                     </Tabs>
                  </CardContent>
               </Card>

               {/* Audit Registry */}
               {auditLog && auditLog.logs.length > 0 && (
                 <div className="space-y-6">
                    <div className="flex items-center justify-between px-2">
                       <h3 className="text-xl font-bold text-white tracking-tight">Forensic Activity Log</h3>
                       <Badge className="bg-white/5 text-slate-400 border-white/10 font-black text-[10px]">RECENT EVENTS</Badge>
                    </div>
                    <div className="grid grid-cols-1 gap-4">
                       {auditLog.logs.slice(0, 5).map((log) => (
                         <div key={log.id} className="group relative">
                            <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div className="relative bg-slate-900 border border-white/5 rounded-3xl p-6 backdrop-blur-xl transition-all group-hover:translate-x-1">
                               <div className="flex items-start justify-between gap-6">
                                  <div className="flex items-center gap-5">
                                     <div className="h-12 w-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-500">
                                        <Activity size={20} />
                                     </div>
                                     <div className="space-y-1">
                                        <p className="font-bold text-slate-200 group-hover:text-indigo-300 transition-colors">{log.action}</p>
                                        <p className="text-xs text-slate-500 font-medium">{log.description}</p>
                                     </div>
                                  </div>
                                  <div className="text-right space-y-1">
                                     <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{new Date(log.timestamp).toLocaleTimeString()}</p>
                                     <p className="text-[9px] font-black text-indigo-500 uppercase tracking-widest">{log.performed_by}</p>
                                  </div>
                               </div>
                            </div>
                         </div>
                       ))}
                    </div>
                 </div>
               )}
            </div>
         </div>
      </div>
    </div>
  );
}
