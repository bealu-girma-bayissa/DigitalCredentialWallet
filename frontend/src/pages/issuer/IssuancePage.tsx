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
import { Send, Upload, List, BarChart3, FileText, TrendingUp, Users, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import type { CredentialTemplate as IssuanceTemplate, IssuanceFormData, BulkIssuanceFormData } from '@/modules/issuer/features/issuance';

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

  if (isLoadingTemplates) return <Loader />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50">
      <div className="max-w-[1600px] mx-auto p-8 space-y-8">
        {/* Hero Header */}
        <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 rounded-2xl p-8 shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full -ml-24 -mb-24" />
          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                  <Send className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold text-white">Credential Issuance</h1>
                  <p className="text-blue-100 mt-1">Issue credentials using templates</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="relative overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all duration-500 group bg-white">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-cyan-600 opacity-0 group-hover:opacity-10 transition-opacity duration-500" />
            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="p-4 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-500">
                  <FileText className="w-7 h-7 text-white" />
                </div>
                <div className="flex items-center gap-1 text-emerald-600 text-sm font-semibold">
                  <TrendingUp size={14} />
                  +12%
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600">Total Issued</p>
                <p className="text-4xl font-bold text-slate-800">{state.stats?.total_issued || 0}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all duration-500 group bg-white">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 to-teal-600 opacity-0 group-hover:opacity-10 transition-opacity duration-500" />
            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="p-4 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-500">
                  <FileText className="w-7 h-7 text-white" />
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600">Active</p>
                <p className="text-4xl font-bold text-slate-800">{state.stats?.active || 0}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all duration-500 group bg-white">
            <div className="absolute inset-0 bg-gradient-to-br from-red-500 to-rose-600 opacity-0 group-hover:opacity-10 transition-opacity duration-500" />
            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="p-4 bg-gradient-to-br from-red-500 to-rose-600 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-500">
                  <AlertCircle className="w-7 h-7 text-white" />
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600">Revoked</p>
                <p className="text-4xl font-bold text-slate-800">{state.stats?.revoked || 0}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all duration-500 group bg-white">
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-500 to-orange-600 opacity-0 group-hover:opacity-10 transition-opacity duration-500" />
            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="p-4 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-500">
                  <Users className="w-7 h-7 text-white" />
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600">Avg/Day</p>
                <p className="text-4xl font-bold text-slate-800">{state.performanceMetrics?.avg_per_day || 0}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Template Selection */}
        {templates.length > 0 && (
          <Card className="border-0 shadow-xl bg-white">
            <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white pb-4">
              <CardTitle className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
                Select Template
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {templates.map((template) => (
                  <button
                    key={template.id}
                    onClick={() => setSelectedTemplate(template)}
                    className={`p-4 rounded-xl border-2 transition-all text-left ${
                      selectedTemplate?.id === template.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-slate-200 hover:border-blue-300 bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-slate-900">{template.name}</h3>
                      <Badge className="bg-blue-100 text-blue-700">{template.template_type}</Badge>
                    </div>
                    <p className="text-sm text-slate-600 line-clamp-2">{template.description}</p>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tabs */}
        <div className="border-b border-slate-200 bg-white rounded-t-2xl">
          <div className="flex space-x-8 px-8">
            {[
              { id: 'single', label: 'Issue Single', icon: Send },
              { id: 'bulk', label: 'Bulk Issue', icon: Upload },
              { id: 'list', label: 'Issued Credentials', icon: List },
              { id: 'stats', label: 'Statistics', icon: BarChart3 },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setMode(tab.id as IssuanceMode)}
                  className={`border-b-2 px-1 py-4 text-sm font-medium flex items-center gap-2 transition-all ${
                    mode === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon size={18} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="rounded-b-2xl bg-white shadow-xl p-8">
          {mode === 'single' && selectedTemplate && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Issue Single Credential</h2>
                <p className="text-slate-600">Issue a credential to a single holder</p>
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
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Bulk Issue Credentials</h2>
                <p className="text-slate-600">Issue multiple credentials from a CSV file</p>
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
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Issued Credentials</h2>
                <p className="text-slate-600">Manage and monitor issued credentials</p>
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
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Issuance Statistics</h2>
                <p className="text-slate-600">View detailed issuance metrics and performance</p>
              </div>
              <IssuanceStatsDashboard
                stats={state.stats}
                performanceMetrics={state.performanceMetrics}
                isLoading={state.isLoading}
              />
            </div>
          )}

          {!selectedTemplate && (mode === 'single' || mode === 'bulk') && (
            <div className="rounded-lg bg-blue-50 border border-blue-200 p-6 text-center">
              <p className="text-blue-900 font-medium">Please select a template to get started</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
