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
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import {
  Check,
  ChevronRight,
  ChevronLeft,
  FileText,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Info,
} from 'lucide-react';
import { toast } from 'sonner';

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

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setCurrentStep('template');
      setSelectedTemplate(null);
      setClaims({});
      setIssuanceResult(null);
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

  // Build requester details from request data
  const requesterInfo = React.useMemo(() => {
    if (!request) return null;
    const identityClaims = request.identity_claims || {};
    const additionalClaims = request.additional_claims || {};
    const submittedData = request.submitted_data || {};
    
    return {
      name: request.holder_name || identityClaims.full_name || identityClaims.name || submittedData.full_name || submittedData.name || 'Unknown Holder',
      email: identityClaims.email || submittedData.email || '',
      phone: identityClaims.phone || identityClaims.phone_number || submittedData.phone || '',
      address: identityClaims.address || submittedData.address || '',
      dob: identityClaims.dob || identityClaims.date_of_birth || submittedData.dob || '',
      nationalId: identityClaims.national_id || identityClaims.fin || submittedData.national_id || submittedData.fin || '',
    };
  }, [request]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col p-0 border-none shadow-2xl">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-[#009A44]" />
            Fulfill Credential Request
          </DialogTitle>
          <DialogDescription>
            Approving and issuing credential for {requesterInfo?.name}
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

              {/* Requester Details - Displayed from request data (no National ID lookup needed) */}
              {requesterInfo && (
                <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-lg mb-4">
                  <Label className="text-xs font-bold text-indigo-700 flex items-center gap-2 mb-3">
                    <User className="w-4 h-4 text-indigo-500" />
                    Requester Details
                  </Label>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2">
                      <User className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span className="text-xs text-indigo-800">
                        <span className="font-semibold">Name:</span> {requesterInfo.name}
                      </span>
                    </div>
                    {requesterInfo.email && (
                      <div className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <span className="text-xs text-indigo-800">
                          <span className="font-semibold">Email:</span> {requesterInfo.email}
                        </span>
                      </div>
                    )}
                    {requesterInfo.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <span className="text-xs text-indigo-800">
                          <span className="font-semibold">Phone:</span> {requesterInfo.phone}
                        </span>
                      </div>
                    )}
                    {requesterInfo.nationalId && (
                      <div className="flex items-center gap-2">
                        <Info className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <span className="text-xs text-indigo-800">
                          <span className="font-semibold">National ID:</span> {requesterInfo.nationalId}
                        </span>
                      </div>
                    )}
                    {requesterInfo.dob && (
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <span className="text-xs text-indigo-800">
                          <span className="font-semibold">DOB:</span> {requesterInfo.dob}
                        </span>
                      </div>
                    )}
                    {requesterInfo.address && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <span className="text-xs text-indigo-800">
                          <span className="font-semibold">Address:</span> {requesterInfo.address}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Template Selection */}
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
                    {/* Show template schema fields preview */}
                    {template.schema_data?.properties && (
                      <div className="mt-3 flex flex-wrap gap-1">
                        {Object.keys(template.schema_data.properties).slice(0, 4).map((fieldName) => (
                          <Badge key={fieldName} variant="secondary" className="text-[9px] px-1.5 py-0">
                            {fieldName.replace(/_/g, ' ')}
                          </Badge>
                        ))}
                        {Object.keys(template.schema_data.properties).length > 4 && (
                          <Badge variant="outline" className="text-[9px] px-1.5 py-0">
                            +{Object.keys(template.schema_data.properties).length - 4} more
                          </Badge>
                        )}
                      </div>
                    )}
                    <div className="mt-2">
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
                    Data has been pre-filled from the holder's request. Verify all fields below and edit if needed before final issuance.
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
                      <p className="font-bold text-sm">{requesterInfo?.name}</p>
                      {requesterInfo?.nationalId && (
                        <p className="text-xs text-gray-500">National ID: {requesterInfo.nationalId}</p>
                      )}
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