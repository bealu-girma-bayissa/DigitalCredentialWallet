import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bell, 
  Send, 
  Users, 
  Building2, 
  User, 
  Globe,
  Radio,
  Zap,
  Shield,
  Activity,
  Layers,
  Cpu,
  Verified,
  Lock,
  Smartphone,
  ExternalLink,
  ChevronRight,
  MoreVertical,
  Terminal,
  History,
  Database,
  ArrowRight,
  ShieldCheck,
  Megaphone,
  AlertCircle,
  Eye,
  Fingerprint,
  Settings
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Loader } from '@/shared/components/Loader';
import { toast } from 'sonner';
import { useSendNotification } from '@/modules/admin/features/notifications';
import { cn } from '@/shared/utils/cn';

function SendNotificationPage() {
  const navigate = useNavigate();
  const [recipientType, setRecipientType] = useState<'all_users' | 'all_holders' | 'all_issuers' | 'all_verifiers' | 'specific_user' | 'specific_organization'>('all_users');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [targetUserId, setTargetUserId] = useState('');
  const [targetOrganizationId, setTargetOrganizationId] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const sendNotificationMutation = useSendNotification();

  const recipientOptions = [
    { value: 'all_users', label: 'Ecosystem Wide', icon: Globe, description: 'Broadcast to every active identity node' },
    { value: 'all_holders', label: 'Identity Holders', icon: User, description: 'Direct reach to all individual wallets' },
    { value: 'all_issuers', label: 'Trust Authorities', icon: Building2, description: 'Coordinate with all registered issuers' },
    { value: 'all_verifiers', label: 'Verification Nodes', icon: Verified, description: 'Alert all verification service points' },
    { value: 'specific_user', label: 'Identity Target', icon: Fingerprint, description: 'Direct transmission to specific UUID' },
    { value: 'specific_organization', label: 'Entity Target', icon: Layers, description: 'Broadcast to specific institutional members' },
  ];

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!title.trim()) newErrors.title = 'Transmission title required';
    if (!message.trim()) newErrors.message = 'Payload content required';
    if (recipientType === 'specific_user' && !targetUserId.trim()) newErrors.targetUserId = 'Target UUID required';
    if (recipientType === 'specific_organization' && !targetOrganizationId.trim()) newErrors.targetOrganizationId = 'Entity UUID required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSend = async () => {
    if (!validateForm()) {
      toast.error('Transmission validation failed');
      return;
    }

    try {
      await sendNotificationMutation.mutateAsync({
        title,
        message,
        recipientType: recipientType as any,
        targetUserId: recipientType === 'specific_user' ? targetUserId : undefined,
        targetOrganizationId: recipientType === 'specific_organization' ? targetOrganizationId : undefined,
      });

      toast.success('Broadcast transmitted successfully');
      setTitle('');
      setMessage('');
      setTargetUserId('');
      setTargetOrganizationId('');
      setRecipientType('all_users');

      setTimeout(() => {
        navigate('/admin/dashboard');
      }, 1500);
    } catch (error) {
      // Error handled by mutation
    }
  };

  if (sendNotificationMutation.isPending) {
    return (
      <div className="flex items-center justify-center py-32 min-h-[70vh] bg-[#F7F5F0]">
        <div className="text-center space-y-6">
          <div className="relative">
            <div className="w-20 h-20 border-t-2 border-[#D4A953] rounded-full animate-spin mx-auto" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Radio className="w-8 h-8 text-[#D4A953] animate-pulse" />
            </div>
          </div>
          <p className="text-[#7A8580] font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
            Transmitting Broadcast Signal...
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
          <Radio size={280} className="text-[#D4A953]" />
        </div>
        <div className="absolute bottom-0 left-10 p-4 opacity-[0.02] pointer-events-none -rotate-12">
          <Megaphone size={180} className="text-[#D4A953]" />
        </div>

        <div className="relative max-w-[1500px] mx-auto px-6 lg:px-10 pt-12 pb-16">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
            <div className="space-y-6 max-w-3xl flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4A953]/10 border border-[#D4A953]/20 shadow-inner">
                  <Megaphone className="w-3.5 h-3.5 text-[#D4A953]" />
                  <span className="text-[9px] font-black text-[#D4A953] uppercase tracking-wider">Global Broadcast Terminal</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A3A2A]/10 border border-[#1A3A2A]/20">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1A3A2A] animate-pulse" />
                  <span className="text-[9px] font-black text-[#1A3A2A] uppercase tracking-wider">System Online</span>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[#D4A953] text-xs font-bold uppercase tracking-widest leading-none">Notifications</p>
                <h1 className="text-3xl lg:text-4xl font-extrabold text-[#1A2820] tracking-tight">
                  Dispatch Hub
                </h1>
                <p className="text-[#7A8580] text-sm lg:text-base font-medium leading-relaxed max-w-xl">
                  Deploy critical system alerts, maintenance protocols, or institutional updates across the decentralized network. 
                  Synchronized delivery across all identity nodes.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-10 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Dispatch Configuration Column */}
          <div className="lg:col-span-8 space-y-12">
            
            {/* Recipient Matrix */}
            <Card className="bg-white/80 border border-gray-100 rounded-[48px] overflow-hidden shadow-3xl backdrop-blur-3xl">
              <CardHeader className="p-10 border-b border-gray-100 bg-gray-50">
                 <CardTitle className="text-2xl font-bold text-gray-900 flex items-center gap-4">
                    <Users className="w-7 h-7 text-indigo-400" />
                    Recipient Matrix
                 </CardTitle>
              </CardHeader>
              <CardContent className="p-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {recipientOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setRecipientType(option.value as any)}
                      className={cn(
                        "group relative p-6 rounded-[32px] border-2 transition-all text-left overflow-hidden",
                        recipientType === option.value
                          ? 'border-indigo-500 bg-indigo-500/5'
                          : 'border-gray-100 bg-gray-50 hover:border-gray-200'
                      )}
                    >
                      <div className="relative z-10 flex items-start gap-4">
                        <div className={cn(
                          "h-12 w-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110",
                          recipientType === option.value ? 'bg-indigo-600 text-gray-900 shadow-lg' : 'bg-gray-50 text-gray-400'
                        )}>
                           <option.icon size={24} />
                        </div>
                        <div>
                          <p className={cn("font-bold text-lg mb-1 transition-colors", recipientType === option.value ? "text-gray-900" : "text-gray-500")}>{option.label}</p>
                          <p className="text-xs text-gray-400 font-medium leading-relaxed">{option.description}</p>
                        </div>
                      </div>
                      {recipientType === option.value && (
                        <div className="absolute top-4 right-4 h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
                      )}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Target ID Integration */}
            {(recipientType === 'specific_user' || recipientType === 'specific_organization') && (
              <Card className="bg-white/80 border border-gray-100 rounded-[48px] overflow-hidden shadow-3xl backdrop-blur-xl animate-in fade-in slide-in-from-top-4 duration-500">
                <CardHeader className="p-10 border-b border-gray-100 bg-gray-50">
                  <CardTitle className="text-2xl font-bold text-gray-900 flex items-center gap-4">
                    <Fingerprint className="w-7 h-7 text-indigo-400" />
                    Target Node Resolution
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-10">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">Unique Identifier (UUID)</Label>
                      <div className="relative group">
                         <Cpu className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-400 transition-colors w-5 h-5" />
                         <Input
                           placeholder={recipientType === 'specific_user' ? "Trace specific User UUID..." : "Trace specific Organization UUID..."}
                           value={recipientType === 'specific_user' ? targetUserId : targetOrganizationId}
                           onChange={(e) => recipientType === 'specific_user' ? setTargetUserId(e.target.value) : setTargetOrganizationId(e.target.value)}
                           className={cn(
                             "h-16 pl-16 rounded-[24px] bg-gray-50 border-gray-100 text-gray-900 font-medium shadow-inner",
                             (recipientType === 'specific_user' ? errors.targetUserId : errors.targetOrganizationId) && "border-rose-500/50 focus:ring-rose-500/20"
                           )}
                         />
                      </div>
                   </div>
                </CardContent>
              </Card>
            )}

            {/* Payload Construction */}
            <Card className="bg-white/80 border border-gray-100 rounded-[48px] overflow-hidden shadow-3xl backdrop-blur-3xl">
              <CardHeader className="p-10 border-b border-gray-100 bg-gray-50">
                 <CardTitle className="text-2xl font-bold text-gray-900 flex items-center gap-4">
                    <Terminal className="w-7 h-7 text-indigo-400" />
                    Transmission Payload
                 </CardTitle>
              </CardHeader>
              <CardContent className="p-10 space-y-8">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">Signal Title</Label>
                  <Input
                    placeholder="Enter dispatch title..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className={cn(
                      "h-16 px-8 rounded-[24px] bg-gray-50 border-gray-100 text-gray-900 font-bold text-lg shadow-inner",
                      errors.title && "border-rose-500/50 focus:ring-rose-500/20"
                    )}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">Signal Message (Full Context)</Label>
                  <Textarea
                    placeholder="Construct the broadcast payload content..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className={cn(
                      "min-h-[250px] px-8 py-6 rounded-[32px] bg-gray-50 border-gray-100 text-gray-900 font-medium text-lg shadow-inner resize-none",
                      errors.message && "border-rose-500/50 focus:ring-rose-500/20"
                    )}
                  />
                  <div className="flex justify-end px-4 mt-2">
                     <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Length: {message.length} Characters</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex gap-6">
              <Button
                onClick={handleSend}
                disabled={sendNotificationMutation.isPending}
                className="h-20 flex-1 rounded-[32px] bg-indigo-600 hover:bg-indigo-500 text-gray-900 font-bold text-xl shadow-2xl shadow-indigo-600/20 transition-all hover:scale-[1.01] active:scale-95 group"
              >
                <Send className="w-6 h-6 mr-4 group-hover:translate-x-2 group-hover:-translate-y-1 transition-transform" />
                {sendNotificationMutation.isPending ? 'Transmitting Signal...' : 'Transmit Broadcast'}
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate('/admin/dashboard')}
                className="h-20 px-10 rounded-[32px] border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-900 font-bold text-xl backdrop-blur-xl transition-all"
              >
                Abort
              </Button>
            </div>
          </div>

          {/* Holographic Preview Sidebar */}
          <div className="lg:col-span-4 space-y-12">
             
             <div className="sticky top-24 space-y-12">
                
                {/* Live Preview Console */}
                <Card className="bg-white border border-gray-100 rounded-[48px] overflow-hidden shadow-3xl backdrop-blur-3xl relative">
                  <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                     <Eye size={160} className="text-indigo-400" />
                  </div>
                  <CardHeader className="p-8 border-b border-gray-100 bg-gray-50">
                    <CardTitle className="text-xl font-bold text-gray-900 flex items-center gap-3">
                      <Zap className="w-5 h-5 text-amber-400" />
                      Dispatch Preview
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-8 space-y-8">
                    <div className="space-y-4">
                      <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Selected Nodes</p>
                        <Badge className="bg-indigo-600/20 text-indigo-400 border-indigo-600/30 px-4 py-1.5 rounded-full font-bold text-[10px] uppercase tracking-widest">
                          {recipientOptions.find(o => o.value === recipientType)?.label}
                        </Badge>
                      </div>

                      <div className="p-8 bg-gray-50 rounded-[32px] border border-gray-100 space-y-4 shadow-inner relative group">
                        <div className="absolute top-4 right-4 h-2 w-2 rounded-full bg-emerald-500 animate-pulse opacity-50" />
                        <div className="flex items-center gap-3">
                           <div className="h-10 w-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20">
                              <Bell size={18} />
                           </div>
                           <p className="font-bold text-gray-900 text-base">
                             {title || 'Transmission Protocol...'}
                           </p>
                        </div>
                        <p className="text-sm text-gray-400 font-medium leading-relaxed italic">
                          {message || 'Awaiting signal construction...'}
                        </p>
                        <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                           <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">National Trust Dispatch</span>
                           <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">LIVE NOW</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 p-5 bg-amber-500/10 border border-amber-500/20 rounded-[24px]">
                        <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0" />
                        <p className="text-[11px] font-bold text-amber-200/70 leading-relaxed uppercase tracking-wider">
                          Critical: Dispatch will be transmitted across active identity nodes immediately upon authorization.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Infrastructure Connectivity */}
                <Card className="bg-white border border-gray-100 rounded-[48px] overflow-hidden shadow-2xl backdrop-blur-xl">
                   <CardContent className="p-10 space-y-8">
                      <div className="flex items-center justify-between">
                         <div className="space-y-1">
                            <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Broadcast Core</p>
                            <h4 className="text-xl font-bold text-gray-900">Signal Health</h4>
                         </div>
                         <Settings className="w-5 h-5 text-slate-700" />
                      </div>
                      <div className="space-y-4">
                         {[
                           { label: 'Transmission Latency', val: '12ms', status: 'optimal' },
                           { label: 'Encryption Protocol', val: 'AES-256-GCM', status: 'secure' },
                           { label: 'Node Sync State', val: 'Synchronized', status: 'active' },
                         ].map((item, i) => (
                           <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 border border-gray-100">
                              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{item.label}</span>
                              <div className="flex items-center gap-2">
                                 <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                                 <span className="text-[10px] font-black text-gray-900">{item.val}</span>
                              </div>
                           </div>
                         ))}
                      </div>
                   </CardContent>
                </Card>

             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SendNotificationPage;
