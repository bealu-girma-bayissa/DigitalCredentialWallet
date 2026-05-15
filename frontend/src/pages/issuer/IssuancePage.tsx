import { useState, useEffect } from 'react';
import { useAuth } from '@/app/providers/AuthProvider';
import { useTemplateIssuance } from '@/modules/issuer/features/issuance';
import { useTemplates } from '@/modules/issuer/features/templates/templates.hook';
import { SingleCredentialIssueForm } from '@/modules/issuer/features/issuance/components/SingleCredentialIssueForm';
import { BulkCredentialIssueForm } from '@/modules/issuer/features/issuance/components/BulkCredentialIssueForm';
import { IssuedCredentialsList } from '@/modules/issuer/features/issuance/components/IssuedCredentialsList';
import { IssuanceStatsDashboard } from '@/modules/issuer/features/issuance/components/IssuanceStatsDashboard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader } from '@/shared/components/Loader';
import { 
  Send, 
  Upload, 
  List, 
  BarChart3, 
  FileText, 
  TrendingUp, 
  Users, 
  AlertCircle,
  ShieldCheck,
  Zap,
  ArrowRight,
  Database,
  Search,
  Layout,
  Clock,
  ChevronRight,
  Sparkles,
  PieChart,
  Table,
  Cpu,
  Globe,
  Archive,
  Terminal,
  Grid,
  Box,
  Fingerprint,
  Lock,
  ArrowUpRight,
  Settings,
  Layers,
  Activity,
  ShieldAlert,
  ArrowRightCircle,
  LucideIcon
} from 'lucide-react';
import { toast } from 'sonner';
import type { CredentialTemplate as IssuanceTemplate, IssuanceFormData, BulkIssuanceFormData } from '@/modules/issuer/features/issuance';
import { cn } from '@/shared/utils/cn';

type IssuanceMode = 'single' | 'bulk' | 'list' | 'stats';

