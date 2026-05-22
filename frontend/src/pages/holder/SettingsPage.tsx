/**
 * Settings Page - Premium Edition
 * 
 * A high-fidelity "Account Vault" for managing identity and security.
 * Features: Identity Spotlight, Security Health, and Advanced DID Controls.
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  useHolderProfile,
  useUpdateProfile,
  useHolderSettings,
  useUpdateSettings,
  useUpdateNotificationPreferences,
  useUpdatePrivacySettings,
} from '@/modules/holder';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/use-toast';
import { 
  User, 
  Bell, 
  Lock, 
  Trash2, 
  Shield, 
  Calendar, 
  Phone, 
  MapPin, 
  CheckCircle2, 
  AlertCircle, 
  Download, 
  Eye, 
  EyeOff, 
  Copy, 
  Wallet, 
  Key, 
  Camera,
  ShieldCheck,
  Zap,
  Cpu,
  Smartphone,
  Fingerprint,
  History,
  Activity,
  LogOut,
  ChevronRight,
  MoreVertical,
  ShieldAlert
} from 'lucide-react';
import { cn } from '@/shared/utils/cn';

export const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: profile } = useHolderProfile();
  const { data: settings } = useHolderSettings();
  const { mutate: updateNotifications } = useUpdateNotificationPreferences();
  const { mutate: updatePrivacy } = useUpdatePrivacySettings();

  const [notificationForm, setNotificationForm] = useState({
    emailNotifications: settings?.emailNotifications || false,
    pushNotifications: settings?.pushNotifications || false,
    notificationsEnabled: settings?.notificationsEnabled || false,
  });

  const [privacyForm, setPrivacyForm] = useState({
    privacyLevel: (settings?.privacyLevel as 'public' | 'private' | 'restricted') || 'private',
    autoShareEnabled: settings?.autoShareEnabled || false,
  });

  // Sync forms when settings load
  React.useEffect(() => {
    if (settings) {
      setNotificationForm({
        emailNotifications: settings.emailNotifications || false,
        pushNotifications: settings.pushNotifications || false,
        notificationsEnabled: settings.notificationsEnabled || false,
      });
      setPrivacyForm({
        privacyLevel: (settings.privacyLevel as 'public' | 'private' | 'restricted') || 'private',
        autoShareEnabled: settings.autoShareEnabled || false,
      });
    }
  }, [settings]);

  const [showFullDID, setShowFullDID] = useState(false);

  const handleCopyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: 'Copied', description: `${label} copied to clipboard` });
  };

  const handleNotificationsSave = () => {
    updateNotifications(notificationForm);
    toast({ title: 'Success', description: 'Preferences updated.' });
  };

  const handlePrivacySave = () => {
    updatePrivacy(privacyForm);
    toast({ title: 'Success', description: 'Privacy settings updated.' });
  };

  return (
    <div className="space-y-8 pb-16 font-poppins bg-[#F7F5F0] min-h-screen">
      
      {/* Header */}
      <div className="relative bg-white border-b border-[#E2DDD4] overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-[0.02] pointer-events-none rotate-12">
          <Lock size={280} className="text-[#D4A953]" />
        </div>
        <div className="absolute bottom-0 left-10 p-4 opacity-[0.02] pointer-events-none -rotate-12">
          <User size={180} className="text-[#D4A953]" />
        </div>
        <div className="relative max-w-[1280px] mx-auto px-6 lg:px-10 pt-12 pb-16">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
            <div className="space-y-6 max-w-3xl flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4A953]/10 border border-[#D4A953]/20 shadow-inner">
                  <Lock className="w-3.5 h-3.5 text-[#D4A953]" />
                  <span className="text-[9px] font-black text-[#D4A953] uppercase tracking-wider">Account Vault</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A3A2A]/10 border border-[#1A3A2A]/20">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1A3A2A] animate-pulse" />
                  <span className="text-[9px] font-black text-[#1A3A2A] uppercase tracking-wider">System Online</span>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-[#D4A953] text-xs font-bold uppercase tracking-widest leading-none">Configuration</p>
                <h1 className="text-3xl lg:text-4xl font-extrabold text-[#1A2820] tracking-tight">Vault Settings</h1>
                <p className="text-[#7A8580] text-sm lg:text-base font-medium leading-relaxed max-w-xl">
                  Configure your digital identity presence and manage your high-security cryptographic assets.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 -mt-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Left Sidebar: Identity Spotlight */}
        <div className="lg:col-span-4 space-y-8">
          <Card className="bg-white border-0 rounded-[40px] overflow-hidden text-gray-900 shadow-2xl relative group">
             <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
               <Fingerprint size={120} />
             </div>
             <CardContent className="p-10 space-y-8">
                <div className="flex flex-col items-center text-center space-y-4">
                   <div className="relative">
                      <div className="h-24 w-24 rounded-3xl bg-indigo-500/20 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                        <User size={40} />
                      </div>
                      <div className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full bg-emerald-500 border-4 border-slate-900 flex items-center justify-center text-gray-900">
                        <ShieldCheck size={14} />
                      </div>
                   </div>
                   <div>
                      <h3 className="text-xl font-bold">{profile?.name || 'Identity Holder'}</h3>
                      <p className="text-gray-500 text-sm font-medium">{profile?.email}</p>
                   </div>
                </div>

                <div className="space-y-4 pt-4">
                   <div className="p-5 bg-gray-50 rounded-3xl border border-gray-100 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                         <Activity className="text-emerald-400" size={18} />
                         <span className="text-xs font-bold uppercase tracking-widest text-gray-600">Security Score</span>
                      </div>
                      <span className="text-lg font-black text-emerald-400">98%</span>
                   </div>
                   <div className="p-5 bg-gray-50 rounded-3xl border border-gray-100 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                         <History className="text-indigo-400" size={18} />
                         <span className="text-xs font-bold uppercase tracking-widest text-gray-600">Last Sync</span>
                      </div>
                      <span className="text-[10px] font-black text-gray-500">2M AGO</span>
                   </div>
                </div>

                <Button className="w-full h-14 rounded-2xl bg-white text-slate-900 hover:bg-slate-100 font-bold">
                   <LogOut className="w-4 h-4 mr-2" /> Sign Out from Vault
                </Button>
             </CardContent>
          </Card>

          {/* Security Checklist */}
          <div className="bg-slate-50 border border-slate-100 rounded-[40px] p-8 space-y-6">
             <h4 className="text-sm font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <ShieldCheck className="text-indigo-600" size={16} />
                Vault Compliance
             </h4>
             <div className="space-y-4">
                {[
                  { label: 'E2E Encryption', active: true },
                  { label: 'DID Hardware Bound', active: true },
                  { label: 'Biometric Lock', active: false },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between group">
                    <span className="text-sm font-bold text-slate-600">{item.label}</span>
                    {item.active ? (
                      <div className="h-6 w-6 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                        <CheckCircle2 size={14} />
                      </div>
                    ) : (
                      <Button variant="ghost" className="h-6 px-3 rounded-full text-[10px] font-black uppercase text-indigo-600 hover:bg-indigo-50">Enable</Button>
                    )}
                  </div>
                ))}
             </div>
          </div>
        </div>

        {/* Right Content Area: Multi-step Settings */}
        <div className="lg:col-span-8">
          <Tabs defaultValue="identity" className="space-y-12">
            <TabsList className="bg-white border border-slate-200 rounded-[28px] p-1 h-14 shadow-sm w-full lg:w-auto">
              {[
                { val: 'identity', label: 'Identity', icon: Fingerprint },
                { val: 'notifications', label: 'Alerts', icon: Bell },
                { val: 'privacy', label: 'Privacy', icon: Lock },
                { val: 'security', label: 'System', icon: Cpu },
              ].map(t => (
                <TabsTrigger 
                  key={t.val}
                  value={t.val} 
                  className="rounded-[24px] px-8 h-full data-[state=active]:bg-white data-[state=active]:text-gray-900 font-bold transition-all gap-2"
                >
                  <t.icon size={16} />
                  <span className="hidden sm:inline">{t.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>

            {/* Identity Tab Content */}
            <TabsContent value="identity" className="space-y-12 mt-0 focus-visible:outline-none">
              
              {/* National ID Verified Badge */}
              {profile?.national_id_verified && (
                <div className="p-8 rounded-[40px] bg-gradient-to-br from-emerald-500/10 via-transparent to-transparent border border-emerald-500/20 flex flex-col md:flex-row items-center justify-between gap-8">
                  <div className="flex items-center gap-6">
                    <div className="h-16 w-16 rounded-3xl bg-emerald-500 flex items-center justify-center text-gray-900 shadow-lg shadow-emerald-500/20">
                      <ShieldCheck size={32} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">National ID Verified</h3>
                      <p className="text-gray-400 font-medium">Your identity is linked to the eKYC national registry.</p>
                    </div>
                  </div>
                  <Button variant="outline" className="h-12 px-6 rounded-xl border-emerald-500/30 text-emerald-700 font-bold hover:bg-emerald-500/10">View Certificate</Button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card className="bg-white border border-slate-200 rounded-[40px] shadow-sm p-10 space-y-6">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">National ID Number</p>
                    <p className="text-lg font-bold text-slate-900 font-mono tracking-widest">{profile?.national_id || 'NOT_LINKED'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Phone Registration</p>
                    <p className="text-lg font-bold text-slate-900">{profile?.phone_number || 'N/A'}</p>
                  </div>
                </Card>
                <Card className="bg-white border border-slate-200 rounded-[40px] shadow-sm p-10 space-y-6">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Wallet Architecture</p>
                    <p className="text-lg font-bold text-slate-900">Decentralized E2E</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Device Binding</p>
                    <div className="flex items-center gap-2 text-indigo-600 font-bold">
                      <Smartphone size={16} />
                      <span>{profile?.wallet?.device_id?.substring(0, 8) || 'BOUND'}</span>
                    </div>
                  </div>
                </Card>
              </div>

              {/* DID Controller Section */}
              <Card className="bg-slate-50 border border-slate-100 rounded-[40px] overflow-hidden">
                <CardHeader className="p-10 border-b border-slate-200 bg-white">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-xl font-bold flex items-center gap-3">
                      <Key className="text-indigo-600" />
                      Decentralized Identifier
                    </CardTitle>
                    <Badge variant="outline" className="border-indigo-200 text-indigo-600 font-black text-[10px]">ECDSA SECP256K1</Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-10 space-y-8">
                  <div className="space-y-4">
                    <div className="relative group">
                       <div className="p-6 bg-white rounded-3xl text-gray-900 font-mono text-sm break-all leading-relaxed">
                          {showFullDID ? profile?.did : `${profile?.did?.substring(0, 64)}...`}
                       </div>
                       <div className="absolute top-4 right-4 flex gap-2">
                          <Button size="icon" variant="ghost" onClick={() => setShowFullDID(!showFullDID)} className="h-10 w-10 text-gray-500 hover:text-gray-900">
                             {showFullDID ? <EyeOff size={18} /> : <Eye size={18} />}
                          </Button>
                          <Button size="icon" variant="ghost" onClick={() => handleCopyToClipboard(profile?.did || '', 'DID')} className="h-10 w-10 text-gray-500 hover:text-gray-900">
                             <Copy size={18} />
                          </Button>
                       </div>
                    </div>
                    <p className="text-xs text-gray-400 font-medium leading-relaxed">
                      This is your cryptographically unique identity string. It is the root of all your verified credentials and cannot be modified.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Notifications Tab Content */}
            <TabsContent value="notifications" className="space-y-12 mt-0 focus-visible:outline-none">
              <div className="space-y-8">
                 {[
                   { id: 'notificationsEnabled', label: 'Master Notification System', desc: 'Enable all system-wide alerts and security warnings.' },
                   { id: 'emailNotifications', label: 'Email Dispatch', desc: 'Receive high-importance reports and access logs via email.' },
                   { id: 'pushNotifications', label: 'Push Handlers', desc: 'Real-time mobile and desktop notifications for disclosure events.' },
                 ].map((opt) => (
                   <div key={opt.id} className="p-8 bg-white border border-slate-200 rounded-[40px] flex items-center justify-between gap-8 group hover:border-indigo-200 transition-all">
                      <div className="space-y-1">
                        <h4 className="text-xl font-bold text-slate-900">{opt.label}</h4>
                        <p className="text-gray-400 font-medium">{opt.desc}</p>
                      </div>
                      <Switch 
                        checked={(notificationForm as any)[opt.id]} 
                        onCheckedChange={(val) => setNotificationForm(p => ({ ...p, [opt.id]: val }))}
                      />
                   </div>
                 ))}
                 <Button onClick={handleNotificationsSave} className="w-full h-16 rounded-[24px] bg-white text-gray-900 font-bold text-lg shadow-xl hover:bg-slate-800 transition-all">
                    Update Alerts System
                 </Button>
              </div>
            </TabsContent>

            {/* Privacy Tab Content */}
            <TabsContent value="privacy" className="space-y-12 mt-0 focus-visible:outline-none">
               <Card className="bg-white border border-slate-200 rounded-[40px] p-10 space-y-10">
                  <div className="space-y-6">
                    <Label className="text-lg font-bold text-slate-900">Visibility & Trust Level</Label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                       {['private', 'restricted', 'public'].map((lvl) => (
                         <div 
                           key={lvl}
                           onClick={() => setPrivacyForm(p => ({ ...p, privacyLevel: lvl as any }))}
                           className={cn(
                             "p-6 rounded-[28px] border-2 cursor-pointer transition-all space-y-2",
                             privacyForm.privacyLevel === lvl ? "bg-indigo-600 border-indigo-400 text-gray-900" : "bg-slate-50 border-transparent text-gray-400 hover:border-slate-200"
                           )}
                         >
                            <p className="font-black text-[10px] uppercase tracking-widest">{lvl}</p>
                            <p className="text-xs font-medium">{lvl === 'private' ? 'Invisible to Registry' : lvl === 'restricted' ? 'Verified Only' : 'Open Search'}</p>
                         </div>
                       ))}
                    </div>
                  </div>

                  <div className="p-8 bg-white rounded-[32px] text-gray-900 flex items-center justify-between gap-8">
                     <div className="space-y-1">
                        <h4 className="text-lg font-bold">Auto-Handshake Protocol</h4>
                        <p className="text-gray-500 text-sm">Automatically respond to verification requests from high-trust institutions.</p>
                     </div>
                     <Switch 
                       checked={privacyForm.autoShareEnabled} 
                       onCheckedChange={(val) => setPrivacyForm(p => ({ ...p, autoShareEnabled: val }))}
                     />
                  </div>

                  <Button onClick={handlePrivacySave} className="w-full h-16 rounded-[24px] bg-white text-gray-900 font-bold text-lg shadow-xl hover:bg-slate-800 transition-all">
                    Save Privacy Configuration
                 </Button>
               </Card>
            </TabsContent>

            {/* Danger / System Tab Content */}
            <TabsContent value="security" className="space-y-12 mt-0 focus-visible:outline-none">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <Card className="bg-white border border-slate-200 rounded-[40px] p-10 space-y-6">
                     <h4 className="text-xl font-bold flex items-center gap-3">
                       <Download className="text-indigo-600" />
                       Vault Export
                     </h4>
                     <p className="text-gray-400 text-sm leading-relaxed">Download a cryptographically sealed package containing all your credentials and identity metadata.</p>
                     <Button variant="outline" className="h-14 w-full rounded-2xl font-bold border-slate-200">Seal & Download</Button>
                  </Card>
                  <Card className="bg-rose-500/5 border border-rose-500/10 rounded-[40px] p-10 space-y-6">
                     <h4 className="text-xl font-bold text-rose-600 flex items-center gap-3">
                       <ShieldAlert className="text-rose-600" />
                       Purge Identity
                     </h4>
                     <p className="text-rose-900/60 text-sm leading-relaxed">Irreversibly delete all cryptographic keys and credentials from this device. Cannot be undone.</p>
                     <Button className="h-14 w-full rounded-2xl bg-rose-600 hover:bg-rose-700 text-gray-900 font-bold">Initiate Purge</Button>
                  </Card>
               </div>
            </TabsContent>

          </Tabs>
        </div>
      </div>
      </div>
    </div>
  );
};
