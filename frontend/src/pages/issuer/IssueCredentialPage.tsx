import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTemplates } from '@/modules/issuer/features/templates/templates.hook';
import { useAuth } from '@/core/auth/useAuth';
import { useIssueCredential } from '@/modules/issuer/features/issue/issue.hook';
import { useRequests } from '@/modules/issuer/features/requests/requests.hook';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Loader } from '@/shared/components/Loader';
import { EmptyState } from '@/shared/components/EmptyState';
import { CheckCircle, ArrowRight, ArrowLeft, User, FileText, ClipboardList, Send, Search, Inbox, Award, Sparkles } from 'lucide-react';
import { IssuanceForm } from '@/modules/issuer/features/issue/components/IssuanceForm';
import { toast } from 'sonner';

type Step = 'mode' | 'template' | 'request' | 'holder' | 'claims' | 'review' | 'success';
type IssueMode = 'manual' | 'request';

const steps = [
  { id: 'mode', label: 'Mode', icon: FileText },
  { id: 'template', label: 'Template', icon: FileText },
  { id: 'request', label: 'Request', icon: Inbox },
  { id: 'holder', label: 'Holder', icon: User },
  { id: 'claims', label: 'Claims', icon: ClipboardList },
  { id: 'review', label: 'Review', icon: CheckCircle },
];