export function IssuerIssuancePage() {
  const { user } = useAuth();
  const [state, actions] = useTemplateIssuance();
  const { data: templatesData, isLoading: isLoadingTemplates } = useTemplates();
  const [mode, setMode] = useState<IssuanceMode>('single');
  const [selectedTemplate, setSelectedTemplate] = useState<IssuanceTemplate | null>(null);

  // Convert templates from API format to issuance format
  const templates: IssuanceTemplate[] = (templatesData?.results || []).map((t: any) => ({
    id: t.id,
    name: t.name || 'Untitled Template',
    description: t.description || '',
    template_type: t.template_type || 'custom',
    orientation: t.orientation || 'portrait',
    font_style: t.font_style || 'default',
    border_style: t.border_style || 'none',
    accent_color: t.accent_color || '#000000',
    title: t.title || '',
    body_text: t.body_text || '',
    background_image_url: t.background_image_url,
    background_preset: t.background_preset,
    logo_position: t.logo_position,
    seal_position: t.seal_position,
    qr_code_position: t.qr_code_position,
    signature_position: t.signature_position,
    is_active: t.is_active || true,
    fields: t.fields || [],
    created_at: t.created_at || new Date().toISOString(),
    updated_at: t.updated_at || new Date().toISOString(),
  }));

  // Load stats on mount
  useEffect(() => {
    actions.fetchOrganizationStats();
    actions.fetchPerformanceMetrics();
  }, [actions]);

  const handleSingleIssue = async (data: IssuanceFormData) => {
    if (!selectedTemplate) {
      toast.error('Please select an architectural blueprint');
      return;
    }
    try {
      await actions.issueSingleCredential(selectedTemplate.id, {
        holder_email: data.holderEmail,
        field_values: data.fieldValues,
        expiry_days: data.expiryDays,
      });
      toast.success(`Asset successfully minted for ${data.holderEmail}`);
    } catch (error) {
      toast.error('Minting sequence failed');
    }
  };

  const handleBulkValidate = async (csvFile: File) => {
    if (!selectedTemplate) {
      toast.error('Please select an architectural blueprint');
      throw new Error('No blueprint selected');
    }
    return await actions.validateBulkCsv(selectedTemplate.id, csvFile);
  };

  const handleBulkIssue = async (data: BulkIssuanceFormData) => {
    if (!selectedTemplate) {
      toast.error('Please select an architectural blueprint');
      return;
    }
    try {
      const result = await actions.issueBulkCredentials(selectedTemplate.id, {
        csv_file: data.csvFile,
        expiry_days: data.expiryDays,
      });
      toast.success(`Batch Process Complete: ${result.success} assets minted`);
    } catch (error) {
      toast.error('Bulk minting sequence failure');
    }
  };

  if (isLoadingTemplates) return (
    <div className="flex items-center justify-center py-32 min-h-[70vh] bg-gray-50">
      <div className="text-center space-y-6">
        <div className="relative">
          <div className="w-20 h-20 border-t-2 border-indigo-500 rounded-full animate-spin mx-auto" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Zap className="w-8 h-8 text-indigo-400 animate-pulse" />
          </div>
        </div>
        <p className="text-gray-500 font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
          Initializing Minting Node...
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 text-slate-200 pb-32 space-y-12 font-poppins">
      
      {/* Minting Terminal Header HUD */}
      <div className="relative group">
        <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-indigo-500/10 rounded-[60px] blur-3xl opacity-50 transition-opacity duration-1000" />
        
        <div className="relative overflow-hidden rounded-b-[64px] bg-white border-b border-gray-200 pt-20 pb-28 px-10 lg:px-16 shadow-2xl backdrop-blur-3xl">
          <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none rotate-12">
             <Zap size={400} className="text-indigo-400" />
          </div>
          
          <div className="max-w-[1500px] mx-auto relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-16">
            <div className="space-y-10 max-w-3xl flex-1">
              <div className="flex flex-wrap items-center gap-4">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 shadow-inner">
                  <Terminal className="w-4 h-4 text-indigo-400" />
                  <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Minting Terminal Active</span>
                </div>
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span className="text-[10px] font-black text-emerald-300 uppercase tracking-widest">Signed & Verified</span>
                </div>
              </div>

              <div className="space-y-6">
                <h1 className="text-5xl lg:text-8xl font-bold text-gray-900 tracking-tight leading-[1.1]">
                  Minting <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-indigo-200 to-purple-400">Terminal.</span>
                </h1>
                <p className="text-gray-500 text-xl lg:text-2xl font-medium leading-relaxed max-w-3xl">
                  Transform organizational data into secure, cryptographically signed digital assets. 
                  High-velocity orchestration for individual and batch issuance.
                </p>
              </div>

              <div className="flex items-center gap-8 pt-4">
                 <div className="flex flex-col">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Authorized Issuer</span>
                    <span className="text-xl font-bold text-gray-900 tracking-tight">University Authority Node</span>
                 </div>
                 <div className="h-10 w-px bg-white/10" />
                 <div className="flex flex-col">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Sync Priority</span>
                    <span className="text-xl font-bold text-indigo-400 tracking-tight">Ultra High</span>
                 </div>
              </div>
            </div>

            {/* Real-time Telemetry Ribbon */}
            <div className="flex-shrink-0 grid grid-cols-2 gap-6">
              {[
                { label: 'Total Minted', val: state.stats?.total_issued || 0, icon: Box, color: 'indigo' },
                { label: 'Active Vaults', val: state.stats?.active || 0, icon: Database, color: 'emerald' },
                { label: 'System Velocity', val: state.performanceMetrics?.avg_per_day || 0, icon: TrendingUp, color: 'cyan' },
                { label: 'Revoked Nodes', val: state.stats?.revoked || 0, icon: AlertCircle, color: 'rose' },
              ].map((stat, i) => (
                <div key={i} className="bg-gray-50/40 p-10 rounded-[48px] border border-gray-100 backdrop-blur-3xl shadow-inner min-w-[200px] space-y-4 group/stat relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover/stat:opacity-100 transition-opacity" />
                  <stat.icon className={cn("w-8 h-8 mb-1 transition-transform group-hover/stat:scale-110", 
                    stat.color === 'indigo' ? 'text-indigo-400' : 
                    stat.color === 'emerald' ? 'text-emerald-400' : 
                    stat.color === 'cyan' ? 'text-cyan-400' : 'text-rose-400'
                  )} />
                  <div>
                     <p className="text-4xl font-black text-gray-900 tracking-tighter">{stat.val}</p>
                     <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mt-1">{stat.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-10 lg:px-16">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-16">
          
          {/* Blueprint Repository HUD */}
          <div className="xl:col-span-4 space-y-10">
            <div className="flex items-center justify-between px-2">
               <div className="space-y-1">
                  <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Architecture Repository</h2>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Select blueprint for minting</p>
               </div>
               <Badge className="bg-indigo-600/10 text-indigo-400 border-indigo-500/20 font-black text-[10px] px-3 py-1 rounded-full">{templates.length} SCHEMAS</Badge>
            </div>
            
            <div className="space-y-5 max-h-[1000px] overflow-y-auto pr-4 custom-scrollbar">
              {templates.map((template) => (
                <button
                  key={template.id}
                  onClick={() => setSelectedTemplate(template)}
                  className={cn(
                    "w-full p-10 rounded-[56px] border transition-all duration-500 group relative overflow-hidden text-left",
                    selectedTemplate?.id === template.id
                      ? "bg-indigo-600 border-indigo-500 shadow-3xl shadow-indigo-600/30 scale-[1.02]"
                      : "bg-white border-gray-100 hover:bg-slate-800/80 backdrop-blur-3xl"
                  )}
                >
                  <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none group-hover:rotate-12 transition-transform">
                     <FileText size={100} className={selectedTemplate?.id === template.id ? "text-gray-900" : "text-gray-500"} />
                  </div>
                  <div className="relative z-10 space-y-8">
                    <div className="flex items-center gap-6">
                       <div className={cn(
                          "h-16 w-16 rounded-[24px] flex items-center justify-center transition-all shadow-2xl relative overflow-hidden",
                          selectedTemplate?.id === template.id ? "bg-white text-indigo-600" : "bg-gray-50 text-gray-500 border border-gray-100 shadow-inner"
                       )}>
                          <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-30" />
                          <FileText className="w-8 h-8 relative z-10" />
                       </div>
                       <div className="flex-1">
                          <h3 className={cn("font-bold text-xl leading-tight group-hover:text-indigo-200 transition-colors", selectedTemplate?.id === template.id ? "text-gray-900" : "text-slate-200")}>{template.name || 'Untitled Blueprint'}</h3>
                          <div className="flex items-center gap-2 mt-1">
                             <div className={cn("h-1.5 w-1.5 rounded-full animate-pulse", selectedTemplate?.id === template.id ? "bg-indigo-300" : "bg-emerald-500")} />
                             <p className={cn("text-[9px] font-black uppercase tracking-widest", selectedTemplate?.id === template.id ? "text-indigo-200" : "text-gray-400")}>
                                NODE: {template.id?.slice(0, 8).toUpperCase() || 'N/A'}
                             </p>
                          </div>
                       </div>
                    </div>

                    <p className={cn("text-sm font-medium leading-relaxed line-clamp-2", selectedTemplate?.id === template.id ? "text-indigo-100" : "text-gray-500")}>
                      {template.description || 'Standardized institutional credential architecture for organizational data assets.'}
                    </p>

                    <div className="flex items-center gap-3 pt-2">
                       <Badge variant="outline" className={cn("text-[9px] font-black uppercase px-3 py-1 border-gray-200 rounded-full", selectedTemplate?.id === template.id ? "bg-indigo-500 text-gray-900 border-indigo-400" : "text-gray-400 bg-gray-50")}>
                          {template.template_type}
                       </Badge>
                       <Badge variant="outline" className={cn("text-[9px] font-black uppercase px-3 py-1 border-gray-200 rounded-full", selectedTemplate?.id === template.id ? "bg-indigo-500 text-gray-900 border-indigo-400" : "text-gray-400 bg-gray-50")}>
                          {template.orientation}
                       </Badge>
                       {selectedTemplate?.id === template.id && (
                          <div className="ml-auto text-gray-900">
                             <ArrowRight size={20} />
                          </div>
                       )}
                    </div>
                  </div>
                </button>
              ))}
              {templates.length === 0 && (
                <div className="py-24 bg-white border border-gray-100 rounded-[56px] border-2 border-dashed border-gray-200 text-center px-12 space-y-6">
                  <div className="h-24 w-24 rounded-[32px] bg-gray-50 border border-gray-100 flex items-center justify-center text-slate-700 mx-auto shadow-inner">
                     <Layout className="w-10 h-10" />
                  </div>
                  <div className="space-y-2">
                     <p className="text-xl font-bold text-gray-900">Repository Offline</p>
                     <p className="text-gray-400 text-sm font-medium leading-relaxed">No blueprints found in current authority node. Initialize Architect Workspace.</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Minting Command Workspace */}
          <div className="xl:col-span-8 space-y-12">
            
            {/* Holographic Mode Selector */}
            <div className="p-3 bg-white border border-gray-100 rounded-[40px] flex items-center gap-3 backdrop-blur-3xl shadow-3xl relative overflow-hidden group/tabs">
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-transparent opacity-0 group-hover/tabs:opacity-100 transition-opacity" />
              {[
                { id: 'single', label: 'Precision Entry', icon: Send, color: 'indigo' },
                { id: 'bulk', label: 'Batch Stream', icon: Table, color: 'cyan' },
                { id: 'list', label: 'Minting Registry', icon: List, color: 'purple' },
                { id: 'stats', label: 'System Telemetry', icon: PieChart, color: 'emerald' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setMode(tab.id as IssuanceMode)}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-4 py-6 rounded-[32px] text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-700 relative z-10",
                    mode === tab.id 
                      ? "bg-indigo-600 text-gray-900 shadow-2xl shadow-indigo-600/30 scale-[1.02]" 
                      : "text-gray-400 hover:text-gray-900 hover:bg-gray-50"
                  )}
                >
                  <tab.icon className={cn("w-5 h-5", mode === tab.id ? "text-gray-900" : "text-slate-600")} />
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Immersive HUD Workspace */}
            <Card className="bg-white border border-gray-100 rounded-[64px] overflow-hidden shadow-3xl backdrop-blur-3xl min-h-[850px] relative group/workspace">
              <div className="absolute top-0 right-0 p-24 opacity-5 pointer-events-none transition-transform group-hover/workspace:scale-110 duration-1000">
                 <Terminal size={400} />
              </div>

              <CardContent className="p-16 relative z-10 h-full">
                {mode === 'single' && selectedTemplate && (
                  <div className="animate-in fade-in slide-in-from-bottom-12 duration-1000">
                    <div className="flex items-center gap-8 mb-16">
                      <div className="h-20 w-20 bg-indigo-500/10 border border-indigo-500/20 rounded-[28px] flex items-center justify-center text-indigo-400 shadow-2xl">
                        <Send className="w-10 h-10" />
                      </div>
                      <div className="space-y-1">
                        <h2 className="text-4xl font-bold text-gray-900 tracking-tight leading-tight">Precision Entry HUD</h2>
                        <p className="text-gray-400 font-medium text-lg">Initialize individual asset minting with manual data validation.</p>
                      </div>
                    </div>
                    <div className="bg-gray-50 border border-gray-100 p-12 rounded-[56px] shadow-inner relative overflow-hidden">
                       <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500/50 to-transparent" />
                       <SingleCredentialIssueForm
                         template={selectedTemplate}
                         onSubmit={handleSingleIssue}
                         isLoading={state.isLoading}
                         error={state.error}
                       />
                    </div>
                  </div>
                )}

                {mode === 'bulk' && selectedTemplate && (
                  <div className="animate-in fade-in slide-in-from-bottom-12 duration-1000">
                    <div className="flex items-center gap-8 mb-16">
                      <div className="h-20 w-20 bg-cyan-500/10 border border-cyan-500/20 rounded-[28px] flex items-center justify-center text-cyan-400 shadow-2xl">
                        <Table className="w-10 h-10" />
                      </div>
                      <div className="space-y-1">
                        <h2 className="text-4xl font-bold text-gray-900 tracking-tight leading-tight">Batch Stream Engine</h2>
                        <p className="text-gray-400 font-medium text-lg">Process institutional volumes via high-velocity CSV orchestration.</p>
                      </div>
                    </div>
                    <div className="bg-gray-50 border border-gray-100 p-12 rounded-[56px] shadow-inner relative overflow-hidden">
                       <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500/50 to-transparent" />
                       <BulkCredentialIssueForm
                         template={selectedTemplate}
                         onValidate={handleBulkValidate}
                         onSubmit={handleBulkIssue}
                         isLoading={state.isLoading}
                         error={state.error}
                       />
                    </div>
                  </div>
                )}

                {mode === 'list' && (
                  <div className="animate-in fade-in duration-1000">
                    <div className="flex items-center gap-8 mb-16">
                      <div className="h-20 w-20 bg-purple-500/10 border border-purple-500/20 rounded-[28px] flex items-center justify-center text-purple-400 shadow-2xl">
                        <List className="w-10 h-10" />
                      </div>
                      <div className="space-y-1">
                        <h2 className="text-4xl font-bold text-gray-900 tracking-tight leading-tight">Minting Registry</h2>
                        <p className="text-gray-400 font-medium text-lg">Forensic session log for all assets issued in current terminal cycle.</p>
                      </div>
                    </div>
                    <div className="bg-gray-50 border border-gray-100 rounded-[56px] shadow-inner overflow-hidden">
                       <IssuedCredentialsList
                         credentials={state.issuedCredentials}
                         isLoading={state.isLoading}
                         onRevoke={async (credentialId, reason) => {
                           await actions.revokeCredential(credentialId, reason);
                         }}
                         onExpire={async (credentialId, reason) => {
                           await actions.expireCredential(credentialId, reason);
                         }}
                         onSetExpiry={async (credentialId, expiryDays) => {
                           await actions.setCredentialExpiry(credentialId, expiryDays);
                         }}
                       />
                    </div>
                  </div>
                )}

                {mode === 'stats' && (
                  <div className="animate-in fade-in duration-1000">
                    <div className="flex items-center gap-8 mb-16">
                      <div className="h-20 w-20 bg-emerald-500/10 border border-emerald-500/20 rounded-[28px] flex items-center justify-center text-emerald-400 shadow-2xl">
                        <PieChart className="w-10 h-10" />
                      </div>
                      <div className="space-y-1">
                        <h2 className="text-4xl font-bold text-gray-900 tracking-tight leading-tight">System Telemetry</h2>
                        <p className="text-gray-400 font-medium text-lg">Real-time authority node performance and issuance velocity index.</p>
                      </div>
                    </div>
                    <div className="bg-gray-50 border border-gray-100 p-12 rounded-[56px] shadow-inner relative overflow-hidden">
                       <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500/50 to-transparent" />
                       <IssuanceStatsDashboard
                         stats={state.stats}
                         performanceMetrics={state.performanceMetrics}
                         isLoading={state.isLoading}
                       />
                    </div>
                  </div>
                )}

                {!selectedTemplate && (mode === 'single' || mode === 'bulk') && (
                  <div className="flex flex-col items-center justify-center h-full py-48 text-center space-y-10 animate-in zoom-in-95 duration-1000">
                    <div className="relative">
                      <div className="w-48 h-48 bg-indigo-500/5 rounded-[64px] flex items-center justify-center border-2 border-dashed border-indigo-500/10 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent animate-pulse" />
                        <Sparkles className="w-16 h-16 text-indigo-400 relative z-10" />
                      </div>
                      <div className="absolute -bottom-6 -right-6 w-20 h-20 bg-indigo-600 shadow-3xl rounded-[28px] flex items-center justify-center text-gray-900 border-4 border-slate-900 group-hover:rotate-12 transition-transform">
                        <ArrowUpRight className="w-10 h-10" />
                      </div>
                    </div>
                    <div className="space-y-6 max-w-lg">
                      <h3 className="text-4xl font-bold text-gray-900 tracking-tight">Node Synchronizing...</h3>
                      <p className="text-gray-400 font-medium leading-relaxed text-xl">
                        The minting engine is operational but awaiting a blueprint target. 
                        Select an institutional architecture from the repository to initialize the forge sequence.
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
