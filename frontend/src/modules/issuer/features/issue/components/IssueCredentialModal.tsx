import { useState, useEffect } from 'react';
import { useTemplates } from '@/modules/issuer/features/templates/templates.hook';
import { templatesApi } from '@/modules/issuer/features/templates/templates.api';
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
import { CheckCircle, ArrowRight, ArrowLeft, User, FileText, Inbox, Send, Search, Award, Sparkles, Fingerprint, UserCheck } from 'lucide-react';
import { IssuanceForm } from '@/modules/issuer/features/issue/components/IssuanceForm';
import { toast } from 'sonner';
import { baseClient } from '@/core/api/baseClient';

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
  const [templateFields, setTemplateFields] = useState<any[] | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [holderNationalId, setHolderNationalId] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [claims, setClaims] = useState<Record<string, any>>({});
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [holderProfile, setHolderProfile] = useState<any>(null);

  const activeTemplates = templates?.filter((t: any) => t.is_active && (!search || t.name.toLowerCase().includes(search.toLowerCase())));

  // Fetch fields for selected template dynamically
  useEffect(() => {
    if (template?.id) {
      templatesApi.getFields(template.id)
        .then((fields) => {
          if (Array.isArray(fields) && fields.length > 0) {
            setTemplateFields(fields);
          } else {
            setTemplateFields(null);
          }
        })
        .catch((err) => {
          console.error("Failed to load template fields, falling back to schema properties:", err);
          setTemplateFields(null);
        });
    } else {
      setTemplateFields(null);
    }
  }, [template]);

  let parsedSchema = template?.schema_json || template?.schema_data || template?.schema;
  if (typeof parsedSchema === 'string') {
    try { parsedSchema = JSON.parse(parsedSchema); } catch (e) { parsedSchema = {}; }
  }
  if (parsedSchema && templateFields && templateFields.length > 0) {
    parsedSchema = {
      ...parsedSchema,
      fields: templateFields
    };
  }

  // Look up holder by national ID from HolderIdentity model
  const handleNationalIdLookup = async () => {
    const fin = holderNationalId.trim();
    if (!fin) {
      toast.error('Please enter a National ID');
      return;
    }
    setIsLookingUp(true);
    try {
      const response = await baseClient.get(`/credentials/issuer/holder-lookup/?national_id=${encodeURIComponent(fin)}`);
      const data = response.data;
      if (!data || data.error) {
        toast.error('Holder not found for this National ID');
        setHolderProfile(null);
        return;
      }
      
      const identity = data.identity || {};
      const profile = {
        id: data.id,
        full_name: identity.full_name || data.username,
        fin: data.national_id,
        gender: identity.gender,
        dob: identity.dob,
        address: identity.address,
        phone: data.phone_number,
        photo: identity.photo,
        email: data.email,
        user_id: data.id,
      };
      
      setHolderProfile(profile);
      toast.success(`Found holder: ${profile.full_name}`);
    } catch (error: any) {
      if (error.response?.status === 404) {
        toast.error('Holder not found for this National ID');
      } else {
        toast.error('Failed to look up National ID');
      }
      setHolderProfile(null);
    } finally {
      setIsLookingUp(false);
    }
  };

  // Auto-fill claims when step changes to 'claims'
  useEffect(() => {
    if (step === 'claims') {
      const autoFilled: Record<string, any> = {};

      // 1. Fill with holder info
      if (issueMode === 'manual' && holderProfile) {
        autoFilled.full_name = holderProfile.full_name;
        autoFilled.name = holderProfile.full_name;
        autoFilled.holder_name = holderProfile.full_name;
        
        autoFilled.national_id = holderProfile.fin;
        autoFilled.fin = holderProfile.fin;
        
        autoFilled.gender = holderProfile.gender;
        autoFilled.dob = holderProfile.dob;
        autoFilled.birth_date = holderProfile.dob;
        autoFilled.date_of_birth = holderProfile.dob;
        
        autoFilled.address = holderProfile.address;
        autoFilled.phone = holderProfile.phone;
        autoFilled.phone_number = holderProfile.phone;
        autoFilled.email = holderProfile.email;
      } else if (issueMode === 'request' && selectedRequest) {
        // Pre-fill claims with identity_claims + additional_claims + submitted_data from request
        const requestData = {
          ...(selectedRequest.identity_claims || {}),
          ...(selectedRequest.additional_claims || {}),
          ...(selectedRequest.submitted_data || {}),
        };
        Object.assign(autoFilled, requestData);

        // Standardise key names if not present
        if (selectedRequest.holder_name) {
          if (!autoFilled.full_name) autoFilled.full_name = selectedRequest.holder_name;
          if (!autoFilled.name) autoFilled.name = selectedRequest.holder_name;
          if (!autoFilled.holder_name) autoFilled.holder_name = selectedRequest.holder_name;
        }
        if (selectedRequest.holder_national_id) {
          if (!autoFilled.national_id) autoFilled.national_id = selectedRequest.holder_national_id;
          if (!autoFilled.fin) autoFilled.fin = selectedRequest.holder_national_id;
        }
      }

      // 2. Fill with issuer organization info
      if (user?.organization) {
        autoFilled.issuer = user.organization.name;
        autoFilled.issuer_name = user.organization.name;
        autoFilled.organization = user.organization.name;
        autoFilled.organization_name = user.organization.name;
        autoFilled.issuer_did = (user.organization as any).did || (user.organization as any).organization_did || '';
      }

      // 3. Fill with system info
      autoFilled.issue_date = new Date().toISOString().split('T')[0];
      autoFilled.issued_at = new Date().toISOString().split('T')[0];

      // 4. Fill from template fields or schema default values where claims are empty
      if (templateFields && templateFields.length > 0) {
        templateFields.forEach((field: any) => {
          const key = field.field_name || field.name;
          const matchedKey = Object.keys(autoFilled).find(
            (k) => k.toLowerCase().replace(/[^a-z0-9]/g, '') === key.toLowerCase().replace(/[^a-z0-9]/g, '')
          );

          if (matchedKey) {
            if (key !== matchedKey) {
              autoFilled[key] = autoFilled[matchedKey];
            }
          } else if (field.default_value !== undefined) {
            autoFilled[key] = field.default_value;
          } else if (autoFilled[key] === undefined) {
            autoFilled[key] = '';
          }
        });
      } else {
        const properties = parsedSchema?.properties || {};
        Object.keys(properties).forEach((key) => {
          const prop = properties[key];
          
          // If claims key matches case-insensitively or with normalized name, set it
          const matchedKey = Object.keys(autoFilled).find(
            (k) => k.toLowerCase().replace(/[^a-z0-9]/g, '') === key.toLowerCase().replace(/[^a-z0-9]/g, '')
          );

          if (matchedKey) {
            // If we had a matched key, assign it to the correct schema property key
            if (key !== matchedKey) {
              autoFilled[key] = autoFilled[matchedKey];
            }
          } else if (prop.default !== undefined) {
            autoFilled[key] = prop.default;
          } else if (autoFilled[key] === undefined) {
            autoFilled[key] = '';
          }
        });
      }

      setClaims(autoFilled);
    }
  }, [step, issueMode, holderProfile, selectedRequest, user, parsedSchema, templateFields]);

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
      if (!holderProfile) return toast.error('Please verify the National ID before proceeding');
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
      if (template?.id) {
        payload.template_id = template.id;
      }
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
    setHolderProfile(null);
    setIsLookingUp(false);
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
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">Holder Information</h3>
                <p className="text-sm text-slate-600">Enter and verify the holder's National ID before proceeding.</p>
              </div>
              <div className="space-y-4 bg-slate-50 p-6 rounded-xl border border-slate-200">
                <div className="flex gap-3 items-end">
                  <div className="flex-1 space-y-2">
                    <Label className="text-sm font-semibold text-slate-700">Holder National ID *</Label>
                    <div className="relative">
                      <Fingerprint className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <Input 
                        value={holderNationalId} 
                        onChange={(e) => setHolderNationalId(e.target.value)} 
                        placeholder="e.g. 587302914653" 
                        className="pl-10 h-11 bg-white border-slate-200 focus:border-violet-500 font-mono text-base tracking-wider"
                      />
                    </div>
                  </div>
                  <Button 
                    type="button" 
                    onClick={handleNationalIdLookup}
                    disabled={isLookingUp}
                    className="bg-violet-600 hover:bg-violet-700 h-11 px-6 shadow-md transition-all flex items-center gap-2"
                  >
                    {isLookingUp ? 'Verifying...' : (
                      <>
                        <Search size={16} />
                        Verify ID
                      </>
                    )}
                  </Button>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700">Expiration Date (Optional)</Label>
                  <Input 
                    type="date" 
                    value={expiresAt} 
                    onChange={(e) => setExpiresAt(e.target.value)} 
                    className="h-11 bg-white border-slate-200 focus:border-violet-500"
                  />
                </div>
              </div>

              {/* Verified Holder Profile Display */}
              {holderProfile ? (
                <div className="p-5 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                    <UserCheck size={18} />
                    Verified Holder Found
                  </div>
                  <div className="flex items-start gap-4">
                    {holderProfile.photo && holderProfile.photo !== 'FACE_FETCHED_FROM_NID' ? (
                      <img 
                        src={holderProfile.photo} 
                        alt="Holder Photo" 
                        className="w-16 h-16 rounded-lg object-cover border-2 border-emerald-200 shadow-sm"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-lg bg-emerald-100 border-2 border-emerald-200 flex items-center justify-center text-emerald-700">
                        <User size={32} />
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-x-6 gap-y-2 flex-1 text-sm">
                      <div>
                        <span className="text-slate-500 block text-xs font-semibold">Full Name</span>
                        <span className="font-semibold text-slate-800">{holderProfile.full_name}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-xs font-semibold">National ID</span>
                        <span className="font-semibold text-slate-800 font-mono">{holderProfile.fin}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-xs font-semibold">Gender / DOB</span>
                        <span className="font-semibold text-slate-800">
                          {holderProfile.gender === 'M' ? 'Male' : holderProfile.gender === 'F' ? 'Female' : holderProfile.gender || 'N/A'} — {holderProfile.dob || 'N/A'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-xs font-semibold">Phone Number</span>
                        <span className="font-semibold text-slate-800">{holderProfile.phone || 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 border border-dashed border-slate-300 rounded-xl flex items-center justify-center bg-slate-50/50 text-slate-500 text-sm">
                  Please verify the Holder National ID to fetch profile data.
                </div>
              )}

              <div className="flex justify-between pt-4 border-t">
                <Button variant="outline" onClick={back}>
                  <ArrowLeft size={16} className="mr-2" />Back
                </Button>
                <Button 
                  onClick={next} 
                  disabled={!holderProfile} 
                  className="bg-violet-600 hover:bg-violet-700 shadow-md"
                >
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
