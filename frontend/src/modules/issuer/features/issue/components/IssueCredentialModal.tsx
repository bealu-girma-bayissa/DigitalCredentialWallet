import { useState } from 'react';
import { useTemplates } from '@/modules/issuer/features/templates/templates.hook';
import { useAuth } from '@/app/providers/AuthProvider';
import { useIssueCredential } from '@/modules/issuer/features/issue/issue.hook';
import { useRequests } from '@/modules/issuer/features/requests/requests.hook';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Loader } from '@/shared/components/Loader';
import { EmptyState } from '@/shared/components/EmptyState';
import { CheckCircle, ArrowRight, ArrowLeft, User, FileText, Inbox, Send, Search, Award, Sparkles } from 'lucide-react';
import { IssuanceForm } from '@/modules/issuer/features/issue/components/IssuanceForm';
import { toast } from 'sonner';

type Step = 'mode' | 'template' | 'request' | 'holder' | 'claims' | 'review' | 'success';
type IssueMode = 'manual' | 'request';

const steps = [
  { id: 'mode', label: 'Mode', icon: FileText },
  { id: 'template', label: 'Template', icon: FileText },
  { id: 'request', label: 'Request', icon: Inbox },
  { id: 'holder', label: 'Holder', icon: User },
  { id: 'claims', label: 'Claims', icon: FileText },
  { id: 'review', label: 'Review', icon: CheckCircle },
];

interface IssueCredentialModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function IssueCredentialModal({ open, onOpenChange }: IssueCredentialModalProps) {
  const { user} = useAuth();
  // Get organization ID - handle "None" string case and try both locations
  const organizationId = user?.organization?.id && String(user.organization.id) !== 'None' 
    ? String(user.organization.id) 
    : user?.organization_id && String(user.organization_id) !== 'None'
    ? String(user.organization_id)
    : undefined;
  
