import React, { useState, useEffect } from 'react';
import { useTemplates } from '@/modules/issuer/features/templates/templates.hook';
import { useRequests } from '@/modules/issuer/features/requests/requests.hook';
import { useAuth } from '@/app/providers/AuthProvider';
import { issueApi } from '@/modules/issuer/features/issue/issue.api';
import { CredentialRequest } from '@/modules/issuer/features/requests/requests.types';
import { IssuanceForm } from '@/modules/issuer/features/issue/components/IssuanceForm';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Check, ChevronRight, ChevronLeft, FileText, CheckCircle2, AlertTriangle, ShieldCheck, UserCheck, Fingerprint } from 'lucide-react';
import { toast } from 'sonner';
import { baseClient } from '@/core/api/baseClient';

interface FulfillRequestModalProps {
  request: CredentialRequest | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

type Step = 'template' | 'claims' | 'review' | 'success';

export const FulfillRequestModal: React.FC<FulfillRequestModalProps> = ({
  request,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { user } = useAuth();
  const { templates, isLoading: isLoadingTemplates } = useTemplates();
  const { approveRequest } = useRequests();
  
  const [currentStep, setCurrentStep] = useState<Step>('template');
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [claims, setClaims] = useState<Record<string, any>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [issuanceResult, setIssuanceResult] = useState<any>(null);
  const [nationalId, setNationalId] = useState('');
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [holderProfile, setHolderProfile] = useState<any>(null);

  // Initialize claims from request data when transitioning to 'claims' step
  useEffect(() => {
    if (currentStep === 'claims' && request) {
      // Pre-fill claims with identity_claims + additional_claims + submitted_data from request
      const prefillData: Record<string, any> = {
        ...(request.identity_claims || {}),
        ...(request.additional_claims || {}),
        ...(request.submitted_data || {}),
      };
      setClaims(prefillData);
    }
  }, [currentStep, request]);

  // Look up holder by national ID from HolderIdentity model
  const handleNationalIdLookup = async () => {
    const fin = nationalId.trim();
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
        user_id: data.id,
      };
      
      setHolderProfile(profile);
      toast.success(`Found holder: ${profile.full_name}`);
      
      // Auto-fill claims from the holder profile
      if (selectedTemplate) {
        const autoFilled: Record<string, any> = {
          full_name: profile.full_name,
          fin: profile.fin,
          gender: profile.gender,
          dob: profile.dob,
          address: profile.address,
          phone: profile.phone,
        };
        setClaims(autoFilled);
      }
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

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setCurrentStep('template');
      setSelectedTemplate(null);
      setClaims({});
      setIssuanceResult(null);
      setNationalId('');
      setHolderProfile(null);
    }
  }, [isOpen]);

  if (!request) return null;

  const requestCredentialTypeId = request.credential_type && typeof request.credential_type === 'object'
    ? request.credential_type.id
    : request.credential_type;

  // Filter templates by request's credential type safely
  const activeTemplates = Array.isArray(templates) 
    ? templates.filter(t => {
        if (!t.is_active) return false;
        const templateTypeId = t.credential_type_id || t.type_id || (t.credential_type ? (typeof t.credential_type === 'object' ? (t.credential_type as any).id : t.credential_type) : undefined);
        return templateTypeId === requestCredentialTypeId;
      })
    : [];

  const handleNext = () => {
    if (currentStep === 'template' && selectedTemplate) {
      setCurrentStep('claims');
    } else if (currentStep === 'claims') {
      setCurrentStep('review');
    }
  };

  const handleBack = () => {
    if (currentStep === 'claims') setCurrentStep('template');
    if (currentStep === 'review') setCurrentStep('claims');
  };

  const handleFinalize = async () => {
    setIsProcessing(true);
    try {
      // Issue the credential for the request (this will mark the request as issued)
      const payload: any = {
        organization_id: selectedTemplate?.organization_id || selectedTemplate?.organization?.id || (user?.organization_id ? String(user.organization_id) : undefined),
        credential_type_id: selectedTemplate?.credential_type_id || selectedTemplate?.credential_type?.id || selectedTemplate?.type_id || requestCredentialTypeId,
        template_id: selectedTemplate?.id,
        request_id: request.id,
        credential_data: claims,
        holder_national_id: holderProfile?.fin || nationalId || undefined,
      };
      
      const defaultExpiry = new Date();
      defaultExpiry.setFullYear(defaultExpiry.getFullYear() + 10);
      payload.expires_at = defaultExpiry.toISOString();

      const result = await issueApi.issueCredential(payload);
      setIssuanceResult(result);
      setCurrentStep('success');
      toast.success('Credential issued successfully');
    } catch (error: any) {
      let errorMessage = error.response?.data?.detail || error.message || 'Issuance failed';
      if (error.response?.status === 400 && typeof error.response?.data === 'object') {
        const errorData = error.response.data;
        console.error("400 Bad Request Payload Data: ", errorData);
        if (errorData.non_field_errors) {
            errorMessage = Array.isArray(errorData.non_field_errors) ? errorData.non_field_errors.join(', ') : errorData.non_field_errors;
        } else if (Object.keys(errorData).length > 0 && !errorData.detail) {
            errorMessage = Object.entries(errorData)
                .map(([field, errors]) => `${field}: ${Array.isArray(errors) ? errors.join(', ') : errors}`)
                .join(' | ');
        }
      }
      toast.error(errorMessage);
      console.error('Issuance error:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const renderStepIndicator = () => (
    <div className="flex items-center justify-center p-4 border-b bg-gray-50/50">
      <div className="flex items-center gap-2">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${currentStep === 'template' ? 'bg-[#009A44] text-gray-900' : 'bg-gray-200 text-gray-500'}`}>1</div>
        <div className="h-px w-8 bg-gray-200" />
        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${currentStep === 'claims' ? 'bg-[#009A44] text-gray-900' : 'bg-gray-200 text-gray-500'}`}>2</div>
        <div className="h-px w-8 bg-gray-200" />
        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${currentStep === 'review' ? 'bg-[#009A44] text-gray-900' : 'bg-gray-200 text-gray-500'}`}>3</div>
      </div>
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col p-0 border-none shadow-2xl">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-[#009A44]" />
            Fulfill Credential Request
          </DialogTitle>
          <DialogDescription>
            Approving and issuing credential for {request.holder_name || request.holder_id}
          </DialogDescription>
        </DialogHeader>

        {currentStep !== 'success' && renderStepIndicator()}

        <div className="flex-1 overflow-y-auto p-6">
          {currentStep === 'template' && (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg flex items-start gap-3 mb-6">
                <FileText className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-blue-900">Step 1: Select Template</h4>
                  <p className="text-xs text-blue-700">Choose the official rendering template for this {request.credential_type?.name || 'credential'} credential.</p>
                </div>
              </div>

              {/* National ID Lookup */}
              <div className="bg-gray-50 border border-gray-200 p-4 rounded-lg mb-4">
                <Label className="text-xs font-bold text-gray-700 flex items-center gap-2 mb-2">
                  <Fingerprint className="w-4 h-4 text-indigo-500" />
                  Look Up Holder by National ID
                </Label>
                <div className="flex gap-2">
                  <Input
                    value={nationalId}
                    onChange={(e) => setNationalId(e.target.value)}
                    placeholder="Enter National ID (e.g. 123456789012)"
                    className="flex-1"
                  />
                  <Button
                    onClick={handleNationalIdLookup}
                    disabled={isLookingUp || !nationalId.trim()}
                    variant="outline"
                    className="shrink-0"
                  >
                    <UserCheck className="w-4 h-4 mr-2" />
                    {isLookingUp ? 'Searching...' : 'Look Up'}
                  </Button>
                </div>
                {holderProfile && (
                  <div className="mt-3 p-3 bg-green-50 border border-green-100 rounded-lg">
                    <p className="text-sm font-bold text-green-800">{holderProfile.full_name}</p>
                    <p className="text-xs text-green-700">FIN: {holderProfile.fin} | DOB: {holderProfile.dob}</p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeTemplates.map((template) => (
                  <div
                    key={template.id}
                    onClick={() => setSelectedTemplate(template)}
                    className={`p-4 rounded-xl border-2 transition-all cursor-pointer hover:border-[#009A44]/50 ${selectedTemplate?.id === template.id ? 'border-[#009A44] bg-[#009A44]/5' : 'border-gray-100'}`}
                  >
                    <div className="flex justify-between items-start">
                      <p className="font-bold">{template.name}</p>
                      {selectedTemplate?.id === template.id && <CheckCircle2 className="h-5 w-5 text-[#009A44]" />}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{template.description}</p>
                    <div className="mt-4">
                      <Badge variant="outline" className="text-[10px]">{template.version}</Badge>
                    </div>
                  </div>
                ))}
              </div>

              {activeTemplates.length === 0 && (
                <div className="text-center py-12 border-2 border-dashed rounded-xl">
                  <AlertTriangle className="h-8 w-8 text-amber-500 mx-auto mb-2" />
                  <p className="text-sm font-medium">No active templates found</p>
                  <p className="text-xs text-gray-500">Please create an active template for this credential type first.</p>
                </div>
              )}
            </div>
          )}

          {currentStep === 'claims' && selectedTemplate && (
            <div className="space-y-6">
              <div className="bg-green-50 border border-green-100 p-4 rounded-lg flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-[#009A44] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-[#008239]">Step 2: Verify & Edit Claims</h4>
                  <p className="text-xs text-[#008239]">
                    {holderProfile 
                      ? 'Data was auto-filled from National ID lookup. Verify accuracy before final issuance.'
                      : 'Data has been pre-filled from the holder\'s request. Please verify accuracy before final issuance.'}
                  </p>
                </div>
              </div>

              <IssuanceForm
                schema={selectedTemplate.schema_data || selectedTemplate.schema || { properties: {}, required: [] }}
                values={claims}
                onChange={setClaims}
              />
            </div>
          )}

          {currentStep === 'review' && (
            <div className="space-y-6">
              <div className="bg-amber-50 border border-amber-100 p-4 rounded-lg flex items-start gap-3">
                <ShieldCheck className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-amber-900">Step 3: Final Forensic Review</h4>
                  <p className="text-xs text-amber-800">Review all data. Approval and issuance are legally binding cryptographic operations.</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <Card>
                  <CardContent className="pt-6 space-y-4">
                    <div>
                      <Label className="text-[10px] uppercase text-gray-400">Template</Label>
                      <p className="font-bold text-sm">{selectedTemplate?.name}</p>
                    </div>
                    <div>
                      <Label className="text-[10px] uppercase text-gray-400">Recipient</Label>
                      <p className="font-bold text-sm">{request.holder_name || holderProfile?.full_name || 'Holder'}</p>
                      {holderProfile && <p className="text-xs text-gray-500">National ID: {holderProfile.fin}</p>}
                      <p className="text-[10px] font-mono text-gray-500 truncate">{request.holder_id}</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6 space-y-4">
                    <div>
                      <Label className="text-[10px] uppercase text-gray-400">Request ID</Label>
                      <p className="font-mono text-[10px]">{request.id}</p>
                    </div>
                    <div>
                      <Label className="text-[10px] uppercase text-gray-400">Issuing Institution</Label>
                      <p className="font-bold text-sm">Registry Authorized Portal</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="border rounded-xl p-4 space-y-3 bg-gray-50/50">
                <Label className="font-bold text-sm flex items-center gap-2 mb-2">
                  <FileText className="h-4 w-4" />
                  Claims to be Signed
                </Label>
                <div className="grid grid-cols-2 gap-y-3 gap-x-6">
                  {Object.entries(claims || {}).map(([key, value]) => (
                    <div key={key}>
                      <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">{key.replace(/_/g, ' ')}</span>
                      <p className="text-sm font-medium">{String(value)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {currentStep === 'success' && issuanceResult && (
            <div className="text-center py-12 space-y-6">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="h-10 w-10 text-[#009A44]" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900">Request Fulfilled!</h3>
                <p className="text-gray-500 mt-2">The credential has been successfully approved, issued, and anchored to the registry.</p>
              </div>
              
              <Card className="max-w-sm mx-auto bg-gray-50/50">
                <CardContent className="pt-6 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400 font-bold uppercase">Credential ID</span>
                    <span className="font-mono text-[#009A44]">{issuanceResult.credential_id?.slice(0, 12)}...</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400 font-bold uppercase">Status</span>
                    <Badge className="bg-[#009A44]">ACTIVE</Badge>
                  </div>
                </CardContent>
              </Card>

              <div className="pt-6">
                <Button className="w-full bg-[#009A44] hover:bg-[#008239]" onClick={() => { onSuccess(); onClose(); }}>
                  Return to Queue
                </Button>
              </div>
            </div>
          )}
        </div>

        {currentStep !== 'success' && (
          <DialogFooter className="p-6 bg-gray-50 border-t flex flex-row justify-between sm:justify-between items-center sm:space-x-0">
            <div>
              {currentStep !== 'template' && (
                <Button variant="ghost" onClick={handleBack} disabled={isProcessing}>
                  <ChevronLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
              )}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={onClose} disabled={isProcessing}>
                Cancel
              </Button>
              {currentStep !== 'review' ? (
                <Button 
                  className="bg-[#009A44] hover:bg-[#008239]" 
                  onClick={handleNext} 
                  disabled={currentStep === 'template' && !selectedTemplate}
                >
                  Next Step
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button 
                  className="bg-[#009A44] hover:bg-[#008239]" 
                  onClick={handleFinalize} 
                  disabled={isProcessing}
                >
                  {isProcessing ? 'Processing Approval...' : 'Confirm Approval & Issue'}
                  <ShieldCheck className="ml-2 h-4 w-4" />
                </Button>
              )}
            </div>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
};