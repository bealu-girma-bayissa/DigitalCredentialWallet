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
      <div>
        <h1 className="text-3xl font-bold">Request a Credential</h1>
        <p className="text-gray-600 mt-2">Follow the steps below to request a new credential</p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            Credential request submitted successfully!
          </AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Tabs defaultValue="step1" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="step1">Organization Type</TabsTrigger>
            <TabsTrigger value="step2">Organization</TabsTrigger>
            <TabsTrigger value="step3">Credential Type</TabsTrigger>
            <TabsTrigger value="step4">Details</TabsTrigger>
          </TabsList>

          {/* Step 1: Organization Type */}
          <TabsContent value="step1" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Select Organization Type</CardTitle>
                <CardDescription>Choose the sector or type of organization</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {isLoadingTypes ? (
                  <div className="space-y-2">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                ) : (
                  <div className="space-y-3">
                    <Label htmlFor="org-type">Organization Type</Label>
                    <Select onValueChange={(value) => setValue('organization_type', value)}>
                      <SelectTrigger id="org-type">
                        <SelectValue placeholder="Select organization type..." />
                      </SelectTrigger>
                      <SelectContent>
                        {organizationTypes.map(type => (
                          <SelectItem key={type.id} value={type.id}>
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
          <TabsContent value="step2" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Select Organization</CardTitle>
                <CardDescription>Choose the specific organization</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {isLoadingOrgs ? (
                  <div className="space-y-2">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                ) : (
                  <div className="space-y-3">
                    <Label htmlFor="organization">Organization</Label>
                    <Select onValueChange={(value) => setValue('organization_id', value)}>
                      <SelectTrigger id="organization">
                        <SelectValue placeholder="Select organization..." />
                      </SelectTrigger>
                      <SelectContent>
                        {organizations.map(org => (
                          <SelectItem key={org.id} value={org.id}>
                            {org.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.organization_id && (
                      <p className="text-sm text-red-600">{errors.organization_id.message}</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Step 3: Credential Type */}
          <TabsContent value="step3" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Select Credential Type</CardTitle>
                <CardDescription>Choose the type of credential you want to request</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {isLoadingCredTypes ? (
                  <div className="space-y-2">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                ) : (
                  <div className="space-y-3">
                    <Label htmlFor="cred-type">Credential Type</Label>
                    <Select onValueChange={(value) => setValue('credential_type_id', value)}>
                      <SelectTrigger id="cred-type">
                        <SelectValue placeholder="Select credential type..." />
                      </SelectTrigger>
                      <SelectContent>
                        {credentialTypes.map(type => (
                          <SelectItem key={type.id} value={type.id}>
                            {type.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.credential_type_id && (
                      <p className="text-sm text-red-600">{errors.credential_type_id.message}</p>
                    )}
                  </div>
                )}

                {credentialOptions.length > 0 && (
                  <div className="space-y-3 pt-4 border-t">
                    <Label htmlFor="cred-option">Credential Option (Optional)</Label>
                    <Select onValueChange={(value) => setValue('credential_option_id', value)}>
                      <SelectTrigger id="cred-option">
                        <SelectValue placeholder="Select option..." />
                      </SelectTrigger>
                      <SelectContent>
                        {credentialOptions.map(option => (
                          <SelectItem key={option.id} value={option.id}>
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
          <TabsContent value="step4" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Additional Information</CardTitle>
                <CardDescription>Provide any additional details required</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Label htmlFor="submission">Submission Method</Label>
                  <Select defaultValue="holder" onValueChange={(value) => setValue('submission_method', value as any)}>
                    <SelectTrigger id="submission">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="holder">Holder Submission</SelectItem>
                      <SelectItem value="form">Form Submission</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3 pt-4 border-t">
                  <Label>Additional Claims (Optional)</Label>
                  <div className="space-y-2">
                    <Input
                      placeholder="Key"
                      className="text-sm"
                    />
                    <Input
                      placeholder="Value"
                      className="text-sm"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex gap-3 justify-end">
          <Button variant="outline" type="button">
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting} className="flex items-center gap-2">
            {isSubmitting && <Loader size={18} className="animate-spin" />}
            {isSubmitting ? 'Submitting...' : 'Submit Request'}
          </Button>
        </div>
      </form>
    </div>
  );
};