  const { templates, isLoading: templatesLoading } = useTemplates({ organization_id: organizationId, is_active: true });
  const { requests, isLoading: requestsLoading } = useRequests({ status: 'pending' });
  const { isIssuing, issueCredential, reset: resetIssue } = useIssueCredential();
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
    setSearch('');
    resetIssue(); 
  };

  const handleClose = () => {
    reset();
    onOpenChange(false);
  };

  const getVisibleSteps = () => {
    if (!issueMode) return [steps[0]];
    return steps.filter(s => s.id !== 'mode');
  };

  const visibleSteps = getVisibleSteps();
  const currentStepIndex = visibleSteps.findIndex(s => s.id === step);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-white">
        {/* Header */}
        <DialogHeader className="border-b pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-violet-100 rounded-lg">
                <Award className="w-6 h-6 text-violet-600" />
              </div>
              <div>
                <DialogTitle className="text-2xl font-bold text-slate-800">Issue Credential</DialogTitle>
                <DialogDescription className="text-slate-600">Create a new credential</DialogDescription>
              </div>
            </div>
            {step !== 'success' && issueMode && (
              <div className="hidden md:flex items-center gap-2">
                {visibleSteps.map((s, i) => {
                  const Icon = s.icon;
                  const active = step === s.id;
                  const past = currentStepIndex > i;
                  return (
                    <div key={s.id} className="flex items-center">
                      <div className={`h-8 w-8 rounded-lg flex items-center justify-center transition-all ${active ? 'bg-violet-600 text-gray-900 shadow-lg' : past ? 'bg-violet-200 text-violet-700' : 'bg-slate-100 text-gray-500'}`}>
                        <Icon size={16} />
                      </div>
                      {i < visibleSteps.length - 1 && <div className={`w-6 h-0.5 ${past ? 'bg-violet-200' : 'bg-slate-200'}`} />}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </DialogHeader>

        {/* Content */}
        <div className="py-4">
          {/* Step 0: Mode Selection */}
          {step === 'mode' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">Choose Issuance Method</h3>
                <p className="text-sm text-slate-600">Select how you want to issue this credential</p>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div 
                  onClick={() => selectMode('manual')} 
                  className="group p-6 border-2 border-slate-200 rounded-xl cursor-pointer hover:border-violet-400 hover:shadow-lg transition-all bg-white"
                >
                  <div className="p-3 bg-violet-100 rounded-xl w-fit mb-3 group-hover:scale-110 transition-transform">
                    <User size={24} className="text-violet-600" />
                  </div>
                  <h4 className="font-bold text-lg mb-2 text-slate-800">Manual Issuance</h4>
                  <p className="text-sm text-slate-600 mb-4">Issue credential directly by entering holder's national ID</p>
                  <Button className="w-full bg-violet-600 hover:bg-violet-700">
                    Select <ArrowRight size={16} className="ml-2" />
                  </Button>
                </div>
                <div 
                  onClick={() => selectMode('request')} 
                  className="group p-6 border-2 border-slate-200 rounded-xl cursor-pointer hover:border-emerald-400 hover:shadow-lg transition-all bg-white"
                >
                  <div className="p-3 bg-emerald-100 rounded-xl w-fit mb-3 group-hover:scale-110 transition-transform">
                    <Inbox size={24} className="text-emerald-600" />
                  </div>
                  <h4 className="font-bold text-lg mb-2 text-slate-800">From Request</h4>
                  <p className="text-sm text-slate-600 mb-4">Issue credential from a holder's pending request</p>
                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700">
                    Select <ArrowRight size={16} className="ml-2" />
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Step 1: Template */}
          {step === 'template' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">Select Template</h3>
                <p className="text-sm text-slate-600 mb-3">Choose a credential type</p>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <Input 
                    placeholder="Search templates..." 
                    value={search} 
                    onChange={(e) => setSearch(e.target.value)} 
                    className="pl-10 h-10" 
                  />
                </div>
              </div>
              <div className="max-h-[400px] overflow-y-auto space-y-3">
                {templatesLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader />
                  </div>
                ) : !activeTemplates?.length ? (
                  <EmptyState title="No templates" description="Create a template first" />
                ) : (
                  activeTemplates.map((t: any) => (
                    <div 
                      key={t.id} 
                      onClick={() => setTemplate(t)} 
                      className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${
                        template?.id === t.id 
                          ? 'border-violet-400 bg-violet-50 shadow-md' 
                          : 'border-slate-200 hover:border-violet-300 bg-white'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex items-start gap-3 flex-1">
                          <div className={`p-2 rounded-lg ${template?.id === t.id ? 'bg-violet-600' : 'bg-slate-100'}`}>
                            <FileText size={20} className={template?.id === t.id ? 'text-gray-900' : 'text-slate-600'} />
                          </div>
                          <div className="flex-1">
                            <p className="font-bold text-slate-800">{t.name}</p>
                            <p className="text-sm text-slate-600 mt-1">{t.description}</p>
                            <div className="mt-2 flex gap-2">
                              <Badge className="bg-violet-100 text-violet-700 text-xs">v{t.version}</Badge>
                            </div>
                          </div>
                        </div>
                        {template?.id === t.id && (
                          <CheckCircle size={20} className="text-violet-600" />
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div className="flex justify-between pt-4 border-t">
                <Button variant="outline" onClick={back}>
                  <ArrowLeft size={16} className="mr-2" />Back
                </Button>
                <Button onClick={next} disabled={!template} className="bg-violet-600 hover:bg-violet-700">
                  Continue <ArrowRight size={16} className="ml-2" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: Request Selection */}
          {step === 'request' && issueMode === 'request' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">Select Request</h3>
                <p className="text-sm text-slate-600 mb-3">Choose a pending credential request</p>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <Input 
                    placeholder="Search by holder name or ID..." 
                    value={search} 
                    onChange={(e) => setSearch(e.target.value)} 
                    className="pl-10 h-10" 
                  />
                </div>
              </div>
              <div className="max-h-[400px] overflow-y-auto space-y-3">
                {requestsLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader />
                  </div>
                ) : !requests?.length ? (
                  <EmptyState 
                    icon={Inbox} 
                    title="No pending requests" 
                    description="There are no pending credential requests" 
                  />
                ) : (
                  requests.filter((r: any) => 
                    !search || 
                    r.holder_name?.toLowerCase().includes(search.toLowerCase()) ||
                    r.id.toLowerCase().includes(search.toLowerCase())
                  ).map((r: any) => (
                    <div 
                      key={r.id} 
                      onClick={() => setSelectedRequest(r)} 
                      className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${
                        selectedRequest?.id === r.id 
                          ? 'border-emerald-400 bg-emerald-50 shadow-md' 
                          : 'border-slate-200 hover:border-emerald-300 bg-white'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex items-start gap-3 flex-1">
                          <div className={`p-2 rounded-lg ${selectedRequest?.id === r.id ? 'bg-emerald-600' : 'bg-slate-100'}`}>
                            <User size={20} className={selectedRequest?.id === r.id ? 'text-gray-900' : 'text-slate-600'} />
                          </div>
                          <div className="flex-1">
                            <p className="font-bold text-slate-800">{r.holder_name || 'Unknown Holder'}</p>
                            <p className="text-sm text-slate-600 mt-1">{r.credential_type_name}</p>
                            <div className="mt-2 flex gap-2">
                              <Badge className="bg-amber-100 text-amber-700 text-xs">Pending</Badge>
                            </div>
                          </div>
                        </div>
                        {selectedRequest?.id === r.id && (
                          <CheckCircle size={20} className="text-emerald-600" />
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div className="flex justify-between pt-4 border-t">
                <Button variant="outline" onClick={back}>
                  <ArrowLeft size={16} className="mr-2" />Back
                </Button>
                <Button onClick={next} disabled={!selectedRequest} className="bg-emerald-600 hover:bg-emerald-700">
                  Continue <ArrowRight size={16} className="ml-2" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Holder Information */}
          {step === 'holder' && issueMode === 'manual' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">Holder Information</h3>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700">Holder National ID *</Label>
                  <Input 
                    value={holderNationalId} 
                    onChange={(e) => setHolderNationalId(e.target.value)} 
                    placeholder="Enter national ID" 
                    className="h-10"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700">Expiration Date (Optional)</Label>
                  <Input 
                    type="date" 
                    value={expiresAt} 
                    onChange={(e) => setExpiresAt(e.target.value)} 
                    className="h-10"
                  />
                </div>
              </div>
              <div className="flex justify-between pt-4 border-t">
                <Button variant="outline" onClick={back}>
                  <ArrowLeft size={16} className="mr-2" />Back
                </Button>
                <Button onClick={next} className="bg-violet-600 hover:bg-violet-700">
                  Continue <ArrowRight size={16} className="ml-2" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 4: Claims */}
          {step === 'claims' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">Credential Claims</h3>
                <p className="text-sm text-slate-600">Fill in the credential data</p>
              </div>
              <div className="max-h-[400px] overflow-y-auto">
                <IssuanceForm schema={parsedSchema} values={claims} onChange={setClaims} />
              </div>
              <div className="flex justify-between pt-4 border-t">
                <Button variant="outline" onClick={back}>
                  <ArrowLeft size={16} className="mr-2" />Back
                </Button>
                <Button onClick={next} className="bg-violet-600 hover:bg-violet-700">
                  Continue <ArrowRight size={16} className="ml-2" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 5: Review */}
          {step === 'review' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">Review & Confirm</h3>
                <p className="text-sm text-slate-600">Verify all information before issuing</p>
              </div>
              <div className="space-y-4">
                <div className="p-4 bg-violet-50 rounded-xl border border-violet-200">
                  <h4 className="font-bold text-slate-800 mb-3">Summary</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Template:</span>
                      <span className="font-semibold text-slate-800">{template?.name}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Mode:</span>
                      <span className="font-semibold text-slate-800 capitalize">{issueMode}</span>
                    </div>
                    {issueMode === 'manual' && holderNationalId && (
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-600">Holder ID:</span>
                        <span className="font-semibold text-slate-800">{holderNationalId}</span>
                      </div>
                    )}
                    {issueMode === 'request' && selectedRequest && (
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-600">Request From:</span>
                        <span className="font-semibold text-slate-800">{selectedRequest.holder_name || 'Unknown'}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl max-h-[300px] overflow-y-auto">
                  <h4 className="font-bold text-slate-800 mb-3">Claims</h4>
                  <div className="space-y-2">
                    {Object.entries(claims).map(([key, value]) => (
                      <div key={key} className="flex justify-between p-2 bg-white rounded-lg text-sm">
                        <span className="text-slate-600 font-medium">{key}:</span>
                        <span className="text-slate-800">{String(value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex justify-between pt-4 border-t">
                <Button variant="outline" onClick={back}>
                  <ArrowLeft size={16} className="mr-2" />Back
                </Button>
                <Button onClick={submit} disabled={isIssuing} className="bg-emerald-600 hover:bg-emerald-700">
                  {isIssuing ? 'Issuing...' : (
                    <>
                      <Send size={16} className="mr-2" />
                      Issue Credential
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* Success Step */}
          {step === 'success' && (
            <div className="text-center py-8">
              <div className="inline-flex p-4 bg-emerald-100 rounded-full mb-4">
                <Sparkles size={48} className="text-emerald-600" />
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-2">Credential Issued Successfully!</h3>
              <p className="text-slate-600 mb-6">The credential has been created and is now available</p>
              <div className="flex gap-3 justify-center">
                <Button onClick={reset} className="bg-emerald-600 hover:bg-emerald-700">
                  Issue Another
                </Button>
                <Button onClick={handleClose} variant="outline">
                  Close
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
