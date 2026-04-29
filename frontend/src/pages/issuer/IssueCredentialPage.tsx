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
import { CheckCircle, ArrowRight, ArrowLeft, User, FileText, ClipboardList, Send, Search, Inbox } from 'lucide-react';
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
    
    // For request mode, go to request selection after template
    if (step === 'template' && issueMode === 'request') {
      setStep('request');
      return;
    }
    
    // For request mode, skip holder step and go directly to claims after request selection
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
      
      // Only add organization_id if user has a valid one
      if (user?.organization_id) {
        payload.organization_id = String(user.organization_id);
      }
      // Otherwise, backend will resolve from issuer's membership
      
      if (issueMode === 'manual') {
        // Manual issuance by national ID
        payload.holder_national_id = holderNationalId;
      } else if (issueMode === 'request' && selectedRequest) {
        // Request-based issuance - use request ID
        payload.request_id = selectedRequest.id;
      }
      
      if (expiresAt) {
        payload.expires_at = new Date(expiresAt).toISOString();
      }

      console.log('Issuing credential with payload:', payload);
      await issueCredential(payload);
      setStep('success');
    } catch (error) { 
      console.error('Failed to issue credential:', error);
      /* handled in hook */ 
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
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div><h1 className="text-2xl font-bold text-slate-900">Issue Credential</h1><p className="text-slate-600">Create a new credential</p></div>
        {step !== 'success' && issueMode && (
          <div className="flex items-center gap-2">
            {visibleSteps.map((s, i) => {
              const Icon = s.icon;
              const active = step === s.id;
              const past = currentStepIndex > i;
              return (
                <div key={s.id} className="flex items-center">
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center ${active ? 'bg-violet-600 text-white' : past ? 'bg-violet-100 text-violet-600' : 'bg-slate-100 text-slate-400'}`}>
                    <Icon size={16} />
                  </div>
                  {i < visibleSteps.length - 1 && <div className={`w-8 h-0.5 ${past ? 'bg-violet-100' : 'bg-slate-100'}`} />}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Step 0: Mode Selection */}
      {step === 'mode' && (
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-slate-900">Choose Issuance Method</CardTitle>
            <CardDescription className="text-slate-600">Select how you want to issue this credential</CardDescription>
          </CardHeader>
          <CardContent className="grid md:grid-cols-2 gap-4">
            <div onClick={() => selectMode('manual')} className="p-6 border-2 border-slate-200 rounded-lg cursor-pointer hover:border-violet-600 hover:bg-violet-50 transition-all bg-white">
              <User size={32} className="text-violet-600 mb-3" />
              <h3 className="font-semibold text-lg mb-2 text-slate-900">Manual Issuance</h3>
              <p className="text-sm text-slate-600">Issue credential directly by entering holder's national ID</p>
              <Button className="w-full mt-4 bg-violet-600 hover:bg-violet-700">Select</Button>
            </div>
            <div onClick={() => selectMode('request')} className="p-6 border-2 border-slate-200 rounded-lg cursor-pointer hover:border-violet-600 hover:bg-violet-50 transition-all bg-white">
              <Inbox size={32} className="text-violet-600 mb-3" />
              <h3 className="font-semibold text-lg mb-2 text-slate-900">From Request</h3>
              <p className="text-sm text-slate-600">Issue credential from a holder's pending request</p>
              <Button className="w-full mt-4 bg-violet-600 hover:bg-violet-700">Select</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 1: Template */}
      {step === 'template' && (
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-slate-900">Select Template</CardTitle>
            <CardDescription className="text-slate-600">Choose a credential type</CardDescription>
            <div className="relative mt-3"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <Input placeholder="Search templates..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
            </div>
          </CardHeader>
          <CardContent>
            {!activeTemplates?.length ? <EmptyState title="No templates" description="Create a template first" /> : (
              <div className="grid gap-3">
                {activeTemplates.map((t: any) => (
                  <div key={t.id} onClick={() => setTemplate(t)} className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${template?.id === t.id ? 'border-violet-600 bg-violet-50' : 'border-slate-200 hover:border-slate-300'}`}>
                    <div className="flex justify-between items-start">
                      <div><p className="font-semibold text-slate-900">{t.name}</p><p className="text-sm text-slate-600 mt-1">{t.description}</p></div>
                      {template?.id === t.id && <CheckCircle size={20} className="text-violet-600" />}
                    </div>
                    <div className="mt-2 flex gap-2"><Badge variant="outline">{t.version}</Badge><Badge>{t.schema_data?.type || 'OBJECT'}</Badge></div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
          <div className="p-4 border-t border-slate-200 flex justify-between">
            <Button variant="outline" onClick={back}><ArrowLeft size={18} className="mr-2" />Back</Button>
            <Button onClick={next} disabled={!template} className="bg-violet-600 hover:bg-violet-700">Continue <ArrowRight size={18} className="ml-2" /></Button>
          </div>
        </Card>
      )}

      {/* Step 2: Request Selection (Request Mode Only) */}
      {step === 'request' && issueMode === 'request' && (
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-slate-900">Select Request</CardTitle>
            <CardDescription className="text-slate-600">Choose a pending credential request from a holder</CardDescription>
            <div className="relative mt-3"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <Input placeholder="Search by holder name or ID..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
            </div>
          </CardHeader>
          <CardContent>
            {!requests?.length ? (
              <EmptyState title="No pending requests" description="No credential requests available" />
            ) : (
              <div className="grid gap-3">
                {requests
                  .filter((r: any) => !search || 
                    (r.holder_name?.toLowerCase().includes(search.toLowerCase())) ||
                    (r.identity_claims?.national_id?.toString().includes(search))
                  )
                  .map((r: any) => (
                    <div 
                      key={r.id} 
                      onClick={() => setSelectedRequest(r)} 
                      className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                        selectedRequest?.id === r.id 
                          ? 'border-violet-600 bg-violet-50' 
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-semibold text-slate-900">{r.holder_name || 'Unknown Holder'}</p>
                          <p className="text-sm text-slate-600 mt-1">
                            {r.identity_claims?.national_id || r.holder}
                          </p>
                          <p className="text-xs text-slate-500 mt-2">
                            Requested: {new Date(r.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        {selectedRequest?.id === r.id && <CheckCircle size={20} className="text-violet-600" />}
                      </div>
                      {r.credential_type && (
                        <div className="mt-2"><Badge variant="outline">{r.credential_type.name}</Badge></div>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
          <div className="p-4 border-t border-slate-200 flex justify-between">
            <Button variant="outline" onClick={back}><ArrowLeft size={18} className="mr-2" />Back</Button>
            <Button onClick={next} disabled={!selectedRequest} className="bg-violet-600 hover:bg-violet-700">Continue <ArrowRight size={18} className="ml-2" /></Button>
          </div>
        </Card>
      )}

      {/* Step 3: Holder (Manual Mode Only) */}
      {step === 'holder' && issueMode === 'manual' && (
        <Card className="bg-white">
          <CardHeader><CardTitle className="text-slate-900">Holder Information</CardTitle><CardDescription className="text-slate-600">Who receives this credential</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2"><Label>Holder National ID *</Label><Input value={holderNationalId} onChange={(e) => setHolderNationalId(e.target.value)} placeholder="e.g., 587302914653" className="font-mono" /></div>
            <p className="text-xs text-slate-600">The credential will be issued to the holder registered with this national ID</p>
            <div className="space-y-2"><Label>Expiration (Optional)</Label><Input type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} /></div>
          </CardContent>
          <div className="p-4 border-t border-slate-200 flex justify-between">
            <Button variant="outline" onClick={back}><ArrowLeft size={18} className="mr-2" />Back</Button>
            <Button onClick={next} disabled={!holderNationalId.trim()} className="bg-violet-600 hover:bg-violet-700">Continue <ArrowRight size={18} className="ml-2" /></Button>
          </div>
        </Card>
      )}

      {/* Step 4: Claims */}
      {step === 'claims' && (
        <Card className="bg-white">
          <CardHeader>
            <div className="flex justify-between">
              <div>
                <CardTitle className="text-slate-900">Credential Claims</CardTitle>
                <CardDescription className="text-slate-600">Details for {template.name}</CardDescription>
                {issueMode === 'request' && selectedRequest && (
                  <p className="text-xs text-slate-600 mt-2">Holder: {selectedRequest.holder_name || selectedRequest.identity_claims?.national_id}</p>
                )}
              </div>
              <Badge>{template.schema_data?.type}</Badge>
            </div>
          </CardHeader>
          <CardContent><IssuanceForm schema={parsedSchema || {}} values={claims} onChange={setClaims} /></CardContent>
          <div className="p-4 border-t border-slate-200 flex justify-between">
            <Button variant="outline" onClick={back}><ArrowLeft size={18} className="mr-2" />Back</Button>
            <Button onClick={next} className="bg-violet-600 hover:bg-violet-700">Review <ArrowRight size={18} className="ml-2" /></Button>
          </div>
        </Card>
      )}

      {/* Step 5: Review */}
      {step === 'review' && (
        <Card className="bg-white">
          <CardHeader><CardTitle className="text-slate-900">Review</CardTitle><CardDescription className="text-slate-600">Confirm before issuing</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div><p className="text-sm text-slate-600">Template</p><p className="font-semibold text-slate-900">{template?.name || template?.schema_data?.template_name || 'Template'}</p></div>
              <div><p className="text-sm text-slate-600">Holder</p><p className="font-mono text-sm text-slate-900 break-all">{issueMode === 'manual' ? holderNationalId : selectedRequest?.holder_name || selectedRequest?.identity_claims?.national_id}</p></div>
              <div><p className="text-sm text-slate-600">Issuance Method</p><p className="font-semibold text-slate-900 capitalize">{issueMode}</p></div>
              <div><p className="text-sm text-slate-600">Expires</p><p className="text-slate-900">{expiresAt || 'Never'}</p></div>
            </div>
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-2">{Object.entries(claims).map(([k, v]) => (<div key={k} className="flex justify-between text-sm"><span className="text-slate-600">{k}</span><span className="text-slate-900">{String(v)}</span></div>))}</div>
          </CardContent>
          <div className="p-4 border-t border-slate-200 flex justify-between">
            <Button variant="outline" onClick={back} disabled={isIssuing}><ArrowLeft size={18} className="mr-2" />Back</Button>
            <Button onClick={submit} disabled={isIssuing} className="bg-violet-600 hover:bg-violet-700">{isIssuing ? 'Issuing...' : <>Issue <Send size={18} className="ml-2" /></>}</Button>
          </div>
        </Card>
      )}

      {/* Success */}
      {step === 'success' && issuedCredential && (
        <Card className="border-emerald-200 bg-emerald-50">
          <CardContent className="py-10 text-center space-y-4">
            <div className="h-16 w-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto"><CheckCircle size={32} className="text-emerald-600" /></div>
            <h2 className="text-2xl font-bold text-slate-900">Credential Issued!</h2>
            <p className="text-slate-600">Successfully issued to holder's wallet</p>
            <div className="bg-white p-4 rounded-lg border border-slate-200 space-y-2 text-left max-w-md mx-auto">
              <div className="flex justify-between"><span className="text-slate-600">ID</span><span className="font-mono text-sm text-slate-900">{issuedCredential.id}</span></div>
              <div className="flex justify-between"><span className="text-slate-600">Status</span><Badge className="bg-emerald-100 text-emerald-800">{issuedCredential.status}</Badge></div>
              <div className="flex justify-between"><span className="text-slate-600">Method</span><Badge variant="outline" className="capitalize">{issueMode}</Badge></div>
              {issueMode === 'request' && selectedRequest && (
                <div className="flex justify-between"><span className="text-slate-600">Holder</span><span className="text-sm text-slate-900">{selectedRequest.holder_name}</span></div>
              )}
            </div>
            <div className="flex gap-3 justify-center pt-2">
              <Button variant="outline" onClick={() => navigate('/issuer/credentials')}>View Credentials</Button>
              <Button onClick={reset} className="bg-violet-600 hover:bg-violet-700">Issue Another</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}