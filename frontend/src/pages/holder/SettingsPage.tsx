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

      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 -mt-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Sidebar: Identity Spotlight */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="bg-white border border-[#E2DDD4] rounded-2xl overflow-hidden text-[#1A2820] shadow-sm relative group">
             <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <Fingerprint size={120} className="text-[#1A2820]" />
             </div>
             <CardContent className="p-8 space-y-6">
                <div className="flex flex-col items-center text-center space-y-4">
                   <div className="relative">
                      <div className="h-24 w-24 rounded-2xl bg-[#D4A953]/10 border border-[#D4A953]/20 flex items-center justify-center text-[#D4A953]">
                        <User size={40} />
                      </div>
                      <div className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full bg-[#1A3A2A] border-4 border-white flex items-center justify-center text-white">
                        <ShieldCheck size={14} />
                      </div>
                   </div>
                   <div>
                      <h3 className="text-lg font-extrabold text-[#1A2820]">{profile?.name || 'Identity Holder'}</h3>
                      <p className="text-[#7A8580] text-xs font-medium">{profile?.email}</p>
                   </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-[#E2DDD4]">
                   <div className="p-4 bg-[#FAFAF7] rounded-xl border border-[#E2DDD4] flex items-center justify-between">
                      <div className="flex items-center gap-3">
                         <Activity className="text-[#1A3A2A]" size={16} />
                         <span className="text-[10px] font-bold uppercase tracking-widest text-[#7A8580]">Security Score</span>
                      </div>
                      <span className="text-base font-extrabold text-[#1A3A2A]">98%</span>
                   </div>
                   <div className="p-4 bg-[#FAFAF7] rounded-xl border border-[#E2DDD4] flex items-center justify-between">
                      <div className="flex items-center gap-3">
                         <History className="text-[#D4A953]" size={16} />
                         <span className="text-[10px] font-bold uppercase tracking-widest text-[#7A8580]">Last Sync</span>
                      </div>
                      <span className="text-[9px] font-black text-[#7A8580] uppercase tracking-wider">2M AGO</span>
                   </div>
                </div>

                <Button className="w-full h-11 rounded-xl bg-white border border-[#E2DDD4] hover:bg-rose-500/10 text-rose-500 font-bold text-xs transition-colors mt-2">
                   <LogOut className="w-4 h-4 mr-2" /> Sign Out from Vault
                </Button>
             </CardContent>
          </Card>

          {/* Security Checklist */}
          <div className="bg-[#FAFAF7] border border-[#E2DDD4] rounded-2xl p-6 space-y-4">
             <h4 className="text-xs font-bold text-[#7A8580] uppercase tracking-widest flex items-center gap-2">
                <ShieldCheck className="text-[#D4A953]" size={15} />
                Vault Compliance
             </h4>
             <div className="space-y-3">
                {[
                  { label: 'E2E Encryption', active: true },
                  { label: 'DID Hardware Bound', active: true },
                  { label: 'Biometric Lock', active: false },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between group">
                    <span className="text-xs font-bold text-[#1A2820]">{item.label}</span>
                    {item.active ? (
                      <div className="h-6 w-6 rounded-full bg-[#1A3A2A]/10 flex items-center justify-center text-[#1A3A2A]">
                        <CheckCircle2 size={13} />
                      </div>
                    ) : (
                      <Button variant="ghost" className="h-6 px-3 rounded-full text-[9px] font-black uppercase text-[#D4A953] hover:text-[#C49A45] hover:bg-[#D4A953]/5 animate-none">Enable</Button>
                    )}
                  </div>
                ))}
             </div>
          </div>
        </div>

        {/* Right Content Area: Multi-step Settings */}
        <div className="lg:col-span-8">
          <Tabs defaultValue="identity" className="space-y-6">
            <TabsList className="bg-[#FAFAF7] border border-[#E2DDD4] rounded-xl p-1 h-12 shadow-sm w-full lg:w-auto flex">
              {[
                { val: 'identity', label: 'Identity', icon: Fingerprint },
                { val: 'notifications', label: 'Alerts', icon: Bell },
                { val: 'privacy', label: 'Privacy', icon: Lock },
                { val: 'security', label: 'System', icon: Cpu },
              ].map(t => (
                <TabsTrigger 
                  key={t.val}
                  value={t.val} 
                  className="rounded-lg px-6 h-full data-[state=active]:bg-[#D4A953] data-[state=active]:text-[#1A2820] font-bold text-[#7A8580] transition-all gap-2 text-xs flex-1 sm:flex-initial"
                >
                  <t.icon size={14} />
                  <span>{t.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>

            {/* Identity Tab Content */}
            <TabsContent value="identity" className="space-y-6 mt-0 focus-visible:outline-none">
              
              {/* National ID Verified Badge */}
              {profile?.national_id_verified && (
                <div className="p-6 rounded-2xl bg-gradient-to-br from-[#1A3A2A]/10 via-transparent to-transparent border border-[#1A3A2A]/20 flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-[#1A3A2A] flex items-center justify-center text-white shadow-md shadow-[#1A3A2A]/20">
                      <ShieldCheck size={24} />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#1A2820]">National ID Verified</h3>
                      <p className="text-[#7A8580] text-xs font-medium mt-1">Your identity is linked to the eKYC national registry.</p>
                    </div>
                  </div>
                  <Button variant="outline" className="h-10 px-5 rounded-xl border-[#1A3A2A]/30 text-[#1A3A2A] font-bold hover:bg-[#1A3A2A]/10 text-xs">View Certificate</Button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="bg-white border border-[#E2DDD4] rounded-2xl shadow-sm p-6 space-y-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-[#7A8580] uppercase tracking-widest">National ID Number</p>
                    <p className="text-base font-extrabold text-[#1A2820] font-mono tracking-widest">{profile?.national_id || 'NOT_LINKED'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-[#7A8580] uppercase tracking-widest">Phone Registration</p>
                    <p className="text-base font-extrabold text-[#1A2820]">{profile?.phone_number || 'N/A'}</p>
                  </div>
                </Card>
                <Card className="bg-white border border-[#E2DDD4] rounded-2xl shadow-sm p-6 space-y-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-[#7A8580] uppercase tracking-widest">Wallet Architecture</p>
                    <p className="text-base font-extrabold text-[#1A2820]">Decentralized E2E</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-[#7A8580] uppercase tracking-widest">Device Binding</p>
                    <div className="flex items-center gap-2 text-[#D4A953] font-extrabold text-base">
                      <Smartphone size={16} />
                      <span>{profile?.wallet?.device_id?.substring(0, 8) || 'BOUND'}</span>
                    </div>
                  </div>
                </Card>
              </div>

              {/* DID Controller Section */}
              <Card className="bg-[#FAFAF7] border border-[#E2DDD4] rounded-2xl overflow-hidden shadow-sm">
                <CardHeader className="p-6 border-b border-[#E2DDD4] bg-white">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base font-extrabold flex items-center gap-3 text-[#1A2820]">
                      <Key className="text-[#D4A953]" size={18} />
                      Decentralized Identifier
                    </CardTitle>
                    <Badge variant="outline" className="border-[#D4A953]/20 text-[#D4A953] font-bold text-[9px] uppercase tracking-wider">ECDSA SECP256K1</Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  <div className="space-y-4">
                    <div className="relative group">
                       <div className="p-5 bg-white rounded-xl border border-[#E2DDD4] text-[#1A2820] font-mono text-xs md:text-sm break-all leading-relaxed pr-16">
                          {showFullDID ? profile?.did : `${profile?.did?.substring(0, 64)}...`}
                       </div>
                       <div className="absolute top-3 right-3 flex gap-1">
                          <Button size="icon" variant="ghost" onClick={() => setShowFullDID(!showFullDID)} className="h-8 w-8 text-[#7A8580] hover:text-[#1A2820] hover:bg-[#FAFAF7] rounded-lg">
                             {showFullDID ? <EyeOff size={16} /> : <Eye size={16} />}
                          </Button>
                          <Button size="icon" variant="ghost" onClick={() => handleCopyToClipboard(profile?.did || '', 'DID')} className="h-8 w-8 text-[#7A8580] hover:text-[#1A2820] hover:bg-[#FAFAF7] rounded-lg">
                             <Copy size={16} />
                          </Button>
                       </div>
                    </div>
                    <p className="text-[10px] text-[#7A8580] font-medium leading-relaxed">
                      This is your cryptographically unique identity string. It is the root of all your verified credentials and cannot be modified.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Notifications Tab Content */}
            <TabsContent value="notifications" className="space-y-6 mt-0 focus-visible:outline-none">
              <div className="space-y-4">
                 {[
                   { id: 'notificationsEnabled', label: 'Master Notification System', desc: 'Enable all system-wide alerts and security warnings.' },
                   { id: 'emailNotifications', label: 'Email Dispatch', desc: 'Receive high-importance reports and access logs via email.' },
                   { id: 'pushNotifications', label: 'Push Handlers', desc: 'Real-time mobile and desktop notifications for disclosure events.' },
                 ].map((opt) => (
                    <div key={opt.id} className="p-6 bg-white border border-[#E2DDD4] rounded-2xl flex items-center justify-between gap-6 group hover:border-[#D4A953]/50 transition-all shadow-sm">
                       <div className="space-y-1">
                         <h4 className="text-base font-extrabold text-[#1A2820]">{opt.label}</h4>
                         <p className="text-[#7A8580] text-xs font-medium">{opt.desc}</p>
                       </div>
                       <Switch 
                         checked={(notificationForm as any)[opt.id]} 
                         onCheckedChange={(val) => setNotificationForm(p => ({ ...p, [opt.id]: val }))}
                       />
                    </div>
                  ))}
                  <Button onClick={handleNotificationsSave} className="w-full h-12 rounded-xl bg-[#D4A953] hover:bg-[#C49A45] text-[#1A2820] font-bold text-sm shadow-md transition-all hover:scale-[1.01] active:scale-95 mt-4">
                     Update Alerts System
                  </Button>
              </div>
            </TabsContent>

            {/* Privacy Tab Content */}
            <TabsContent value="privacy" className="space-y-6 mt-0 focus-visible:outline-none">
               <Card className="bg-white border border-[#E2DDD4] rounded-2xl p-6 space-y-6 shadow-sm">
                  <div className="space-y-4">
                    <Label className="text-base font-extrabold text-[#1A2820]">Visibility & Trust Level</Label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                       {['private', 'restricted', 'public'].map((lvl) => (
                         <div 
                           key={lvl}
                           onClick={() => setPrivacyForm(p => ({ ...p, privacyLevel: lvl as any }))}
                           className={cn(
                             "p-5 rounded-xl border-2 cursor-pointer transition-all space-y-2",
                             privacyForm.privacyLevel === lvl ? "bg-[#D4A953] border-[#C49A45] text-[#1A2820]" : "bg-[#FAFAF7] border-transparent text-[#7A8580] hover:border-[#E2DDD4] hover:bg-white"
                           )}
                         >
                             <p className="font-black text-[9px] uppercase tracking-widest">{lvl}</p>
                             <p className="text-xs font-medium">{lvl === 'private' ? 'Invisible to Registry' : lvl === 'restricted' ? 'Verified Only' : 'Open Search'}</p>
                          </div>
                       ))}
                    </div>
                  </div>

                  <div className="p-4 bg-[#FAFAF7] rounded-xl border border-[#E2DDD4] text-[#1A2820] flex items-center justify-between gap-6">
                     <div className="space-y-1">
                        <h4 className="text-sm font-bold text-[#1A2820]">Auto-Handshake Protocol</h4>
                        <p className="text-[#7A8580] text-xs font-medium">Automatically respond to verification requests from high-trust institutions.</p>
                     </div>
                     <Switch 
                       checked={privacyForm.autoShareEnabled} 
                       onCheckedChange={(val) => setPrivacyForm(p => ({ ...p, autoShareEnabled: val }))}
                     />
                  </div>

                  <Button onClick={handlePrivacySave} className="w-full h-12 rounded-xl bg-[#D4A953] hover:bg-[#C49A45] text-[#1A2820] font-bold text-sm shadow-md transition-all hover:scale-[1.01] active:scale-95">
                    Save Privacy Configuration
                  </Button>
               </Card>
            </TabsContent>

            {/* Danger / System Tab Content */}
            <TabsContent value="security" className="space-y-6 mt-0 focus-visible:outline-none">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="bg-white border border-[#E2DDD4] rounded-2xl p-6 space-y-4 shadow-sm">
                     <h4 className="text-base font-extrabold flex items-center gap-2 text-[#1A2820]">
                       <Download className="text-[#D4A953] w-5 h-5" />
                       Vault Export
                     </h4>
                     <p className="text-[#7A8580] text-xs leading-relaxed">Download a cryptographically sealed package containing all your credentials and identity metadata.</p>
                     <Button variant="outline" className="h-11 w-full rounded-xl font-bold border-[#E2DDD4] bg-[#FAFAF7] text-[#1A2820] hover:bg-[#F5F0E8] text-xs mt-2">Seal & Download</Button>
                  </Card>
                  <Card className="bg-rose-500/5 border border-rose-500/10 rounded-2xl p-6 space-y-4 shadow-sm">
                     <h4 className="text-base font-extrabold text-rose-500 flex items-center gap-2">
                       <ShieldAlert className="text-rose-500 w-5 h-5" />
                       Purge Identity
                     </h4>
                     <p className="text-rose-950/60 text-xs leading-relaxed">Irreversibly delete all cryptographic keys and credentials from this device. Cannot be undone.</p>
                     <Button className="h-11 w-full rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs mt-2">Initiate Purge</Button>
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
