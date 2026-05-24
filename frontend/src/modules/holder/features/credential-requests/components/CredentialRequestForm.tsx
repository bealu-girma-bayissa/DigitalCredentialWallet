import React from 'react';
import { useForm } from 'react-hook-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, CheckCircle, Loader } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import type { CredentialRequestPayload } from '../credential-requests.types';

interface CredentialRequestFormProps {
  organizationTypes: any[];
  organizations: any[];
  credentialTypes: any[];
  credentialOptions: any[];
  isLoadingTypes?: boolean;
  isLoadingOrgs?: boolean;
  isLoadingCredTypes?: boolean;
  isLoadingOptions?: boolean;
  isSubmitting?: boolean;
  error?: string;
  success?: boolean;
  onOrganizationTypeChange?: (typeId: string) => void;
  onOrganizationChange?: (orgId: string) => void;
  onCredentialTypeChange?: (typeId: string) => void;
  onSubmit: (data: CredentialRequestPayload) => void;
}

export const CredentialRequestForm: React.FC<CredentialRequestFormProps> = ({
  organizationTypes,
  organizations,
  credentialTypes,
  credentialOptions,
  isLoadingTypes = false,
  isLoadingOrgs = false,
  isLoadingCredTypes = false,
  isLoadingOptions = false,
  isSubmitting = false,
  error,
  success,
  onOrganizationTypeChange,
  onOrganizationChange,
  onCredentialTypeChange,
  onSubmit,
}) => {
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<CredentialRequestPayload>({
    defaultValues: {
      submission_method: 'holder',
      additional_claims: {},
    },
  });

  const selectedOrgType = watch('organization_type');
  const selectedOrg = watch('organization_id');
  const selectedCredType = watch('credential_type_id');

  React.useEffect(() => {
    if (selectedOrgType) {
      onOrganizationTypeChange?.(selectedOrgType);
    }
  }, [selectedOrgType, onOrganizationTypeChange]);

  React.useEffect(() => {
    if (selectedOrg) {
      onOrganizationChange?.(selectedOrg);
    }
  }, [selectedOrg, onOrganizationChange]);

  React.useEffect(() => {
    if (selectedCredType) {
      onCredentialTypeChange?.(selectedCredType);
    }
  }, [selectedCredType, onCredentialTypeChange]);

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {error && (
        <Alert variant="destructive" className="border-rose-200 bg-rose-50 text-rose-800 rounded-xl">
          <AlertCircle className="h-4 w-4 text-rose-600" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="border-[#1A3A2A]/20 bg-[#1A3A2A]/10 rounded-xl">
          <CheckCircle className="h-4 w-4 text-[#1A3A2A]" />
          <AlertDescription className="text-[#1A3A2A] font-bold">
            Credential request submitted successfully!
          </AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Tabs defaultValue="step1" className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-[#FAFAF7] p-1 rounded-xl border border-[#E2DDD4]">
            <TabsTrigger 
              value="step1" 
              className="data-[state=active]:bg-[#D4A953] data-[state=active]:text-[#1A2820] rounded-lg text-[10px] md:text-xs font-bold text-[#7A8580] transition-all"
            >
              Org Type
            </TabsTrigger>
            <TabsTrigger 
              value="step2" 
              className="data-[state=active]:bg-[#D4A953] data-[state=active]:text-[#1A2820] rounded-lg text-[10px] md:text-xs font-bold text-[#7A8580] transition-all"
            >
              Organization
            </TabsTrigger>
            <TabsTrigger 
              value="step3" 
              className="data-[state=active]:bg-[#D4A953] data-[state=active]:text-[#1A2820] rounded-lg text-[10px] md:text-xs font-bold text-[#7A8580] transition-all"
            >
              Cred Type
            </TabsTrigger>
            <TabsTrigger 
              value="step4" 
              className="data-[state=active]:bg-[#D4A953] data-[state=active]:text-[#1A2820] rounded-lg text-[10px] md:text-xs font-bold text-[#7A8580] transition-all"
            >
              Details
            </TabsTrigger>
          </TabsList>

          {/* Step 1: Organization Type */}
          <TabsContent value="step1" className="space-y-4 mt-6">
            <Card className="border-0 shadow-none bg-transparent">
              <CardHeader className="px-0 pt-0">
                <CardTitle className="text-lg font-bold text-[#1A2820]">Select Organization Type</CardTitle>
                <CardDescription className="text-[#7A8580] text-xs font-medium">Choose the sector or type of organization</CardDescription>
              </CardHeader>
              <CardContent className="px-0 space-y-4">
                {isLoadingTypes ? (
                  <div className="space-y-2">
                    <Skeleton className="h-10 w-full rounded-lg bg-[#FAFAF7]" />
                    <Skeleton className="h-10 w-full rounded-lg bg-[#FAFAF7]" />
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label htmlFor="org-type" className="text-xs font-bold text-[#7A8580] uppercase tracking-wider">Organization Type</Label>
                    <Select onValueChange={(value) => setValue('organization_type', value)}>
                      <SelectTrigger id="org-type" className="h-12 bg-[#FAFAF7] border-[#E2DDD4] text-[#1A2820] rounded-xl focus:ring-[#D4A953]">
                        <SelectValue placeholder="Select organization type..." />
                      </SelectTrigger>
                      <SelectContent className="border-[#E2DDD4] rounded-xl">
                        {organizationTypes.map(type => (
                          <SelectItem key={type.id} value={type.id} className="text-[#1A2820] focus:bg-[#FAFAF7] focus:text-[#1A2820]">
                            {type.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Step 2: Organization */}
          <TabsContent value="step2" className="space-y-4 mt-6">
            <Card className="border-0 shadow-none bg-transparent">
              <CardHeader className="px-0 pt-0">
                <CardTitle className="text-lg font-bold text-[#1A2820]">Select Organization</CardTitle>
                <CardDescription className="text-[#7A8580] text-xs font-medium">Choose the specific organization</CardDescription>
              </CardHeader>
              <CardContent className="px-0 space-y-4">
                {isLoadingOrgs ? (
                  <div className="space-y-2">
                    <Skeleton className="h-10 w-full rounded-lg bg-[#FAFAF7]" />
                    <Skeleton className="h-10 w-full rounded-lg bg-[#FAFAF7]" />
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label htmlFor="organization" className="text-xs font-bold text-[#7A8580] uppercase tracking-wider">Organization</Label>
                    <Select onValueChange={(value) => setValue('organization_id', value)}>
                      <SelectTrigger id="organization" className="h-12 bg-[#FAFAF7] border-[#E2DDD4] text-[#1A2820] rounded-xl focus:ring-[#D4A953]">
                        <SelectValue placeholder="Select organization..." />
                      </SelectTrigger>
                      <SelectContent className="border-[#E2DDD4] rounded-xl">
                        {organizations.map(org => (
                          <SelectItem key={org.id} value={org.id} className="text-[#1A2820] focus:bg-[#FAFAF7] focus:text-[#1A2820]">
                            {org.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.organization_id && (
                      <p className="text-xs text-rose-600 font-bold">{errors.organization_id.message}</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Step 3: Credential Type */}
          <TabsContent value="step3" className="space-y-4 mt-6">
            <Card className="border-0 shadow-none bg-transparent">
              <CardHeader className="px-0 pt-0">
                <CardTitle className="text-lg font-bold text-[#1A2820]">Select Credential Type</CardTitle>
                <CardDescription className="text-[#7A8580] text-xs font-medium">Choose the type of credential you want to request</CardDescription>
              </CardHeader>
              <CardContent className="px-0 space-y-4">
                {isLoadingCredTypes ? (
                  <div className="space-y-2">
                    <Skeleton className="h-10 w-full rounded-lg bg-[#FAFAF7]" />
                    <Skeleton className="h-10 w-full rounded-lg bg-[#FAFAF7]" />
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label htmlFor="cred-type" className="text-xs font-bold text-[#7A8580] uppercase tracking-wider">Credential Type</Label>
                    <Select onValueChange={(value) => setValue('credential_type_id', value)}>
                      <SelectTrigger id="cred-type" className="h-12 bg-[#FAFAF7] border-[#E2DDD4] text-[#1A2820] rounded-xl focus:ring-[#D4A953]">
                        <SelectValue placeholder="Select credential type..." />
                      </SelectTrigger>
                      <SelectContent className="border-[#E2DDD4] rounded-xl">
                        {credentialTypes.map(type => (
                          <SelectItem key={type.id} value={type.id} className="text-[#1A2820] focus:bg-[#FAFAF7] focus:text-[#1A2820]">
                            {type.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.credential_type_id && (
                      <p className="text-xs text-rose-600 font-bold">{errors.credential_type_id.message}</p>
                    )}
                  </div>
                )}

                {credentialOptions.length > 0 && (
                  <div className="space-y-2 pt-4 border-t border-[#E2DDD4]">
                    <Label htmlFor="cred-option" className="text-xs font-bold text-[#7A8580] uppercase tracking-wider">Credential Option (Optional)</Label>
                    <Select onValueChange={(value) => setValue('credential_option_id', value)}>
                      <SelectTrigger id="cred-option" className="h-12 bg-[#FAFAF7] border-[#E2DDD4] text-[#1A2820] rounded-xl focus:ring-[#D4A953]">
                        <SelectValue placeholder="Select option..." />
                      </SelectTrigger>
                      <SelectContent className="border-[#E2DDD4] rounded-xl">
                        {credentialOptions.map(option => (
                          <SelectItem key={option.id} value={option.id} className="text-[#1A2820] focus:bg-[#FAFAF7] focus:text-[#1A2820]">
                            {option.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Step 4: Additional Details */}
          <TabsContent value="step4" className="space-y-4 mt-6">
            <Card className="border-0 shadow-none bg-transparent">
              <CardHeader className="px-0 pt-0">
                <CardTitle className="text-lg font-bold text-[#1A2820]">Additional Information</CardTitle>
                <CardDescription className="text-[#7A8580] text-xs font-medium">Provide any additional details required</CardDescription>
              </CardHeader>
              <CardContent className="px-0 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="submission" className="text-xs font-bold text-[#7A8580] uppercase tracking-wider">Submission Method</Label>
                  <Select defaultValue="holder" onValueChange={(value) => setValue('submission_method', value as any)}>
                    <SelectTrigger id="submission" className="h-12 bg-[#FAFAF7] border-[#E2DDD4] text-[#1A2820] rounded-xl focus:ring-[#D4A953]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="border-[#E2DDD4] rounded-xl">
                      <SelectItem value="holder" className="text-[#1A2820] focus:bg-[#FAFAF7] focus:text-[#1A2820]">Holder Submission</SelectItem>
                      <SelectItem value="form" className="text-[#1A2820] focus:bg-[#FAFAF7] focus:text-[#1A2820]">Form Submission</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2 pt-4 border-t border-[#E2DDD4]">
                  <Label className="text-xs font-bold text-[#7A8580] uppercase tracking-wider">Additional Claims (Optional)</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      placeholder="Key"
                      className="h-12 bg-[#FAFAF7] border-[#E2DDD4] text-[#1A2820] rounded-xl focus-visible:ring-[#D4A953]"
                    />
                    <Input
                      placeholder="Value"
                      className="h-12 bg-[#FAFAF7] border-[#E2DDD4] text-[#1A2820] rounded-xl focus-visible:ring-[#D4A953]"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex gap-3 justify-end pt-4 border-t border-[#E2DDD4]">
          <Button 
            variant="outline" 
            type="button"
            className="h-12 px-6 rounded-xl border-[#E2DDD4] text-[#1A2820] font-bold hover:bg-[#FAFAF7]"
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={isSubmitting} 
            className="h-12 px-6 rounded-xl bg-[#D4A953] hover:bg-[#C49A45] text-[#1A2820] font-bold flex items-center gap-2 shadow-md transition-all hover:scale-[1.02] active:scale-95"
          >
            {isSubmitting && <Loader size={18} className="animate-spin text-[#1A2820]" />}
            {isSubmitting ? 'Submitting...' : 'Submit Request'}
          </Button>
        </div>
      </form>
    </div>
  );
};


