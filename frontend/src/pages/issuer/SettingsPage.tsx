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
  Activity,
  Database,
  Layers,
  Save,
  ShieldAlert,
  ArrowRight,
  Monitor,
  Heart,
  Cloud
} from 'lucide-react';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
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
      toast.success('Branding Architecture Synchronized');
    } catch (error: any) {
      toast.error(error.message || 'Branding update failed');
    }
  };

  const handleUpdateContact = async () => {
    try {
      await updateContactMutation.mutateAsync(contactForm);
      toast.success('Official Authority Records Updated');
    } catch (error: any) {
      toast.error(error.message || 'Contact record update failed');
    }
  };

  const handleRegenerateCredentials = async () => {
    if (!window.confirm('WARNING: Regenerating credentials will immediately invalidate existing access tokens and sever automated issuance flows. Authorize?')) {
      return;
    }
    try {
      await regenerateCredentialsMutation.mutateAsync();
      toast.success('API Access Keys Rotated & Synchronized');
    } catch (error: any) {
      toast.error(error.message || 'Credential rotation handshake failure');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Information copied to secure buffer');
  };

  if (settingsLoading) return (
    <div className="flex items-center justify-center py-32 min-h-[70vh] bg-[#F7F5F0]">
      <div className="text-center space-y-6">
        <div className="relative">
          <div className="w-20 h-20 border-t-2 border-[#D4A953] rounded-full animate-spin mx-auto" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Settings className="w-8 h-8 text-[#D4A953] animate-pulse" />
          </div>
        </div>
        <p className="text-[#7A8580] font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
          Accessing Root Command Center...
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F5F0]  pb-32 space-y-12 font-poppins">
      
      {/* Command Center Header HUD */}
      <div className="relative group">
        <div className="absolute -inset-4 bg-gradient-to-r from-[#D4A953]/10 via-[#D4A953]/5 to-[#D4A953]/10 rounded-[60px] blur-3xl opacity-50 transition-opacity duration-1000" />
        
        <div className="relative overflow-hidden rounded-b-[64px] bg-white border-b border-[#E2DDD4] pt-20 pb-28 px-10 lg:px-16 shadow-2xl backdrop-blur-3xl">
          <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none rotate-12">
             <Settings size={400} className="text-[#D4A953]" />
          </div>
          
          <div className="max-w-[1500px] mx-auto relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-16">
            <div className="space-y-10 max-w-3xl flex-1">
              <div className="flex flex-wrap items-center gap-4">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#D4A953]/10 border border-[#D4A953]/20 shadow-inner">
                  <Terminal className="w-4 h-4 text-[#D4A953]" />
                  <span className="text-[10px] font-black text-[#D4A953] uppercase tracking-widest">Command Center v4.0</span>
                </div>
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span className="text-[10px] font-black text-emerald-300 uppercase tracking-widest">Root Auth Active</span>
                </div>
              </div>

              <div className="space-y-6">
                <h1 className="text-5xl lg:text-8xl font-bold text-[#1A2820] tracking-tight leading-[1.1]">
                  Command <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#D4A953] via-[#E8C878] to-[#C49A45]">Center.</span>
                </h1>
                <p className="text-[#7A8580] text-xl lg:text-2xl font-medium leading-relaxed max-w-3xl">
                  Configure your organization's digital authority infrastructure. 
                  Manage branding, security protocols, and API orchestration at the root level.
                </p>
              </div>

              <div className="flex items-center gap-10 pt-4">
                 <div className="flex flex-col">
                    <span className="text-[10px] font-black text-[#7A8580] uppercase tracking-widest">Authority Node</span>
                    <span className="text-2xl font-bold text-[#1A2820] tracking-tight">{settings?.profile.name || 'Global Issuer Node'}</span>
                 </div>
                 <div className="h-12 w-px bg-white/10" />
                 <div className="flex flex-col">
                    <span className="text-[10px] font-black text-[#7A8580] uppercase tracking-widest">System Health</span>
                    <div className="flex items-center gap-2">
                       <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                       <span className="text-xl font-bold text-emerald-400 tracking-tight uppercase">{settings?.status.issuer_status || 'Operational'}</span>
                    </div>
                 </div>
              </div>
            </div>

            {/* Config Telemetry HUD */}
            <div className="flex-shrink-0 grid grid-cols-2 gap-6 relative hidden xl:grid">
               {[
                 { label: 'Authorized Since', val: settings?.status.approval_date ? new Date(settings.status.approval_date).toLocaleDateString() : 'N/A', icon: Clock, color: 'indigo' },
                 { label: 'Cloud Synchronized', val: 'PROD-US-1', icon: Cloud, color: 'cyan' },
               ].map((stat, i) => (
                 <div key={i} className="bg-[#FAFAF7]/40 p-10 rounded-[48px] border border-[#E2DDD4] backdrop-blur-3xl shadow-inner min-w-[240px] text-center space-y-4 group/stat relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-0 group-hover/stat:opacity-100 transition-opacity" />
                    <stat.icon className={cn("w-10 h-10 mx-auto mb-2 transition-transform group-hover/stat:scale-110", stat.color === 'indigo' ? 'text-[#D4A953]' : 'text-cyan-400')} />
                    <div>
                       <p className="text-2xl font-black text-[#1A2820] tracking-tighter">{stat.val}</p>
                       <p className="text-[10px] font-black text-[#7A8580] uppercase tracking-widest mt-1">{stat.label}</p>
                    </div>
                 </div>
               ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-10 lg:px-16">
         <div className="grid grid-cols-1 xl:grid-cols-12 gap-16">
            
            {/* Navigation HUD Sidebar */}
            <div className="xl:col-span-3 space-y-10">
               <div className="bg-white border border-[#E2DDD4] rounded-[56px] p-4 backdrop-blur-3xl shadow-3xl relative overflow-hidden group/nav">
                  <div className="absolute inset-0 bg-gradient-to-b from-[#D4A953]/5 to-transparent opacity-50" />
                  <div className="relative z-10 space-y-3">
                     {[
                       { id: 'branding', label: 'Identity Branding', icon: Palette, color: 'indigo' },
                       { id: 'contact', label: 'Official Records', icon: Mail, color: 'purple' },
                       { id: 'notifications', label: 'Alert Protocols', icon: Bell, color: 'amber' },
                       { id: 'security', label: 'Root Security', icon: Shield, color: 'emerald' },
                       { id: 'api', label: 'Access Keys', icon: Key, color: 'rose' },
                     ].map((item) => (
                       <button
                         key={item.id}
                         onClick={() => setActiveTab(item.id)}
                         className={cn(
                           "w-full flex items-center justify-between p-6 rounded-[32px] transition-all duration-500 group/btn font-bold text-sm border",
                           activeTab === item.id 
                             ? "bg-[#D4A953] border-[#D4A953] text-[#1A2820] shadow-3xl shadow-[#D4A953]/30 scale-[1.02]" 
                             : "bg-transparent border-transparent text-[#7A8580] hover:text-[#1A2820] hover:bg-[#FAFAF7]"
                         )}
                       >
                         <div className="flex items-center gap-5">
                           <item.icon className={cn("w-6 h-6 transition-transform group-hover/btn:scale-110", activeTab === item.id ? "text-[#1A2820]" : cn(
                              item.color === 'indigo' && "text-[#D4A953]",
                              item.color === 'purple' && "text-purple-400",
                              item.color === 'amber' && "text-amber-400",
                              item.color === 'emerald' && "text-emerald-400",
                              item.color === 'rose' && "text-rose-400"
                           ))} />
                           {item.label}
                         </div>
                         <ChevronRight className={cn("w-5 h-5 transition-transform duration-500", activeTab === item.id ? "translate-x-2" : "opacity-0")} />
                       </button>
                     ))}
                  </div>
               </div>

               {/* System Vitality Signal */}
               <div className="p-10 bg-white border border-[#E2DDD4] rounded-[56px] space-y-6 relative overflow-hidden shadow-2xl">
                  <div className="absolute top-0 right-0 p-8 opacity-5">
                     <Monitor size={100} />
                  </div>
                  <div className="flex items-center gap-4">
                     <div className="h-3 w-3 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_12px_rgba(16,185,129,0.5)]" />
                     <p className="text-[10px] font-black text-[#7A8580] uppercase tracking-widest">Ecosystem Link Stable</p>
                  </div>
                  <div className="space-y-2">
                     <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black text-[#7A8580] uppercase tracking-widest">Trust Pulse</span>
                        <span className="text-[10px] font-black text-[#1A2820] uppercase tracking-widest">99.9%</span>
                     </div>
                     <div className="h-1 w-full bg-[#FAFAF7] rounded-full overflow-hidden">
                        <div className="h-full w-[99.9%] bg-[#C49A45] shadow-[0_0_8px_rgba(79,70,229,0.5)]" />
                     </div>
                  </div>
               </div>
            </div>

            {/* Config Workspace HUD */}
            <div className="xl:col-span-9 space-y-16">
               <Card className="bg-white border border-[#E2DDD4] rounded-[64px] overflow-hidden shadow-3xl backdrop-blur-3xl min-h-[750px] relative group/workspace">
                  <div className="absolute top-0 right-0 p-24 opacity-5 pointer-events-none transition-transform group-hover/workspace:scale-110 duration-1000">
                     <Grid size={400} />
                  </div>

                  <CardContent className="p-16 relative z-10 h-full">
                     <Tabs value={activeTab} className="w-full">
                        
                        {/* Identity Branding Tab */}
                        <TabsContent value="branding" className="mt-0 space-y-16 animate-in fade-in slide-in-from-bottom-12 duration-1000">
                           <div className="space-y-4">
                              <h2 className="text-4xl font-bold text-[#1A2820] tracking-tight">Identity Branding</h2>
                              <p className="text-[#7A8580] font-medium text-xl max-w-2xl">Configure the visual signature and authority seals for your organization's digital issuance output.</p>
                           </div>

                           <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                              <div className="space-y-4">
                                 <Label className="text-[10px] font-black text-[#7A8580] uppercase tracking-widest ml-1">Official Institutional Logo (URL)</Label>
                                 <div className="relative group">
                                    <Monitor className="absolute left-6 top-1/2 -translate-y-1/2 text-[#7A8580] group-focus-within:text-[#D4A953] transition-colors w-5 h-5" />
                                    <Input
                                      type="url"
                                      placeholder="https://vault.institution.org/logo.png"
                                      value={brandingForm.logo_url}
                                      onChange={(e) => setBrandingForm({ ...brandingForm, logo_url: e.target.value })}
                                      className="h-20 pl-16 bg-[#FAFAF7] border-[#E2DDD4] focus:border-[#D4A953]/40 rounded-[28px] text-[#1A2820] px-8 font-bold text-lg shadow-inner placeholder:text-[#7A8580]"
                                    />
                                 </div>
                              </div>

                              <div className="space-y-4">
                                 <Label className="text-[10px] font-black text-[#7A8580] uppercase tracking-widest ml-1">Seal of Authenticity (URL)</Label>
                                 <div className="relative group">
                                    <ShieldCheck className="absolute left-6 top-1/2 -translate-y-1/2 text-[#7A8580] group-focus-within:text-[#D4A953] transition-colors w-5 h-5" />
                                    <Input
                                      type="url"
                                      placeholder="https://vault.institution.org/seal.png"
                                      value={brandingForm.seal_url}
                                      onChange={(e) => setBrandingForm({ ...brandingForm, seal_url: e.target.value })}
                                      className="h-20 pl-16 bg-[#FAFAF7] border-[#E2DDD4] focus:border-[#D4A953]/40 rounded-[28px] text-[#1A2820] px-8 font-bold text-lg shadow-inner placeholder:text-[#7A8580]"
                                    />
                                 </div>
                              </div>

                              <div className="lg:col-span-2 space-y-6">
                                 <Label className="text-[10px] font-black text-[#7A8580] uppercase tracking-widest ml-1">Authority Signature Color</Label>
                                 <div className="flex flex-col sm:flex-row gap-6">
                                    <div className="relative group">
                                       <input
                                         type="color"
                                         value={brandingForm.brand_color}
                                         onChange={(e) => setBrandingForm({ ...brandingForm, brand_color: e.target.value })}
                                         className="w-40 h-20 rounded-[28px] cursor-pointer bg-[#FAFAF7] border border-[#E2DDD4] appearance-none overflow-hidden shadow-inner"
                                       />
                                       <div className="absolute inset-0 rounded-[28px] border-4 border-[#E2DDD4] pointer-events-none group-hover:border-[#D4A953]/30 transition-all" />
                                    </div>
                                    <div className="flex-1 relative group">
                                       <Palette className="absolute left-6 top-1/2 -translate-y-1/2 text-[#7A8580] group-focus-within:text-[#D4A953] transition-colors w-5 h-5" />
                                       <Input
                                         type="text"
                                         placeholder="#4F46E5"
                                         value={brandingForm.brand_color}
                                         onChange={(e) => setBrandingForm({ ...brandingForm, brand_color: e.target.value })}
                                         className="h-20 pl-16 bg-[#FAFAF7] border-[#E2DDD4] focus:border-[#D4A953]/40 rounded-[28px] text-[#1A2820] px-8 font-mono text-xl font-bold shadow-inner uppercase tracking-widest placeholder:text-[#7A8580]"
                                       />
                                    </div>
                                 </div>
                              </div>
                           </div>

                           <div className="pt-10 border-t border-[#E2DDD4]">
                              <Button
                                onClick={handleUpdateBranding}
                                disabled={updateBrandingMutation.isPending}
                                className="h-20 px-16 rounded-[32px] bg-[#D4A953] hover:bg-[#C49A45] text-[#1A2820] font-bold text-xl shadow-3xl shadow-[#D4A953]/40 transition-all hover:scale-[1.02] active:scale-95 group/save"
                              >
                                {updateBrandingMutation.isPending ? <RefreshCw className="animate-spin mr-4 w-7 h-7" /> : <Save className="mr-4 w-7 h-7 group-hover/save:scale-110 transition-transform" />}
                                Apply Branding Architecture
                              </Button>
                           </div>
                        </TabsContent>

                        {/* Official Records Tab */}
                        <TabsContent value="contact" className="mt-0 space-y-16 animate-in fade-in slide-in-from-bottom-12 duration-1000">
                           <div className="space-y-4">
                              <h2 className="text-4xl font-bold text-[#1A2820] tracking-tight">Official Records</h2>
                              <p className="text-[#7A8580] font-medium text-xl max-w-2xl">Synchronize the institutional contact and directory records for this authority node.</p>
                           </div>

                           <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                              <div className="space-y-4">
                                 <Label className="text-[10px] font-black text-[#7A8580] uppercase tracking-widest ml-1">Administrative Email Endpoint</Label>
                                 <div className="relative group">
                                    <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-[#7A8580] group-focus-within:text-[#D4A953] transition-colors w-5 h-5" />
                                    <Input
                                      type="email"
                                      placeholder="authority@institution.org"
                                      value={contactForm.official_email}
                                      onChange={(e) => setContactForm({ ...contactForm, official_email: e.target.value })}
                                      className="h-20 pl-16 bg-[#FAFAF7] border-[#E2DDD4] focus:border-[#D4A953]/40 rounded-[28px] text-[#1A2820] px-8 font-bold text-lg shadow-inner placeholder:text-[#7A8580]"
                                    />
                                 </div>
                              </div>

                              <div className="space-y-4">
                                 <Label className="text-[10px] font-black text-[#7A8580] uppercase tracking-widest ml-1">Secure Operations Line</Label>
                                 <Input
                                   type="tel"
                                   placeholder="+1 (555) 000-0000"
                                   value={contactForm.official_phone}
                                   onChange={(e) => setContactForm({ ...contactForm, official_phone: e.target.value })}
                                   className="h-20 bg-[#FAFAF7] border-[#E2DDD4] focus:border-[#D4A953]/40 rounded-[28px] text-[#1A2820] px-8 font-bold text-lg shadow-inner placeholder:text-[#7A8580]"
                                 />
                              </div>

                              <div className="lg:col-span-2 space-y-4">
                                 <Label className="text-[10px] font-black text-[#7A8580] uppercase tracking-widest ml-1">Authority Domain Repository (URL)</Label>
                                 <div className="relative group">
                                    <Globe className="absolute left-6 top-1/2 -translate-y-1/2 text-[#7A8580] group-focus-within:text-[#D4A953] transition-colors w-5 h-5" />
                                    <Input
                                      type="url"
                                      placeholder="https://institution.org"
                                      value={contactForm.website_url}
                                      onChange={(e) => setContactForm({ ...contactForm, website_url: e.target.value })}
                                      className="h-20 pl-16 bg-[#FAFAF7] border-[#E2DDD4] focus:border-[#D4A953]/40 rounded-[28px] text-[#1A2820] px-8 font-bold text-lg shadow-inner placeholder:text-[#7A8580]"
                                    />
                                 </div>
                              </div>
                           </div>

                           <div className="pt-10 border-t border-[#E2DDD4]">
                              <Button
                                onClick={handleUpdateContact}
                                disabled={updateContactMutation.isPending}
                                className="h-20 px-16 rounded-[32px] bg-[#D4A953] hover:bg-[#C49A45] text-[#1A2820] font-bold text-xl shadow-3xl shadow-[#D4A953]/40 transition-all hover:scale-[1.02] active:scale-95 group/save"
                              >
                                {updateContactMutation.isPending ? <RefreshCw className="animate-spin mr-4 w-7 h-7" /> : <Save className="mr-4 w-7 h-7" />}
                                Authorize Record Synchronization
                              </Button>
                           </div>
                        </TabsContent>

                        {/* Alert Protocols Tab */}
                        <TabsContent value="notifications" className="mt-0 space-y-16 animate-in fade-in slide-in-from-bottom-12 duration-1000">
                           <div className="space-y-4">
                              <h2 className="text-4xl font-bold text-[#1A2820] tracking-tight">Alert Protocols</h2>
                              <p className="text-[#7A8580] font-medium text-xl max-w-2xl">Configure high-priority notification hooks for systemic and issuance-level events.</p>
                           </div>

                           {notifications && (
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                               {[
                                 { key: 'email_on_credential_issued', label: 'Issuance Handshake Signal', icon: Zap, color: 'indigo' },
                                 { key: 'email_on_credential_revoked', label: 'Authorized Revocation Alert', icon: AlertCircle, color: 'rose' },
                                 { key: 'email_on_bulk_job_complete', label: 'Batch Orchestration Complete', icon: Grid, color: 'cyan' },
                                 { key: 'email_on_verification_activity', label: 'External Verifier Telemetry', icon: Eye, color: 'purple' },
                                 { key: 'email_on_account_status_change', label: 'Infrastructure Status Alert', icon: Settings, color: 'amber' },
                                 { key: 'email_on_security_alert', label: 'Threat Intelligence Pulse', icon: Shield, color: 'emerald' },
                                 { key: 'push_notifications', label: 'Mobile Command Signals', icon: Bell, color: 'indigo' },
                               ].map((pref) => (
                                 <label 
                                   key={pref.key} 
                                   className="flex items-center justify-between p-10 rounded-[40px] bg-[#FAFAF7]/50 border border-[#E2DDD4] hover:border-[#D4A953]/30 cursor-pointer group transition-all relative overflow-hidden shadow-inner"
                                 >
                                   <div className="absolute top-0 right-0 p-8 opacity-0 group-hover:opacity-5 transition-opacity">
                                      <pref.icon size={60} />
                                   </div>
                                   <div className="flex items-center gap-6 relative z-10">
                                      <div className={cn("p-4 bg-[#FAFAF7] rounded-3xl transition-all group-hover:scale-110 shadow-lg border border-[#E2DDD4]", 
                                         pref.color === 'indigo' && "text-[#D4A953] group-hover:bg-[#D4A953]/10",
                                         pref.color === 'rose' && "text-rose-400 group-hover:bg-rose-500/10",
                                         pref.color === 'cyan' && "text-cyan-400 group-hover:bg-cyan-500/10",
                                         pref.color === 'purple' && "text-purple-400 group-hover:bg-purple-500/10",
                                         pref.color === 'amber' && "text-amber-400 group-hover:bg-amber-500/10",
                                         pref.color === 'emerald' && "text-emerald-400 group-hover:bg-emerald-500/10"
                                      )}>
                                         <pref.icon className="w-7 h-7" />
                                      </div>
                                      <span className="text-lg font-bold text-[#4A5351] group-hover:text-[#1A2820] transition-colors">{pref.label}</span>
                                   </div>
                                   <div className="relative z-10 scale-125">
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
                                      <div className="w-12 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#D4A953] shadow-inner" />
                                   </div>
                                 </label>
                               ))}
                             </div>
                           )}
                        </TabsContent>

                        {/* Root Security Tab */}
                        <TabsContent value="security" className="mt-0 space-y-16 animate-in fade-in slide-in-from-bottom-12 duration-1000">
                           <div className="space-y-4">
                              <h2 className="text-4xl font-bold text-[#1A2820] tracking-tight">Root Security</h2>
                              <p className="text-[#7A8580] font-medium text-xl max-w-2xl">Infrastructure security parameters and forensic audit retention policies for authority nodes.</p>
                           </div>

                           {security && (
                             <div className="space-y-12">
                               <div className="p-12 bg-[#D4A953]/10 border border-[#D4A953]/20 rounded-[56px] relative overflow-hidden shadow-3xl">
                                 <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none animate-pulse">
                                    <ShieldAlert size={140} />
                                 </div>
                                 <div className="flex gap-10 relative z-10">
                                   <div className="h-20 w-20 bg-white/10 rounded-[32px] flex items-center justify-center backdrop-blur-xl border border-[#E2DDD4] shadow-2xl transition-transform hover:rotate-12">
                                      <ShieldCheck className="w-10 h-10 text-[#D4A953]" />
                                   </div>
                                   <div className="flex-1 space-y-4">
                                     <p className="text-3xl font-bold text-[#1A2820] tracking-tight">Infrastructure Policy Hub</p>
                                     <p className="text-lg text-[#D4A953]/60 leading-relaxed max-w-3xl font-medium">
                                       These parameters govern the systemic traffic thresholds and forensic data longevity. 
                                       Modifications impact real-time issuance capacity and historical audit depth.
                                     </p>
                                   </div>
                                 </div>
                               </div>

                               <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                  <div className="space-y-4">
                                     <Label className="text-[10px] font-black text-[#7A8580] uppercase tracking-widest ml-1">Authority Traffic Quota (Req/Hr)</Label>
                                     <div className="relative group">
                                        <Cpu className="absolute left-6 top-1/2 -translate-y-1/2 text-[#7A8580] group-focus-within:text-[#D4A953] transition-colors w-6 h-6" />
                                        <Input
                                          type="number"
                                          value={security.api_rate_limit}
                                          onChange={(e) =>
                                            updateSecurityMutation.mutate({
                                              api_rate_limit: parseInt(e.target.value),
                                            })
                                          }
                                          className="h-20 pl-16 bg-[#FAFAF7] border-[#E2DDD4] focus:border-[#D4A953]/40 rounded-[28px] text-[#1A2820] text-xl font-bold shadow-inner transition-all"
                                        />
                                     </div>
                                  </div>

                                  <div className="space-y-4">
                                     <Label className="text-[10px] font-black text-[#7A8580] uppercase tracking-widest ml-1">Forensic Data Life (Retention Days)</Label>
                                     <div className="relative group">
                                        <Clock className="absolute left-6 top-1/2 -translate-y-1/2 text-[#7A8580] group-focus-within:text-[#D4A953] transition-colors w-6 h-6" />
                                        <Input
                                          type="number"
                                          value={security.audit_log_retention_days}
                                          onChange={(e) =>
                                            updateSecurityMutation.mutate({
                                              audit_log_retention_days: parseInt(e.target.value),
                                            })
                                          }
                                          className="h-20 pl-16 bg-[#FAFAF7] border-[#E2DDD4] focus:border-[#D4A953]/40 rounded-[28px] text-[#1A2820] text-xl font-bold shadow-inner transition-all"
                                        />
                                     </div>
                                  </div>
                               </div>
                             </div>
                           )}
                        </TabsContent>

                        {/* Access Orchestration Tab */}
                        <TabsContent value="api" className="mt-0 space-y-16 animate-in fade-in slide-in-from-bottom-12 duration-1000">
                           <div className="space-y-4">
                              <h2 className="text-4xl font-bold text-[#1A2820] tracking-tight">Access Orchestration</h2>
                              <p className="text-[#7A8580] font-medium text-xl max-w-2xl">High-trust cryptographic keys for automated issuance and external authority integration.</p>
                           </div>

                           {apiCredentials && (
                             <div className="space-y-12">
                               <div className="p-12 bg-rose-600/10 border border-rose-500/20 rounded-[56px] relative overflow-hidden shadow-3xl">
                                 <div className="flex gap-10">
                                   <div className="h-20 w-20 bg-rose-500/20 rounded-[32px] flex items-center justify-center backdrop-blur-xl border border-rose-500/20 shadow-2xl">
                                      <Lock className="w-10 h-10 text-rose-400" />
                                   </div>
                                   <div className="flex-1 space-y-3">
                                     <p className="text-3xl font-bold text-[#1A2820] tracking-tight">Sensitive Access Control</p>
                                     <p className="text-lg text-rose-200/60 leading-relaxed max-w-3xl font-medium">
                                       Authority secrets are cryptographically sensitive assets. Rotation will 
                                       permanently invalidate active handshake tokens across all nodes.
                                     </p>
                                   </div>
                                 </div>
                               </div>

                               <div className="space-y-10">
                                 <div className="space-y-4">
                                   <Label className="text-[10px] font-black text-[#7A8580] uppercase tracking-widest ml-1">Authority Client Infrastructure ID</Label>
                                   <div className="flex gap-4">
                                     <div className="relative flex-1 group">
                                        <Database className="absolute left-6 top-1/2 -translate-y-1/2 text-[#7A8580] group-focus-within:text-[#D4A953] transition-colors w-6 h-6" />
                                        <Input
                                          type="text"
                                          value={apiCredentials.client_id}
                                          readOnly
                                          className="h-20 pl-16 bg-[#FAFAF7] border-[#E2DDD4] rounded-[28px] text-[#7A8580] px-8 font-mono text-lg font-bold shadow-inner"
                                        />
                                     </div>
                                     <Button
                                       size="icon"
                                       variant="ghost"
                                       onClick={() => copyToClipboard(apiCredentials.client_id)}
                                       className="h-20 w-20 bg-[#FAFAF7] border border-[#E2DDD4] rounded-[28px] hover:bg-[#F5F0E8] transition-all shadow-3xl"
                                     >
                                       <Copy className="w-7 h-7 text-[#7A8580]" />
                                     </Button>
                                   </div>
                                 </div>

                                 <div className="space-y-4">
                                   <Label className="text-[10px] font-black text-[#7A8580] uppercase tracking-widest ml-1">Encrypted Client Authority Secret</Label>
                                   <div className="flex gap-4">
                                     <div className="relative flex-1 group">
                                        <Key className="absolute left-6 top-1/2 -translate-y-1/2 text-[#7A8580] group-focus-within:text-rose-400 transition-colors w-6 h-6" />
                                        <Input
                                          type={showSecret ? 'text' : 'password'}
                                          value={apiCredentials.client_secret}
                                          readOnly
                                          className="h-20 pl-16 bg-[#FAFAF7] border-[#E2DDD4] rounded-[28px] text-[#7A8580] px-8 font-mono text-lg font-bold shadow-inner"
                                        />
                                     </div>
                                     <Button
                                       size="icon"
                                       variant="ghost"
                                       onClick={() => setShowSecret(!showSecret)}
                                       className="h-20 w-20 bg-[#FAFAF7] border border-[#E2DDD4] rounded-[28px] hover:bg-[#F5F0E8] transition-all shadow-3xl"
                                     >
                                       {showSecret ? <EyeOff className="w-7 h-7 text-[#7A8580]" /> : <Eye className="w-7 h-7 text-[#7A8580]" />}
                                     </Button>
                                     <Button
                                       size="icon"
                                       variant="ghost"
                                       onClick={() => copyToClipboard(apiCredentials.client_secret)}
                                       className="h-20 w-20 bg-[#FAFAF7] border border-[#E2DDD4] rounded-[28px] hover:bg-[#F5F0E8] transition-all shadow-3xl"
                                     >
                                       <Copy className="w-7 h-7 text-[#7A8580]" />
                                     </Button>
                                   </div>
                                 </div>
                               </div>

                               <div className="pt-10 border-t border-[#E2DDD4]">
                                  <Button
                                    onClick={handleRegenerateCredentials}
                                    disabled={regenerateCredentialsMutation.isPending}
                                    className="h-20 px-16 rounded-[32px] bg-rose-600 hover:bg-rose-500 text-[#1A2820] font-bold text-xl shadow-3xl shadow-rose-600/40 transition-all hover:scale-[1.02] active:scale-95 group/rotate"
                                  >
                                    <RefreshCw className={cn("mr-4 w-7 h-7 transition-transform", regenerateCredentialsMutation.isPending && "animate-spin", !regenerateCredentialsMutation.isPending && "group-hover/rotate:rotate-180 duration-500")} />
                                    Rotate Authority Access Credentials
                                  </Button>
                               </div>
                             </div>
                           )}
                        </TabsContent>
                     </Tabs>
                  </CardContent>
               </Card>

               {/* Forensic Activity Ledger */}
               {auditLog && auditLog.logs.length > 0 && (
                 <div className="space-y-10">
                    <div className="flex items-center justify-between px-2">
                       <div className="space-y-1">
                          <h3 className="text-3xl font-bold text-[#1A2820] tracking-tight">Forensic Activity Ledger</h3>
                          <p className="text-[10px] font-black text-[#7A8580] uppercase tracking-widest">Historical trace of authority node modifications</p>
                       </div>
                       <Badge className="bg-[#D4A953]/10 text-[#D4A953] border-[#D4A953]/20 font-black text-[10px] px-4 py-1 rounded-full uppercase tracking-widest">LIVE TRACE</Badge>
                    </div>
                    <div className="grid grid-cols-1 gap-6">
                       {auditLog.logs.slice(0, 5).map((log) => (
                         <div key={log.id} className="group relative">
                            <div className="absolute -inset-1 bg-gradient-to-r from-[#D4A953]/10 to-[#D4A953]/10 rounded-[40px] opacity-0 group-hover:opacity-100 blur transition-all duration-500" />
                            <div className="relative bg-white border border-[#E2DDD4] rounded-[40px] p-8 backdrop-blur-3xl transition-all group-hover:translate-x-2 shadow-2xl">
                               <div className="flex flex-col sm:flex-row items-start justify-between gap-8">
                                  <div className="flex items-center gap-6">
                                     <div className="h-16 w-16 rounded-[24px] bg-[#FAFAF7] border border-[#E2DDD4] flex items-center justify-center text-[#7A8580] group-hover:text-[#D4A953] group-hover:bg-[#D4A953]/10 transition-all shadow-inner">
                                        <Activity size={28} />
                                     </div>
                                     <div className="space-y-2">
                                        <div className="flex items-center gap-3">
                                           <p className="text-xl font-bold  group-hover:text-[#1A2820] transition-colors">{log.action}</p>
                                           <div className="h-1.5 w-1.5 rounded-full bg-[#C49A45] shadow-[0_0_8px_rgba(79,70,229,0.5)]" />
                                        </div>
                                        <p className="text-sm text-[#7A8580] font-medium leading-relaxed max-w-xl">{log.description}</p>
                                     </div>
                                  </div>
                                  <div className="flex flex-col items-start sm:items-end gap-2 shrink-0">
                                     <div className="flex items-center gap-2 px-4 py-1 rounded-full bg-[#FAFAF7] border border-[#E2DDD4]">
                                        <Clock className="w-3.5 h-3.5 text-[#7A8580]" />
                                        <p className="text-[10px] font-black text-[#7A8580] uppercase tracking-widest">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</p>
                                     </div>
                                     <div className="flex items-center gap-2 px-4 py-1 rounded-full bg-[#D4A953]/10 border border-[#D4A953]/20">
                                        <Fingerprint className="w-3.5 h-3.5 text-[#D4A953]" />
                                        <p className="text-[10px] font-black text-[#D4A953] uppercase tracking-widest">{log.performed_by}</p>
                                     </div>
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
