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
  Table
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
      toast.success(`Credential issued to ${data.holderEmail}`);
    } catch (error) {
      toast.error('Failed to issue credential');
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
      toast.success(`Issued ${result.success} credentials, ${result.failed} failed`);
    } catch (error) {
      toast.error('Failed to issue bulk credentials');
    }
  };

  if (isLoadingTemplates) return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
      <Loader />
      <p className="mt-4 text-slate-500 font-medium animate-pulse">Initializing Issuance Hub...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24">
      {/* Premium Dynamic Header */}
      <div className="relative pt-12 pb-24 px-8 overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 shadow-2xl">
        {/* Decorative Elements */}
        <div className="absolute top-0 right-0 w-[700px] h-[700px] bg-blue-500/10 rounded-full -mr-96 -mt-96 blur-3xl animate-pulse" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-cyan-500/5 rounded-full -ml-48 -mb-48 blur-3xl" />
        
        <div className="max-w-[1500px] mx-auto relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl">
                  <Zap className="w-6 h-6 text-cyan-300" />
                </div>
                <Badge className="bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 backdrop-blur-sm px-3 py-1 rounded-full font-bold tracking-widest text-[10px]">
                  LIVE ISSUANCE HUB
                </Badge>
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white font-poppins tracking-tight">
                Mint Credentials
              </h1>
              <p className="text-white/60 text-lg max-w-2xl font-medium leading-relaxed">
                Transform verified data into secure, cryptographically signed 
                digital credentials. Support for manual entry and high-volume batch processing.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-8 -mt-12">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          {[
            { label: 'Total Minted', value: state.stats?.total_issued || 0, icon: ShieldCheck, color: 'blue' },
            { label: 'Active Vaults', value: state.stats?.active || 0, icon: Database, color: 'emerald' },
            { label: 'Revoked', value: state.stats?.revoked || 0, icon: AlertCircle, color: 'rose' },
            { label: 'Velocity (Avg/Day)', value: state.performanceMetrics?.avg_per_day || 0, icon: TrendingUp, color: 'cyan' },
          ].map((stat, i) => (
            <Card key={i} className="border-0 shadow-xl shadow-slate-200/50 rounded-3xl overflow-hidden bg-white group hover:scale-[1.02] transition-transform">
              <CardContent className="p-6 flex items-center gap-5">
                <div className={cn("p-4 rounded-2xl transition-colors", `bg-${stat.color}-50 text-${stat.color}-600`)}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
                  <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          
          {/* Left Column: Template Selection (The "Factory") */}
          <div className="xl:col-span-4 space-y-6">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-xl font-bold text-slate-800 font-poppins">Select Architecture</h2>
              <Badge variant="secondary" className="bg-slate-100 text-slate-600 font-bold">{templates.length} AVAILABLE</Badge>
            </div>
            
            <div className="space-y-4 max-h-[700px] overflow-y-auto pr-2 custom-scrollbar">
              {templates.map((template) => (
                <button
                  key={template.id}
                  onClick={() => setSelectedTemplate(template)}
                  className={cn(
                    "w-full p-6 rounded-3xl border-2 text-left transition-all duration-300 group relative overflow-hidden",
                    selectedTemplate?.id === template.id
                      ? "border-blue-500 bg-blue-50/50 shadow-lg shadow-blue-500/10"
                      : "border-slate-100 hover:border-slate-200 bg-white"
                  )}
                >
                  {selectedTemplate?.id === template.id && (
                    <div className="absolute top-0 right-0 p-2 bg-blue-500 text-white rounded-bl-xl">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                  )}
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "p-2 rounded-xl transition-colors",
                        selectedTemplate?.id === template.id ? "bg-blue-500 text-white" : "bg-slate-50 text-slate-400"
                      )}>
                        <FileText className="w-5 h-5" />
                      </div>
                      <h3 className="font-bold text-slate-800 tracking-tight">{template.name}</h3>
                    </div>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed line-clamp-2">
                      {template.description || 'Standardized credential architecture with national validation rules.'}
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <Badge variant="outline" className="text-[10px] uppercase font-bold border-slate-200 text-slate-400">{template.template_type}</Badge>
                      <Badge variant="outline" className="text-[10px] uppercase font-bold border-slate-200 text-slate-400">{template.orientation}</Badge>
                    </div>
                  </div>
                </button>
              ))}
              {templates.length === 0 && (
                <div className="p-8 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200 text-center">
                  <Layout className="w-10 h-10 text-slate-200 mx-auto mb-3" />
                  <p className="text-sm text-slate-500 font-medium">No active templates found.<br/>Go to Architect Workspace.</p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Issuance Workspace */}
          <div className="xl:col-span-8 space-y-8">
            
            {/* Mode Switcher (Segmented Control) */}
            <div className="p-1.5 bg-slate-200/50 backdrop-blur-sm rounded-[24px] flex items-center gap-1">
              {[
                { id: 'single', label: 'Single Entry', icon: Send },
                { id: 'bulk', label: 'Batch/CSV', icon: Table },
                { id: 'list', label: 'Registry', icon: List },
                { id: 'stats', label: 'Intelligence', icon: PieChart },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setMode(tab.id as IssuanceMode)}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-3.5 px-4 rounded-[20px] text-sm font-bold transition-all duration-300",
                    mode === tab.id 
                      ? "bg-white text-blue-600 shadow-md translate-y-[-1px]" 
                      : "text-slate-500 hover:text-slate-700 hover:bg-white/50"
                  )}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Content Area */}
            <Card className="border-0 shadow-2xl shadow-slate-200/60 rounded-[40px] overflow-hidden bg-white min-h-[600px]">
              <CardContent className="p-10">
                {mode === 'single' && selectedTemplate && (
                  <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="flex items-center gap-3 mb-8">
                      <div className="p-3 bg-blue-50 rounded-2xl text-blue-600">
                        <Send className="w-6 h-6" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-slate-800 font-poppins">Manual Minting</h2>
                        <p className="text-slate-500 text-sm font-medium">Issue a single cryptographically signed certificate.</p>
                      </div>
                    </div>
                    <SingleCredentialIssueForm
                      template={selectedTemplate}
                      onSubmit={handleSingleIssue}
                      isLoading={state.isLoading}
                      error={state.error}
                    />
                  </div>
                )}

                {mode === 'bulk' && selectedTemplate && (
                  <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="flex items-center gap-3 mb-8">
                      <div className="p-3 bg-cyan-50 rounded-2xl text-cyan-600">
                        <Table className="w-6 h-6" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-slate-800 font-poppins">Batch Processing</h2>
                        <p className="text-slate-500 text-sm font-medium">Process thousands of credentials via optimized CSV injection.</p>
                      </div>
                    </div>
                    <BulkCredentialIssueForm
                      template={selectedTemplate}
                      onValidate={handleBulkValidate}
                      onSubmit={handleBulkIssue}
                      isLoading={state.isLoading}
                      error={state.error}
                    />
                  </div>
                )}

                {mode === 'list' && (
                  <div className="animate-in fade-in duration-500">
                    <div className="flex items-center gap-3 mb-8">
                      <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
                        <List className="w-6 h-6" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-slate-800 font-poppins">Credential Registry</h2>
                        <p className="text-slate-500 text-sm font-medium">Complete audit trail of all issued digital identities.</p>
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
                  <div className="animate-in fade-in duration-500">
                    <div className="flex items-center gap-3 mb-8">
                      <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-600">
                        <PieChart className="w-6 h-6" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-slate-800 font-poppins">Issuance Intelligence</h2>
                        <p className="text-slate-500 text-sm font-medium">Real-time performance metrics and issuance velocity.</p>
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
                  <div className="flex flex-col items-center justify-center py-32 text-center space-y-6 animate-in zoom-in duration-500">
                    <div className="relative">
                      <div className="w-24 h-24 bg-blue-50 rounded-[32px] flex items-center justify-center border-2 border-dashed border-blue-200">
                        <Sparkles className="w-10 h-10 text-blue-400 animate-pulse" />
                      </div>
                      <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-white shadow-lg rounded-full flex items-center justify-center">
                        <ChevronRight className="w-4 h-4 text-blue-600" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-xl font-bold text-slate-800">Ready to Mint</h3>
                      <p className="text-slate-500 max-w-xs font-medium">Please select a credential architecture from the factory on the left to start the minting process.</p>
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
