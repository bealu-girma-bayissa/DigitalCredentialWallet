import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  useOrganizationTypes,
  useOrganizationsByType,
  useCredentialTypesByOrganization,
  useCreateCredentialRequest,
} from '@/modules/holder';
import { useToast } from '@/components/ui/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { ArrowRight, Building2, CheckCircle2, FileText, Plus } from 'lucide-react';
import type { CredentialRequestPayload } from '@/modules/holder';

type Step = 'select' | 'orgType' | 'org' | 'credType' | 'success';

export const RequestCredentialPageNew: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = React.useState<Step>('select');
  const [selectedOrgType, setSelectedOrgType] = React.useState<string>();
  const [selectedOrg, setSelectedOrg] = React.useState<string>();
  const [selectedCredType, setSelectedCredType] = React.useState<string>();

  const { data: orgTypes = [], isLoading: isLoadingTypes } = useOrganizationTypes();
  const { data: organizations = [], isLoading: isLoadingOrgs } = useOrganizationsByType(selectedOrgType);
  const { data: credentialTypes = [], isLoading: isLoadingCredTypes } = useCredentialTypesByOrganization(selectedOrg);
  const { mutate: createRequest, isPending: isSubmitting } = useCreateCredentialRequest();

  const selectedOrgTypeData = orgTypes.find(t => t.id === selectedOrgType);
  const selectedOrgData = organizations.find(o => o.id === selectedOrg);

  const handleSubmit = () => {
    if (!selectedOrgType || !selectedOrg || !selectedCredType) {
      toast({
        title: 'Error',
        description: 'Please complete all selections',
        variant: 'destructive',
      });
      return;
    }

    const payload: CredentialRequestPayload = {
      organization_id: selectedOrg,
      credential_type_id: selectedCredType,
      submission_method: 'holder',
      additional_claims: {},
    };

    createRequest(payload, {
      onSuccess: () => {
        setStep('success');
        setTimeout(() => navigate('/holder/credentials'), 2000);
      },
      onError: (err: any) => {
        toast({
          title: 'Error',
          description: err.message || 'Failed to submit request',
          variant: 'destructive',
        });
      },
    });
  };

  const handleReset = () => {
    setStep('select');
    setSelectedOrgType(undefined);
    setSelectedOrg(undefined);
    setSelectedCredType(undefined);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-slate-900">Request Credential</h1>
          <p className="text-slate-600">Select an institution and credential type to submit your request.</p>
        </div>

        {/* Intro Card */}
        {step === 'select' && (
          <Card className="border-2 border-indigo-100 bg-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-900">
                <Plus className="w-5 h-5 text-indigo-600" />
                Start New Request
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-slate-600">
                Choose the issuing organization and credential type. Your request will be reviewed by the institution.
              </p>
              <Button
                onClick={() => setStep('orgType')}
                className="bg-indigo-600 hover:bg-indigo-700 gap-2"
              >
                Begin Request
                <ArrowRight className="w-4 h-4" />
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step 1: Organization Type */}
        <Dialog open={step === 'orgType'} onOpenChange={(open) => !open && handleReset()}>
          <DialogContent className="max-w-2xl bg-white">
            <DialogHeader>
              <DialogTitle className="text-slate-900">Select Organization Type</DialogTitle>
              <DialogDescription className="text-slate-600">Choose the sector of the issuing institution</DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4 py-4">
              {isLoadingTypes ? (
                <div className="col-span-2 text-center text-slate-500">Loading...</div>
              ) : (
                orgTypes.map(type => (
                  <div
                    key={type.id}
                    onClick={() => {
                      setSelectedOrgType(type.id);
                      setStep('org');
                    }}
                    className="p-4 border-2 border-slate-200 rounded-lg cursor-pointer hover:border-indigo-300 hover:bg-indigo-50 transition-all bg-white"
                  >
                    <div className="flex items-center gap-3">
                      <Building2 size={24} className="text-indigo-600" />
                      <div>
                        <p className="font-semibold text-slate-900">{type.name}</p>
                        <p className="text-xs text-slate-600">{type.description}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Step 2: Organization */}
        <Dialog open={step === 'org'} onOpenChange={(open) => !open && setStep('orgType')}>
          <DialogContent className="max-w-2xl bg-white">
            <DialogHeader>
              <DialogTitle className="text-slate-900">Select Organization</DialogTitle>
              <DialogDescription className="text-slate-600">
                Choose from {selectedOrgTypeData?.name || ''} institutions
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
              {isLoadingOrgs ? (
                <div className="col-span-2 text-center text-slate-500">Loading...</div>
              ) : organizations.length === 0 ? (
                <div className="col-span-2 text-center text-slate-500">No organizations available</div>
              ) : (
                organizations.map(org => (
                  <div
                    key={org.id}
                    onClick={() => {
                      setSelectedOrg(org.id);
                      setStep('credType');
                    }}
                    className="p-4 border-2 border-slate-200 rounded-lg cursor-pointer hover:border-indigo-300 hover:bg-indigo-50 transition-all bg-white"
                  >
                    <p className="font-semibold text-slate-900">{org.name}</p>
                  </div>
                ))
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setStep('orgType')}>Back</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Step 3: Credential Type */}
        <Dialog open={step === 'credType'} onOpenChange={(open) => !open && setStep('org')}>
          <DialogContent className="max-w-2xl bg-white">
            <DialogHeader>
              <DialogTitle className="text-slate-900">Select Credential Type</DialogTitle>
              <DialogDescription className="text-slate-600">
                Choose the credential to request from {selectedOrgData?.name}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3 py-4">
              {isLoadingCredTypes ? (
                <div className="text-center text-slate-500">Loading...</div>
              ) : credentialTypes.length === 0 ? (
                <div className="text-center text-slate-500">No credential types available</div>
              ) : (
                credentialTypes.map(credType => (
                  <div
                    key={credType.id}
                    onClick={() => setSelectedCredType(credType.id)}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all bg-white ${
                      selectedCredType === credType.id
                        ? 'border-indigo-300 bg-indigo-50'
                        : 'border-slate-200 hover:border-indigo-300 hover:bg-indigo-50'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <FileText size={24} className="text-indigo-600 mt-1" />
                      <div className="flex-1">
                        <p className="font-semibold text-slate-900">{credType.name}</p>
                        <p className="text-xs text-slate-600 mt-1">{credType.description}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setStep('org')}>Back</Button>
              <Button
                onClick={handleSubmit}
                disabled={!selectedCredType || isSubmitting}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Request'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Success */}
        <Dialog open={step === 'success'} onOpenChange={() => {}}>
          <DialogContent className="max-w-md text-center bg-white">
            <div className="py-12 space-y-6">
              <div className="h-20 w-20 rounded-full bg-indigo-100 flex items-center justify-center mx-auto">
                <CheckCircle2 size={40} className="text-indigo-600" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-slate-900">Request Submitted!</h3>
                <p className="text-slate-600">Redirecting to your credentials...</p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default RequestCredentialPageNew;
