import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CredentialRequestForm } from '@/modules/holder/features/credential-requests/components';
import {
  useOrganizationTypes,
  useOrganizationsByType,
  useCredentialTypesByOrganization,
  useCreateCredentialRequest
} from '@/modules/holder/features/credential-requests/credential-requests.hook';
import { ArrowLeft, PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const RequestCredentialPage: React.FC = () => {
  const navigate = useNavigate();

  const [selectedOrgType, setSelectedOrgType] = useState<string>('');
  const [selectedOrg, setSelectedOrg] = useState<string>('');
  const [selectedCredType, setSelectedCredType] = useState<string>('');

  const { data: orgTypesResponse, isLoading: isLoadingTypes } = useOrganizationTypes();
  const { data: orgsResponse, isLoading: isLoadingOrgs } = useOrganizationsByType(selectedOrgType);
  const { data: credTypesResponse, isLoading: isLoadingCredTypes } = useCredentialTypesByOrganization(selectedOrg);

  const organizationTypes = Array.isArray(orgTypesResponse) ? orgTypesResponse : (orgTypesResponse?.results || []);
  const organizations = Array.isArray(orgsResponse) ? orgsResponse : (orgsResponse?.results || []);
  const credentialTypes = Array.isArray(credTypesResponse) ? credTypesResponse : (credTypesResponse?.results || []);

  const createRequestMutation = useCreateCredentialRequest();

  const handleSubmit = (data: any) => {
    createRequestMutation.mutate(data);
  };

  return (
    <div className="space-y-8 pb-16 bg-[#F7F5F0] min-h-screen text-[#1A2820]">
      <div className="relative bg-white border-b border-[#E2DDD4] overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-[0.02] pointer-events-none rotate-12">
          <PlusCircle size={280} className="text-[#D4A953]" />
        </div>
        <div className="relative max-w-[1280px] mx-auto px-6 lg:px-10 pt-6 pb-10">
          <Button 
            variant="ghost" 
            className="mb-4 text-[#7A8580] hover:text-[#1A2820] hover:bg-[#F7F5F0] px-0" 
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
            <div className="space-y-3 max-w-3xl flex-1">
              <h1 className="text-2xl lg:text-3xl font-extrabold text-[#1A2820] tracking-tight">
                Request New Credential
              </h1>
              <p className="text-[#7A8580] text-xs lg:text-sm font-medium leading-relaxed max-w-xl">
                Submit a request to an organization to issue a new verifiable credential to your digital wallet.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 -mt-4 relative z-10">
        <div className="bg-white rounded-2xl border border-[#E2DDD4] shadow-sm p-8">
          <CredentialRequestForm
            organizationTypes={organizationTypes}
            organizations={organizations}
            credentialTypes={credentialTypes}
            credentialOptions={[]}
            isLoadingTypes={isLoadingTypes}
            isLoadingOrgs={isLoadingOrgs}
            isLoadingCredTypes={isLoadingCredTypes}
            isSubmitting={createRequestMutation.isPending}
            error={createRequestMutation.error ? (createRequestMutation.error as any).message : undefined}
            success={createRequestMutation.isSuccess}
            onOrganizationTypeChange={setSelectedOrgType}
            onOrganizationChange={setSelectedOrg}
            onCredentialTypeChange={setSelectedCredType}
            onSubmit={handleSubmit}
          />
        </div>
      </div>
    </div>
  );
};