export function IssueCredentialPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const organizationId = user?.organization_id ? String(user.organization_id) : undefined;
  const { templates, isLoading: templatesLoading } = useTemplates({ organization_id: organizationId, is_active: true });
  const { requests, isLoading: requestsLoading } = useRequests({ status: 'pending' });
  const { isIssuing, issuedCredential, issueCredential, reset: resetIssue } = useIssueCredential();
  const [step, setStep] = useState<Step>('mode');
  const [issueMode, setIssueMode] = useState<IssueMode | null>(null);
  const [search, setSearch] = useState('');
  const [template, setTemplate] = useState<any>(null);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [holderNationalId, setHolderNationalId] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [claims, setClaims] = useState<Record<string, any>>({});

  const activeTemplates = templates?.filter((t: any) => t.is_active && (!search || t.name.toLowerCase().includes(search.toLowerCase())));

  let parsedSchema = template?.schema_json || template?.schema_data || template?.schema;
  if (typeof parsedSchema === 'string') {
    try { parsedSchema = JSON.parse(parsedSchema); } catch (e) { parsedSchema = {}; }
  }

  const selectMode = (mode: IssueMode) => {
    setIssueMode(mode);
    setStep('template');
  };

  const next = () => {
    if (step === 'mode') return;
    if (step === 'template' && !template) return toast.error('Select a template');
    if (step === 'request' && !selectedRequest) return toast.error('Select a request');
    if (step === 'holder' && issueMode === 'manual') {
      if (!holderNationalId.trim()) return toast.error('Enter a Holder National ID');
    }
    if (step === 'claims') {
      const required = parsedSchema?.required || [];
      const missing = required.filter((f: string) => !claims[f] && typeof claims[f] !== 'boolean');
      if (missing.length) return toast.error(`Fill required fields: ${missing.join(', ')}`);
    }
    if (step === 'template' && issueMode === 'request') {
      setStep('request');
      return;
    }
    if (step === 'request' && issueMode === 'request') {
      setStep('claims');
      return;
    }
    const nextSteps: Record<Step, Step> = {
      mode: 'template',
      template: issueMode === 'manual' ? 'holder' : 'request',
      request: 'claims',
      holder: 'claims',
      claims: 'review',
      review: 'review',
      success: 'success',
    };
    setStep(nextSteps[step]);
  };

  const back = () => {
    const prevSteps: Record<Step, Step> = {
      mode: 'mode',
      template: 'mode',
      request: 'template',
      holder: 'template',
      claims: issueMode === 'request' ? 'request' : 'holder',
      review: 'claims',
      success: 'success',
    };
    setStep(prevSteps[step]);
  };

  const submit = async () => {
    try {
      const payload: any = {
        credential_type_id: template.credential_type_id || template.type_id,
        credential_data: claims,
      };
      if (user?.organization_id) {
        payload.organization_id = String(user.organization_id);
      }
      if (issueMode === 'manual') {
        payload.holder_national_id = holderNationalId;
      } else if (issueMode === 'request' && selectedRequest) {
        payload.request_id = selectedRequest.id;
      }
      if (expiresAt) {
        payload.expires_at = new Date(expiresAt).toISOString();
      }
      await issueCredential(payload);
      setStep('success');
    } catch (error) { 
      console.error('Failed to issue credential:', error);
    }
  };

  const reset = () => { 
    setTemplate(null); 
    setSelectedRequest(null);
    setHolderNationalId('');
    setExpiresAt(''); 
    setClaims({}); 
    setStep('mode');
    setIssueMode(null);
    resetIssue(); 
  };

  if (templatesLoading || requestsLoading) return <Loader />;

  const getVisibleSteps = () => {
    if (!issueMode) return [steps[0]];
    return steps.filter(s => s.id !== 'mode');
  };

  const visibleSteps = getVisibleSteps();
  const currentStepIndex = visibleSteps.findIndex(s => s.id === step);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50/30 to-slate-50">
      <div className="max-w-5xl mx-auto p-8 space-y-8">
        {/* Hero Header */}
        <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-violet-950 to-slate-900 rounded-2xl p-8 shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full -ml-24 -mb-24" />
          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                  <Award className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold text-white">Issue Credential</h1>
                  <p className="text-violet-100 mt-1">Create a new credential</p>
                </div>
              </div>
              {step !== 'success' && issueMode && (
                <div className="hidden md:flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-xl p-3">
                  {visibleSteps.map((s, i) => {
                    const Icon = s.icon;
                    const active = step === s.id;
                    const past = currentStepIndex > i;
                    return (
                      <div key={s.id} className="flex items-center">
                        <div className={`h-10 w-10 rounded-xl flex items-center justify-center transition-all ${active ? 'bg-white text-violet-600 shadow-lg scale-110' : past ? 'bg-white/30 text-white' : 'bg-white/10 text-white/50'}`}>
                          <Icon size={18} />
                        </div>
                        {i < visibleSteps.length - 1 && <div className={`w-8 h-1 rounded ${past ? 'bg-white/30' : 'bg-white/10'}`} />}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Step 0: Mode Selection */}
        {step === 'mode' && (
          <Card className="border-0 shadow-2xl bg-white">
            <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white pb-6">
              <CardTitle className="text-2xl font-bold text-slate-800">Choose Issuance Method</CardTitle>
              <CardDescription className="text-slate-600 text-base">Select how you want to issue this credential</CardDescription>
            </CardHeader>
            <CardContent className="p-8">
              <div className="grid md:grid-cols-2 gap-6">
                <div 
                  onClick={() => selectMode('manual')} 
                  className="group relative p-8 border-2 border-slate-200 rounded-2xl cursor-pointer hover:border-violet-400 hover:shadow-2xl transition-all duration-300 bg-gradient-to-br from-white to-violet-50/30"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
                  <div className="relative z-10">
                    <div className="p-4 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl w-fit mb-4 group-hover:scale-110 transition-transform">
                      <User size={32} className="text-white" />
                    </div>
                    <h3 className="font-bold text-xl mb-3 text-slate-800">Manual Issuance</h3>
                    <p className="text-sm text-slate-600 mb-6">Issue credential directly by entering holder's national ID</p>
                    <Button className="w-full bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 shadow-lg h-12 rounded-xl">
                      Select <ArrowRight size={18} className="ml-2" />
                    </Button>
                  </div>
                </div>
                <div 
                  onClick={() => selectMode('request')} 
                  className="group relative p-8 border-2 border-slate-200 rounded-2xl cursor-pointer hover:border-violet-400 hover:shadow-2xl transition-all duration-300 bg-gradient-to-br from-white to-violet-50/30"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
                  <div className="relative z-10">
                    <div className="p-4 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl w-fit mb-4 group-hover:scale-110 transition-transform">
                      <Inbox size={32} className="text-white" />
                    </div>
                    <h3 className="font-bold text-xl mb-3 text-slate-800">From Request</h3>
                    <p className="text-sm text-slate-600 mb-6">Issue credential from a holder's pending request</p>
                    <Button className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-lg h-12 rounded-xl">
                      Select <ArrowRight size={18} className="ml-2" />
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 1: Template */}
        {step === 'template' && (
          <Card className="border-0 shadow-2xl bg-white">
            <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white pb-6">
              <CardTitle className="text-2xl font-bold text-slate-800">Select Template</CardTitle>
              <CardDescription className="text-slate-600 text-base">Choose a credential type</CardDescription>
              <div className="relative mt-4">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <Input 
                  placeholder="Search templates..." 
                  value={search} 
                  onChange={(e) => setSearch(e.target.value)} 
                  className="pl-12 h-12 rounded-xl text-slate-800 border-slate-200 focus:ring-2 focus:ring-violet-500" 
                />
              </div>
            </CardHeader>
            <CardContent className="p-8">
              {!activeTemplates?.length ? (
                <div className="py-12">
                  <EmptyState title="No templates" description="Create a template first" />
                </div>
              ) : (
                <div className="grid gap-4">
                  {activeTemplates.map((t: any) => (
                    <div 
                      key={t.id} 
                      onClick={() => setTemplate(t)} 
                      className={`group p-6 border-2 rounded-2xl cursor-pointer transition-all duration-300 ${
                        template?.id === t.id 
                          ? 'border-violet-400 bg-gradient-to-r from-violet-50 to-purple-50 shadow-xl' 
                          : 'border-slate-200 hover:border-violet-300 hover:shadow-lg bg-white'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex items-start gap-4 flex-1">
                          <div className={`p-3 rounded-xl ${template?.id === t.id ? 'bg-gradient-to-br from-violet-500 to-purple-600' : 'bg-slate-100 group-hover:bg-violet-100'} transition-all`}>
                            <FileText size={24} className={template?.id === t.id ? 'text-white' : 'text-slate-600 group-hover:text-violet-600'} />
                          </div>
                          <div className="flex-1">
                            <p className="font-bold text-lg text-slate-800">{t.name}</p>
                            <p className="text-sm text-slate-600 mt-1">{t.description}</p>
                            <div className="mt-3 flex gap-2">
                              <Badge className="bg-violet-100 text-violet-700 border-violet-200">v{t.version}</Badge>
                              <Badge className="bg-blue-100 text-blue-700 border-blue-200">{t.schema_data?.type || 'OBJECT'}</Badge>
                            </div>
                          </div>
                        </div>
                        {template?.id === t.id && (
                          <div className="p-2 bg-violet-600 rounded-full">
                            <CheckCircle size={20} className="text-white" />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
            <div className="p-6 border-t border-slate-200 flex justify-between bg-slate-50">
              <Button variant="outline" onClick={back} className="h-11 px-6 rounded-xl">
                <ArrowLeft size={18} className="mr-2" />Back
              </Button>
              <Button 
                onClick={next} 
                disabled={!template} 
                className="h-11 px-6 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 shadow-lg"
              >
                Continue <ArrowRight size={18} className="ml-2" />
              </Button>
            </div>
          </Card>
        )}

        {/* Step 2: Request Selection */}
        {step === 'request' && issueMode === 'request' && (
          <Card className="border-0 shadow-2xl bg-white">
            <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white pb-6">
              <CardTitle className="text-2xl font-bold text-slate-800">Select Request</CardTitle>
              <CardDescription className="text-slate-600 text-base">Choose a pending credential request from a holder</CardDescription>
              <div className="relative mt-4">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <Input 
                  placeholder="Search by holder name or ID..." 
                  value={search} 
                  onChange={(e) => setSearch(e.target.value)} 
                  className="pl-12 h-12 rounded-xl text-slate-800 border-slate-200 focus:ring-2 focus:ring-violet-500" 
                />
              </div>
            </CardHeader>
            <CardContent className="p-8">
              {!requests?.length ? (
                <div className="py-12">
                  <EmptyState 
                    icon={Inbox} 
                    title="No pending requests" 
                    description="There are no pending credential requests at the moment" 
                  />
                </div>
              ) : (
                <div className="grid gap-4">
                  {requests.filter((r: any) => 
                    !search || 
                    r.holder_name?.toLowerCase().includes(search.toLowerCase()) ||
                    r.id.toLowerCase().includes(search.toLowerCase())
                  ).map((r: any) => (
                    <div 
                      key={r.id} 
                      onClick={() => setSelectedRequest(r)} 
                      className={`group p-6 border-2 rounded-2xl cursor-pointer transition-all duration-300 ${
                        selectedRequest?.id === r.id 
                          ? 'border-emerald-400 bg-gradient-to-r from-emerald-50 to-teal-50 shadow-xl' 
                          : 'border-slate-200 hover:border-emerald-300 hover:shadow-lg bg-white'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex items-start gap-4 flex-1">
                          <div className={`p-3 rounded-xl ${selectedRequest?.id === r.id ? 'bg-gradient-to-br from-emerald-500 to-teal-600' : 'bg-slate-100 group-hover:bg-emerald-100'} transition-all`}>
                            <User size={24} className={selectedRequest?.id === r.id ? 'text-white' : 'text-slate-600 group-hover:text-emerald-600'} />
                          </div>
                          <div className="flex-1">
                            <p className="font-bold text-lg text-slate-800">{r.holder_name || 'Unknown Holder'}</p>
                            <p className="text-sm text-slate-600 mt-1">{r.credential_type_name}</p>
                            <div className="mt-3 flex gap-2 flex-wrap">
                              <Badge className="bg-amber-100 text-amber-700 border-amber-200">Pending</Badge>
                              <Badge className="bg-slate-100 text-slate-700 border-slate-200">
                                {new Date(r.created_at).toLocaleDateString()}
                              </Badge>
                            </div>
                            <p className="text-xs text-slate-500 mt-2 font-mono">ID: {r.id.slice(0, 24)}...</p>
                          </div>
                        </div>
                        {selectedRequest?.id === r.id && (
                          <div className="p-2 bg-emerald-600 rounded-full">
                            <CheckCircle size={20} className="text-white" />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
            <div className="p-6 border-t border-slate-200 flex justify-between bg-slate-50">
              <Button variant="outline" onClick={back} className="h-11 px-6 rounded-xl">
                <ArrowLeft size={18} className="mr-2" />Back
              </Button>
              <Button 
                onClick={next} 
                disabled={!selectedRequest} 
                className="h-11 px-6 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-lg"
              >
                Continue <ArrowRight size={18} className="ml-2" />
              </Button>
            </div>
          </Card>
        )}

        {/* Step 3: Holder Information (Manual Mode) */}
        {step === 'holder' && issueMode === 'manual' && (
          <Card className="border-0 shadow-2xl bg-white">
            <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white pb-6">
              <CardTitle className="text-2xl font-bold text-slate-800">Holder Information</CardTitle>
            </CardHeader>
            <CardContent className="p-8">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700">Holder National ID *</Label>
                  <Input 
                    value={holderNationalId} 
                    onChange={(e) => setHolderNationalId(e.target.value)} 
                    placeholder="Enter national ID" 
                    className="h-12 rounded-xl text-slate-800"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700">Expiration Date (Optional)</Label>
                  <Input 
                    type="date" 
                    value={expiresAt} 
                    onChange={(e) => setExpiresAt(e.target.value)} 
                    className="h-12 rounded-xl text-slate-800"
                  />
                </div>
              </div>
            </CardContent>
            <div className="p-6 border-t border-slate-200 flex justify-between bg-slate-50">
              <Button variant="outline" onClick={back} className="h-11 px-6 rounded-xl">
                <ArrowLeft size={18} className="mr-2" />Back
              </Button>
              <Button 
                onClick={next} 
                className="h-11 px-6 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 shadow-lg"
              >
                Continue <ArrowRight size={18} className="ml-2" />
              </Button>
            </div>
          </Card>
        )}

        {/* Step 4: Claims */}
        {step === 'claims' && (
          <Card className="border-0 shadow-2xl bg-white">
            <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white pb-6">
              <CardTitle className="text-2xl font-bold text-slate-800">Credential Claims</CardTitle>
              <CardDescription className="text-slate-600 text-base">Fill in the credential data</CardDescription>
            </CardHeader>
            <CardContent className="p-8">
              <IssuanceForm schema={parsedSchema} values={claims} onChange={setClaims} />
            </CardContent>
            <div className="p-6 border-t border-slate-200 flex justify-between bg-slate-50">
              <Button variant="outline" onClick={back} className="h-11 px-6 rounded-xl">
                <ArrowLeft size={18} className="mr-2" />Back
              </Button>
              <Button 
                onClick={next} 
                className="h-11 px-6 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 shadow-lg"
              >
                Continue <ArrowRight size={18} className="ml-2" />
              </Button>
            </div>
          </Card>
        )}

        {/* Step 5: Review */}
        {step === 'review' && (
          <Card className="border-0 shadow-2xl bg-white">
            <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white pb-6">
              <CardTitle className="text-2xl font-bold text-slate-800">Review & Confirm</CardTitle>
              <CardDescription className="text-slate-600 text-base">Verify all information before issuing</CardDescription>
            </CardHeader>
            <CardContent className="p-8">
              <div className="space-y-6">
                <div className="p-6 bg-gradient-to-br from-violet-50 to-purple-50 rounded-2xl border-2 border-violet-200">
                  <h3 className="font-bold text-lg text-slate-800 mb-4">Summary</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Template:</span>
                      <span className="font-semibold text-slate-800">{template?.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Mode:</span>
                      <span className="font-semibold text-slate-800 capitalize">{issueMode}</span>
                    </div>
                    {issueMode === 'manual' && holderNationalId && (
                      <div className="flex justify-between">
                        <span className="text-slate-600">Holder ID:</span>
                        <span className="font-semibold text-slate-800">{holderNationalId}</span>
                      </div>
                    )}
                    {issueMode === 'request' && selectedRequest && (
                      <div className="flex justify-between">
                        <span className="text-slate-600">Request From:</span>
                        <span className="font-semibold text-slate-800">{selectedRequest.holder_name || 'Unknown'}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="p-6 bg-slate-50 rounded-2xl">
                  <h3 className="font-bold text-lg text-slate-800 mb-4">Claims</h3>
                  <div className="space-y-2">
                    {Object.entries(claims).map(([key, value]) => (
                      <div key={key} className="flex justify-between p-3 bg-white rounded-lg">
                        <span className="text-slate-600 font-medium">{key}:</span>
                        <span className="text-slate-800">{String(value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
            <div className="p-6 border-t border-slate-200 flex justify-between bg-slate-50">
              <Button variant="outline" onClick={back} className="h-11 px-6 rounded-xl">
                <ArrowLeft size={18} className="mr-2" />Back
              </Button>
              <Button 
                onClick={submit} 
                disabled={isIssuing} 
                className="h-11 px-6 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-lg"
              >
                {isIssuing ? 'Issuing...' : (
                  <>
                    <Send size={18} className="mr-2" />
                    Issue Credential
                  </>
                )}
              </Button>
            </div>
          </Card>
        )}

        {/* Success Step */}
        {step === 'success' && (
          <Card className="border-0 shadow-2xl bg-gradient-to-br from-emerald-500 via-teal-600 to-emerald-600 text-white">
            <CardContent className="p-12 text-center">
              <div className="inline-flex p-6 bg-white/20 rounded-full mb-6 backdrop-blur-sm">
                <Sparkles size={64} className="text-white" />
              </div>
              <h2 className="text-4xl font-bold mb-4">Credential Issued Successfully!</h2>
              <p className="text-emerald-100 text-lg mb-8">The credential has been created and is now available</p>
              <div className="flex gap-4 justify-center">
                <Button 
                  onClick={reset} 
                  className="h-12 px-8 rounded-xl bg-white text-emerald-600 hover:bg-emerald-50 shadow-lg"
                >
                  Issue Another
                </Button>
                <Button 
                  onClick={() => navigate('/issuer/credentials')} 
                  variant="outline"
                  className="h-12 px-8 rounded-xl border-2 border-white text-white hover:bg-white/10"
                >
                  View Credentials
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
