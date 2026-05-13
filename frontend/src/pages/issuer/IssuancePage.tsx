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
  Settings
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
      toast.error('Please select a template');
      return;
    }
    try {
      await actions.issueSingleCredential(selectedTemplate.id, {
        holder_email: data.holderEmail,
        field_values: data.fieldValues,
        expiry_days: data.expiryDays,
      });
      toast.success(`Asset Minted for ${data.holderEmail}`);
    } catch (error) {
      toast.error('Issuance Event Failed');
    }
  };

  const handleBulkValidate = async (csvFile: File) => {
    if (!selectedTemplate) {
      toast.error('Please select a template');
      throw new Error('No template selected');
    }
    return await actions.validateBulkCsv(selectedTemplate.id, csvFile);
  };

  const handleBulkIssue = async (data: BulkIssuanceFormData) => {
    if (!selectedTemplate) {
      toast.error('Please select a template');
      return;
    }
    try {
      const result = await actions.issueBulkCredentials(selectedTemplate.id, {
        csv_file: data.csvFile,
        expiry_days: data.expiryDays,
      });
      toast.success(`Batch Process Complete: ${result.success} Minted`);
    } catch (error) {
      toast.error('Bulk Processing Failed');
    }
  };

  if (isLoadingTemplates) return (
    <div className="flex items-center justify-center py-32 min-h-[70vh] bg-slate-950">
      <div className="text-center space-y-6">
        <div className="relative">
          <div className="w-20 h-20 border-t-2 border-indigo-500 rounded-full animate-spin mx-auto" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Zap className="w-8 h-8 text-indigo-400 animate-pulse" />
          </div>
        </div>
        <p className="text-slate-400 font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
          Initializing Minting Node...
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-32 space-y-12 font-poppins">
      
      {/* Minting Terminal HUD Header */}
      <div className="relative group">
        <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-indigo-500/10 rounded-[60px] blur-3xl opacity-50 pointer-events-none" />
        
        <div className="relative overflow-hidden rounded-b-[64px] bg-slate-900 border-b border-white/10 pt-20 pb-28 px-10 lg:px-16 shadow-2xl backdrop-blur-3xl">
          <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none rotate-12">
             <Zap size={400} className="text-indigo-400" />
          </div>
          
          <div className="max-w-[1500px] mx-auto relative z-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-16">
              <div className="space-y-8 max-w-3xl">
                <div className="flex items-center gap-4">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 shadow-inner">
                    <Cpu className="w-4 h-4 text-indigo-400" />
                    <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Minting Terminal v9.0</span>
                  </div>
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span className="text-[10px] font-black text-emerald-300 uppercase tracking-widest">Signed & Verified</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <h1 className="text-5xl lg:text-7xl font-bold text-white tracking-tight leading-[1.1]">
                    Minting <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-indigo-300 to-purple-400">Terminal.</span>
                  </h1>
                  <p className="text-slate-400 text-xl font-medium leading-relaxed max-w-2xl">
                    Transform organizational data into secure, cryptographically signed digital assets. 
                    Support for precision manual entry and high-velocity batch processing.
                  </p>
                </div>
              </div>

              {/* Real-time Telemetry */}
              <div className="flex-shrink-0 grid grid-cols-2 gap-4">
                {[
                  { label: 'Total Minted', val: state.stats?.total_issued || 0, icon: Box, color: 'indigo' },
                  { label: 'Active Vaults', val: state.stats?.active || 0, icon: Database, color: 'emerald' },
                  { label: 'System Velocity', val: state.performanceMetrics?.avg_per_day || 0, icon: TrendingUp, color: 'cyan' },
                  { label: 'Revoked Assets', val: state.stats?.revoked || 0, icon: AlertCircle, color: 'rose' },
                ].map((stat, i) => (
                  <div key={i} className="bg-slate-800/30 p-6 rounded-[32px] border border-white/5 backdrop-blur-xl shadow-inner min-w-[160px] space-y-1">
                    <stat.icon className={cn("w-5 h-5 mb-1", 
                      stat.color === 'indigo' ? 'text-indigo-400' : 
                      stat.color === 'emerald' ? 'text-emerald-400' : 
                      stat.color === 'cyan' ? 'text-cyan-400' : 'text-rose-400'
                    )} />
                    <p className="text-2xl font-black text-white">{stat.val}</p>
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-10 lg:px-16">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
          
          {/* Blueprint Repository Sidebar */}
          <div className="xl:col-span-4 space-y-8">
            <div className="flex items-center justify-between px-2">
               <div className="space-y-1">
                  <h2 className="text-xl font-bold text-white tracking-tight">Blueprint Repository</h2>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Select architecture for minting</p>
               </div>
               <Badge className="bg-white/5 text-slate-400 border-white/10 font-black text-[10px]">{templates.length} ACTIVE</Badge>
            </div>
            
            <div className="space-y-4 max-h-[800px] overflow-y-auto pr-4 custom-scrollbar">
              {templates.map((template) => (
                <button
                  key={template.id}
                  onClick={() => setSelectedTemplate(template)}
                  className={cn(
                    "w-full p-8 rounded-[40px] border transition-all duration-300 group relative overflow-hidden text-left",
                    selectedTemplate?.id === template.id
                      ? "bg-indigo-600 border-indigo-500 shadow-2xl shadow-indigo-600/20"
                      : "bg-slate-900/50 border-white/5 hover:bg-slate-800/80 backdrop-blur-xl"
                  )}
                >
                  <div className="relative z-10 space-y-6">
                    <div className="flex items-center gap-4">
                       <div className={cn(
                          "h-12 w-12 rounded-2xl flex items-center justify-center transition-colors shadow-lg",
                          selectedTemplate?.id === template.id ? "bg-white text-indigo-600" : "bg-slate-800 text-slate-400"
                       )}>
                          <FileText className="w-6 h-6" />
                       </div>
                       <div>
                          <h3 className={cn("font-bold text-lg", selectedTemplate?.id === template.id ? "text-white" : "text-slate-200")}>{template.name}</h3>
                          <p className={cn("text-[9px] font-black uppercase tracking-widest", selectedTemplate?.id === template.id ? "text-indigo-200" : "text-slate-500")}>
                             Ref: {template.id.slice(0, 8)}
                          </p>
                       </div>
                    </div>

                    <p className={cn("text-xs font-medium leading-relaxed line-clamp-2", selectedTemplate?.id === template.id ? "text-indigo-100" : "text-slate-400")}>
                      {template.description || 'Standardized credential architecture for organizational data assets.'}
                    </p>

                    <div className="flex items-center gap-2 pt-2">
                       <Badge variant="outline" className={cn("text-[9px] font-black uppercase border-white/10", selectedTemplate?.id === template.id ? "bg-indigo-500 text-white border-indigo-400" : "text-slate-500")}>
                          {template.template_type}
                       </Badge>
                       <Badge variant="outline" className={cn("text-[9px] font-black uppercase border-white/10", selectedTemplate?.id === template.id ? "bg-indigo-500 text-white border-indigo-400" : "text-slate-500")}>
                          {template.orientation}
                       </Badge>
                    </div>
                  </div>
                </button>
              ))}
              {templates.length === 0 && (
                <div className="py-20 bg-white/5 rounded-[48px] border-2 border-dashed border-white/5 text-center px-10">
                  <Layout className="w-12 h-12 text-slate-700 mx-auto mb-6" />
                  <p className="text-slate-500 font-bold">No blueprints found in current node.</p>
                  <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mt-2 cursor-pointer hover:text-indigo-400">Initialize Architect Workspace</p>
                </div>
              )}
            </div>
          </div>

          {/* Minting Workspace */}
          <div className="xl:col-span-8 space-y-10">
            
            {/* Holographic Segmented Control */}
            <div className="p-2 bg-slate-900 border border-white/5 rounded-[32px] flex items-center gap-2 backdrop-blur-xl shadow-inner">
              {[
                { id: 'single', label: 'Manual Entry', icon: Send },
                { id: 'bulk', label: 'Batch/CSV', icon: Table },
                { id: 'list', label: 'Registry', icon: List },
                { id: 'stats', label: 'Telemetry', icon: PieChart },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setMode(tab.id as IssuanceMode)}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-3 py-4 rounded-[24px] text-xs font-black uppercase tracking-widest transition-all duration-500",
                    mode === tab.id 
                      ? "bg-indigo-600 text-white shadow-2xl shadow-indigo-600/20 translate-y-[-1px]" 
                      : "text-slate-500 hover:text-white hover:bg-white/5"
                  )}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Content HUD Workspace */}
            <Card className="bg-slate-900/80 border border-white/5 rounded-[64px] overflow-hidden shadow-3xl backdrop-blur-3xl min-h-[700px] relative">
              <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none">
                 <Terminal size={300} />
              </div>

              <CardContent className="p-12 relative z-10 h-full">
                {mode === 'single' && selectedTemplate && (
                  <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
                    <div className="flex items-center gap-5 mb-12">
                      <div className="h-16 w-16 bg-indigo-500/10 border border-indigo-500/20 rounded-3xl flex items-center justify-center text-indigo-400">
                        <Send className="w-8 h-8" />
                      </div>
                      <div>
                        <h2 className="text-3xl font-bold text-white tracking-tight">Manual Minting HUD</h2>
                        <p className="text-slate-500 font-medium">Issue a high-trust cryptographic asset via precision data entry.</p>
                      </div>
                    </div>
                    <div className="bg-slate-950/50 p-10 rounded-[48px] border border-white/5 shadow-inner">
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
                  <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
                    <div className="flex items-center gap-5 mb-12">
                      <div className="h-16 w-16 bg-cyan-500/10 border border-cyan-500/20 rounded-3xl flex items-center justify-center text-cyan-400">
                        <Table className="w-8 h-8" />
                      </div>
                      <div>
                        <h2 className="text-3xl font-bold text-white tracking-tight">Batch Injection Engine</h2>
                        <p className="text-slate-500 font-medium">Process organizational volumes via high-velocity CSV streams.</p>
                      </div>
                    </div>
                    <div className="bg-slate-950/50 p-10 rounded-[48px] border border-white/5 shadow-inner">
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
                  <div className="animate-in fade-in duration-700">
                    <div className="flex items-center gap-5 mb-12">
                      <div className="h-16 w-16 bg-indigo-500/10 border border-indigo-500/20 rounded-3xl flex items-center justify-center text-indigo-400">
                        <List className="w-8 h-8" />
                      </div>
                      <div>
                        <h2 className="text-3xl font-bold text-white tracking-tight">Issuance Registry</h2>
                        <p className="text-slate-500 font-medium">Forensic audit trail of all assets minted in this session.</p>
                      </div>
                    </div>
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
                )}

                {mode === 'stats' && (
                  <div className="animate-in fade-in duration-700">
                    <div className="flex items-center gap-5 mb-12">
                      <div className="h-16 w-16 bg-emerald-500/10 border border-emerald-500/20 rounded-3xl flex items-center justify-center text-emerald-400">
                        <PieChart className="w-8 h-8" />
                      </div>
                      <div>
                        <h2 className="text-3xl font-bold text-white tracking-tight">System Telemetry</h2>
                        <p className="text-slate-500 font-medium">Real-time performance analytics and minting velocity metrics.</p>
                      </div>
                    </div>
                    <IssuanceStatsDashboard
                      stats={state.stats}
                      performanceMetrics={state.performanceMetrics}
                      isLoading={state.isLoading}
                    />
                  </div>
                )}

                {!selectedTemplate && (mode === 'single' || mode === 'bulk') && (
                  <div className="flex flex-col items-center justify-center h-full py-32 text-center space-y-8 animate-in zoom-in-95 duration-1000">
                    <div className="relative">
                      <div className="w-32 h-32 bg-indigo-500/5 rounded-[48px] flex items-center justify-center border-2 border-dashed border-indigo-500/20">
                        <Sparkles className="w-12 h-12 text-indigo-400 animate-pulse" />
                      </div>
                      <div className="absolute -bottom-4 -right-4 w-12 h-12 bg-indigo-600 shadow-2xl rounded-3xl flex items-center justify-center text-white">
                        <ArrowUpRight className="w-6 h-6" />
                      </div>
                    </div>
                    <div className="space-y-4 max-w-sm">
                      <h3 className="text-2xl font-bold text-white tracking-tight">Engine Offline</h3>
                      <p className="text-slate-500 font-medium leading-relaxed">
                        The minting engine is awaiting instructions. Please select a blueprint architecture 
                        from the repository to initialize the minting sequence.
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
