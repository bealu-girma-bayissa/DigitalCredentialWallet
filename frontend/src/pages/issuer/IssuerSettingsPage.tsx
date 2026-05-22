import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { 
  Building2, 
  Mail, 
  Phone, 
  MapPin, 
  Globe, 
  FileText, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  Fingerprint, 
  Globe2, 
  ArrowRight,
  Briefcase,
  Flag,
  Map,
  BadgeCheck,
  Cpu,
  Zap,
  Activity,
  Terminal,
  Shield,
  Box,
  Layout
} from 'lucide-react';
import baseClient from '@/core/api/baseClient';
import { cn } from '@/shared/utils/cn';
import { Badge } from '@/components/ui/badge';

interface Organization {
  id: string;
  name: string;
  organization_type: string;
  official_email: string;
  official_phone: string;
  country: string;
  city: string;
  address: string;
  website_url?: string;
  registration_number?: string;
  status: string;
  created_at: string;
  use_case_description?: string;
  is_authorized_representative?: boolean;
}

export const IssuerSettingsPage: React.FC = () => {
  const { toast } = useToast();
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchOrganizationDetails();
  }, []);

  const fetchOrganizationDetails = async () => {
    try {
      const response = await baseClient.get('/organizations/');
      if (response.data && response.data.results && response.data.results.length > 0) {
        setOrganization(response.data.results[0]);
      } else if (response.data && response.data.length > 0) {
        setOrganization(response.data[0]);
      }
    } catch (error: any) {
      console.error('Failed to fetch organization details:', error);
      toast({ title: 'Synchronization Error', description: 'Failed to access institutional records', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status?: string) => {
    const statusMap: Record<string, { bg: string; text: string; icon: React.ReactNode; glow: string }> = {
      'org_details': { bg: 'bg-blue-500/10 border-blue-500/20', text: 'text-blue-400', icon: <Clock size={16} />, glow: 'shadow-blue-500/20' },
      'submitted': { bg: 'bg-amber-500/10 border-amber-500/20', text: 'text-amber-400', icon: <Clock size={16} />, glow: 'shadow-amber-500/20' },
      'approved': { bg: 'bg-emerald-500/10 border-emerald-500/20', text: 'text-emerald-400', icon: <CheckCircle2 size={16} />, glow: 'shadow-emerald-500/20' },
      'rejected': { bg: 'bg-rose-500/10 border-rose-500/20', text: 'text-rose-400', icon: <FileText size={16} />, glow: 'shadow-rose-500/20' },
    };
    const safeStatus = status || 'org_details';
    const config = statusMap[safeStatus] || statusMap['org_details'];
    return (
      <div className={cn(
        "flex items-center gap-2 px-5 py-2.5 rounded-full border backdrop-blur-md text-[10px] font-black uppercase tracking-widest shadow-lg transition-all duration-500",
        config.bg, config.text, config.glow
      )}>
        {config.icon}
        {safeStatus.replace('_', ' ')}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32 min-h-[70vh] bg-[#F7F5F0]">
        <div className="text-center space-y-6">
          <div className="relative">
            <div className="w-20 h-20 border-t-2 border-[#D4A953] rounded-full animate-spin mx-auto" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Building2 className="w-8 h-8 text-[#D4A953] animate-pulse" />
            </div>
          </div>
          <p className="text-[#7A8580] font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
            Accessing Institutional Records...
          </p>
        </div>
      </div>
    );
  }

  if (!organization) {
    return (
      <div className="min-h-screen bg-[#F7F5F0] flex flex-col items-center justify-center p-10 font-poppins">
        <div className="relative group text-center space-y-8 max-w-lg">
          <div className="absolute -inset-4 bg-[#D4A953]/10 rounded-full blur-3xl opacity-50" />
          <div className="relative bg-white border border-[#E2DDD4] p-12 rounded-[64px] shadow-3xl backdrop-blur-3xl space-y-8">
            <div className="p-8 bg-[#D4A953]/10 rounded-3xl w-fit mx-auto border border-[#D4A953]/20 shadow-inner">
              <Building2 size={64} className="text-[#D4A953]" />
            </div>
            <div className="space-y-3">
              <h2 className="text-3xl font-bold text-[#1A2820] tracking-tight">No Authority Node Found</h2>
              <p className="text-[#7A8580] font-medium leading-relaxed">
                Your account is not currently associated with an authorized organization. 
                Please initialize your institutional profile to continue.
              </p>
            </div>
            <Button className="w-full h-16 bg-[#D4A953] hover:bg-[#C49A45] text-[#1A2820] font-bold rounded-2xl shadow-2xl shadow-[#D4A953]/30 transition-all active:scale-95">
              Initialize Organization
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F5F0]  pb-32 space-y-12 font-poppins">
      
      {/* Institutional Header HUD */}
      <div className="relative group">
        <div className="absolute -inset-4 bg-gradient-to-r from-[#D4A953]/10 via-[#D4A953]/5 to-[#D4A953]/10 rounded-[60px] blur-3xl opacity-50 pointer-events-none" />
        
        <div className="relative overflow-hidden rounded-b-[64px] bg-white border-b border-[#E2DDD4] pt-20 pb-28 px-10 lg:px-16 shadow-2xl backdrop-blur-3xl">
          <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none rotate-12">
             <Building2 size={400} className="text-[#D4A953]" />
          </div>
          
          <div className="max-w-[1500px] mx-auto relative z-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-16">
              <div className="space-y-8 max-w-3xl">
                <div className="flex items-center gap-4">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#D4A953]/10 border border-[#D4A953]/20 shadow-inner">
                    <ShieldCheck className="w-4 h-4 text-[#D4A953]" />
                    <span className="text-[10px] font-black text-[#D4A953] uppercase tracking-widest">Authorized Issuer v2.0</span>
                  </div>
                  {getStatusBadge(organization.status)}
                </div>

                <div className="space-y-4">
                  <h1 className="text-5xl lg:text-7xl font-bold text-[#1A2820] tracking-tight leading-[1.1]">
                    Institutional <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#D4A953] via-[#E8C878] to-[#C49A45]">Profile.</span>
                  </h1>
                  <p className="text-[#7A8580] text-xl font-medium leading-relaxed max-w-2xl">
                    Manage your organization's legal identity and compliance parameters. 
                    These records define your authority within the trust ecosystem.
                  </p>
                </div>
              </div>

              {/* Quick Telemetry Cards */}
              <div className="flex-shrink-0 grid grid-cols-2 gap-4">
                  {[
                    { label: 'Infrastructure ID', val: organization.id?.slice(0, 8) || 'N/A', icon: Fingerprint, color: 'indigo' },
                    { label: 'Entity Type', val: organization.organization_type || 'N/A', icon: Briefcase, color: 'emerald' },
                    { label: 'Authorized Since', val: organization.created_at ? new Date(organization.created_at).toLocaleDateString() : 'N/A', icon: Clock, color: 'cyan' },
                    { label: 'Compliance Status', val: 'Verified', icon: BadgeCheck, color: 'purple' },
                  ].map((stat, i) => (
                   <div key={i} className="bg-[#C49A45]/5 p-6 rounded-[32px] border border-[#E2DDD4] backdrop-blur-xl shadow-inner min-w-[160px] space-y-1">
                     <stat.icon className={cn("w-5 h-5 mb-1", 
                       stat.color === 'indigo' ? 'text-[#D4A953]' : 
                       stat.color === 'emerald' ? 'text-emerald-400' : 
                       stat.color === 'cyan' ? 'text-cyan-400' : 'text-purple-400'
                     )} />
                     <p className="text-xl font-black text-[#1A2820] truncate">{stat.val}</p>
                     <p className="text-[9px] font-black text-[#7A8580] uppercase tracking-widest">{stat.label}</p>
                   </div>
                 ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-10 lg:px-16">
         <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            {/* Core Records Column */}
            <div className="lg:col-span-8 space-y-12">
               
               {/* Organization Architecture Card */}
               <Card className="bg-white border border-[#E2DDD4] rounded-[64px] overflow-hidden shadow-3xl backdrop-blur-3xl relative group">
                  <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                     <Activity size={200} />
                  </div>
                  
                  <CardHeader className="p-12 border-b border-[#E2DDD4] bg-[#FAFAF7]">
                     <div className="flex items-center gap-6">
                        <div className="p-5 bg-[#D4A953]/10 border border-[#D4A953]/20 rounded-3xl text-[#D4A953] shadow-inner">
                           <Building2 size={32} />
                        </div>
                        <div>
                           <CardTitle className="text-3xl font-bold text-[#1A2820] tracking-tight">{organization.name}</CardTitle>
                           <p className="text-[#7A8580] font-medium mt-1 uppercase tracking-[0.2em] text-[10px] font-black">Official Registered Entity</p>
                        </div>
                     </div>
                  </CardHeader>
                  
                  <CardContent className="p-12 space-y-12">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {[
                          { label: 'Legal Entity Type', val: organization.organization_type || 'N/A', icon: Briefcase, color: 'indigo' },
                          { label: 'Registration Number', val: organization.registration_number || 'NOT_ON_RECORD', icon: FileText, color: 'cyan' },
                          { label: 'Ecosystem Status', val: organization.status?.replace('_', ' ') || 'N/A', icon: Activity, color: 'emerald' },
                          { label: 'Genesis Date', val: organization.created_at ? new Date(organization.created_at).toLocaleDateString() : 'N/A', icon: Clock, color: 'purple' },
                        ].map((item, i) => (
                          <div key={i} className="p-8 rounded-[40px] bg-[#FAFAF7] border border-[#E2DDD4] shadow-inner space-y-3 group/item hover:border-[#D4A953]/30 transition-all">
                             <div className={cn("p-3 rounded-2xl w-fit", 
                               item.color === 'indigo' ? 'bg-[#D4A953]/10 text-[#D4A953]' :
                               item.color === 'cyan' ? 'bg-cyan-500/10 text-cyan-400' :
                               item.color === 'emerald' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-purple-500/10 text-purple-400'
                             )}>
                                <item.icon size={20} />
                             </div>
                             <div>
                                <p className="text-[10px] font-black text-[#7A8580] uppercase tracking-widest">{item.label}</p>
                                <p className="text-xl font-bold text-[#1A2820] mt-1 capitalize">{item.val}</p>
                             </div>
                          </div>
                        ))}
                     </div>

                     {organization.use_case_description && (
                       <div className="p-10 rounded-[48px] bg-[#C49A45]/5 border border-[#D4A953]/10 space-y-4">
                          <div className="flex items-center gap-3">
                             <Layout className="w-5 h-5 text-[#D4A953]" />
                             <h4 className="text-[10px] font-black text-[#D4A953] uppercase tracking-widest">Authority Scope & Use Case</h4>
                          </div>
                          <p className="text-[#7A8580] font-medium leading-relaxed italic text-lg">
                             "{organization.use_case_description}"
                          </p>
                       </div>
                     )}
                  </CardContent>
               </Card>

               {/* Authorized Representative HUD */}
               <Card className={cn(
                 "bg-white/80 border rounded-[64px] overflow-hidden backdrop-blur-3xl shadow-2xl transition-all",
                 organization.is_authorized_representative ? "border-emerald-500/20" : "border-amber-500/20"
               )}>
                  <CardContent className="p-12 flex flex-col md:flex-row items-center gap-10">
                     <div className={cn(
                       "h-24 w-24 rounded-[32px] flex items-center justify-center shadow-inner shrink-0",
                       organization.is_authorized_representative ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400"
                     )}>
                        {organization.is_authorized_representative ? <BadgeCheck size={48} /> : <Clock size={48} />}
                     </div>
                     <div className="flex-1 space-y-2 text-center md:text-left">
                        <h3 className="text-2xl font-bold text-[#1A2820] tracking-tight">
                           {organization.is_authorized_representative ? "Authorized Representative Signal Active" : "Authorization Signal Pending"}
                        </h3>
                        <p className="text-[#7A8580] font-medium max-w-xl">
                           {organization.is_authorized_representative 
                             ? "You have been cryptographically verified as an official representative of this institution. Full administrative protocols are enabled."
                             : "The system is awaiting manual verification of your representative status. Some administrative functions may be currently restricted."}
                        </p>
                     </div>
                     <Button variant="outline" className="h-16 px-10 rounded-2xl border-[#E2DDD4] bg-[#FAFAF7] hover:bg-[#F5F0E8] text-[#1A2820] font-bold backdrop-blur-xl shrink-0">
                        View Verification Data
                     </Button>
                  </CardContent>
               </Card>
            </div>

            {/* Side Intelligence Column */}
            <div className="lg:col-span-4 space-y-10">
               
               {/* Contact Intelligence */}
               <Card className="bg-white border border-[#E2DDD4] rounded-[48px] overflow-hidden shadow-2xl backdrop-blur-3xl">
                  <CardHeader className="p-10 border-b border-[#E2DDD4] bg-[#FAFAF7]">
                     <CardTitle className="text-xl font-bold text-[#1A2820] flex items-center gap-4">
                        <Mail className="w-6 h-6 text-[#D4A953]" />
                        Communication Nodes
                     </CardTitle>
                  </CardHeader>
                  <CardContent className="p-10 space-y-6">
                     {[
                       { label: 'Official Email', val: organization.official_email, icon: Mail, type: 'mailto' },
                       { label: 'Official Phone', val: organization.official_phone, icon: Phone, type: 'tel' },
                       { label: 'Authority Website', val: organization.website_url, icon: Globe2, type: 'link' },
                     ].map((node, i) => (
                       node.val && (
                         <a 
                           key={i} 
                           href={node.type === 'mailto' ? `mailto:${node.val}` : node.type === 'tel' ? `tel:${node.val}` : node.val}
                           target={node.type === 'link' ? '_blank' : undefined}
                           className="flex items-center justify-between p-6 rounded-3xl bg-[#FAFAF7] border border-[#E2DDD4] hover:border-[#D4A953]/30 group transition-all"
                         >
                           <div className="space-y-1">
                              <p className="text-[9px] font-black text-[#7A8580] uppercase tracking-widest">{node.label}</p>
                              <p className="text-sm font-bold  group-hover:text-[#D4A953] transition-colors truncate max-w-[200px]">{node.val}</p>
                           </div>
                           <ArrowRight className="w-4 h-4 text-[#4A5351] group-hover:text-[#D4A953] transition-all group-hover:translate-x-1" />
                         </a>
                       )
                     ))}
                  </CardContent>
               </Card>

               {/* Physical Jurisdiction */}
               <Card className="bg-white border border-[#E2DDD4] rounded-[48px] overflow-hidden shadow-2xl backdrop-blur-3xl">
                  <CardHeader className="p-10 border-b border-[#E2DDD4] bg-[#FAFAF7]">
                     <CardTitle className="text-xl font-bold text-[#1A2820] flex items-center gap-4">
                        <MapPin className="w-6 h-6 text-[#D4A953]" />
                        Jurisdiction HUD
                     </CardTitle>
                  </CardHeader>
                  <CardContent className="p-10 space-y-6">
                     <div className="grid grid-cols-2 gap-4">
                        <div className="p-6 rounded-3xl bg-[#FAFAF7] border border-[#E2DDD4] space-y-1">
                           <Flag className="w-4 h-4 text-[#7A8580] mb-2" />
                           <p className="text-[9px] font-black text-[#7A8580] uppercase tracking-widest">Country</p>
                           <p className="font-bold text-[#1A2820]">{organization.country}</p>
                        </div>
                        <div className="p-6 rounded-3xl bg-[#FAFAF7] border border-[#E2DDD4] space-y-1">
                           <Map className="w-4 h-4 text-[#7A8580] mb-2" />
                           <p className="text-[9px] font-black text-[#7A8580] uppercase tracking-widest">City</p>
                           <p className="font-bold text-[#1A2820]">{organization.city}</p>
                        </div>
                     </div>
                     <div className="p-6 rounded-3xl bg-[#FAFAF7] border border-[#E2DDD4] space-y-1">
                        <Terminal className="w-4 h-4 text-[#7A8580] mb-2" />
                        <p className="text-[9px] font-black text-[#7A8580] uppercase tracking-widest">Registered Physical Address</p>
                        <p className="font-bold text-[#1A2820] text-sm leading-relaxed">{organization.address}</p>
                     </div>
                  </CardContent>
               </Card>

               {/* Root Authority Badge */}
               <div className="relative overflow-hidden rounded-[48px] bg-gradient-to-br from-[#D4A953] to-[#1A3A2A] p-10 text-[#1A2820] shadow-2xl">
                  <div className="absolute top-0 right-0 p-10 opacity-10 rotate-12 pointer-events-none">
                    <Shield size={160} />
                  </div>
                  <div className="relative z-10 space-y-6">
                    <div className="h-14 w-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                       <ShieldCheck className="text-[#1A2820]" size={28} />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold tracking-tight">Root Authority</h3>
                      <p className="text-[#D4A953]/80 text-sm font-medium leading-relaxed">
                        This institutional profile is anchored in the national trust registry. 
                        All data assets issued by this entity maintain global interoperability 
                        under W3C Verifiable Credentials standards.
                      </p>
                    </div>
                  </div>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};
