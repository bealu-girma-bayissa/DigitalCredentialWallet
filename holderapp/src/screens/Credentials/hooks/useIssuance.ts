import { credentialService } from '@/src/services/credentials';
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { useError } from '../../../contexts/ErrorContext';
import { ErrorService } from '../../../services/errorHandling/errorService';

type RequestCatalogOption = {
    id: string;
    name: string;
    code?: string;
    display_order?: number;
};

type RequestCatalogCredentialType = {
    id: string;
    name: string;
    description?: string;
    format?: string;
    allowed_organization_type?: string;
    issuing_organization_id?: string;
    icon?: string;
    options?: RequestCatalogOption[];
};

type RequestCatalogOrganization = {
    id: string;
    name: string;
    organization_did?: string;
    credential_types?: RequestCatalogCredentialType[];
};

type RequestCatalogOrganizationType = {
    id: string;
    name: string;
    description?: string;
    organizations?: RequestCatalogOrganization[];
};

type RequestCatalogResponse = {
    organization_types: RequestCatalogOrganizationType[];
    credential_types: RequestCatalogCredentialType[];
};

const DEFAULT_REQUEST_ERROR = 'We could not submit your request right now. Please try again.';

export function useIssuance() {
    const [isLoading, setIsLoading] = useState(false);
    const [organizationTypes, setOrganizationTypes] = useState<RequestCatalogOrganizationType[]>([]);
    const [organizations, setOrganizations] = useState<RequestCatalogOrganization[]>([]);
    const [selectedOrganizationTypeId, setSelectedOrganizationTypeId] = useState<string | null>(null);
    const [selectedOrganizationId, setSelectedOrganizationId] = useState<string | null>(null);
    const [types, setTypes] = useState<RequestCatalogCredentialType[]>([]);
    const [options, setOptions] = useState<RequestCatalogOption[]>([]);
    const [selectedType, setSelectedType] = useState<RequestCatalogCredentialType | null>(null);
    const [selectedOption, setSelectedOption] = useState<RequestCatalogOption | null>(null);
    const [additionalClaims, setAdditionalClaims] = useState<Record<string, any>>({});
    const [error, setError] = useState<string | null>(null);
    const { showError } = useError();

    const resetLowerSelections = useCallback(() => {
        setSelectedOrganizationId(null);
        setTypes([]);
        setSelectedType(null);
        setOptions([]);
        setSelectedOption(null);
    }, []);

     /**
      * Load the request catalog used to drive the dependent selector tree.
      */
      const loadTypes = useCallback(async () => {
          setIsLoading(true);
          setError(null);
          try {
              const catalog: RequestCatalogResponse = await credentialService.getRequestCatalog();
              setOrganizationTypes(Array.isArray(catalog.organization_types) ? catalog.organization_types : []);
              setOrganizations([]);
              resetLowerSelections();
              setSelectedOrganizationTypeId(null);
          } catch (err) {
              const friendly = ErrorService.toUserFriendlyError(err, 'loadCatalog');
              setError(friendly.message);
              
              // Don't show alerts for these error types - they're handled differently
              const silentErrorTypes = ['offline', 'network', 'auth'];
              if (!silentErrorTypes.includes(friendly.type)) {
                  showError(err, 'loadCatalog');
              }
          } finally {
              setIsLoading(false);
          }
      }, [resetLowerSelections, showError]);

     /**
      * Load organizations for the selected organization type.
      */
      const loadOrganizations = useCallback(async (organizationTypeId: string) => {
          setIsLoading(true);
          setError(null);
          try {
              const selectedType = organizationTypes.find((item) => item.id === organizationTypeId) || null;
              setSelectedOrganizationTypeId(organizationTypeId);
              setOrganizations(selectedType?.organizations || []);
              resetLowerSelections();
          } catch (err) {
              const friendly = ErrorService.toUserFriendlyError(err, 'loadOrganizations');
              setError(friendly.message);
              if (friendly.type !== 'offline' && friendly.type !== 'network' && friendly.type !== 'auth') {
                  showError(err, 'loadOrganizations');
              }
          } finally {
              setIsLoading(false);
          }
      }, [organizationTypes, resetLowerSelections, showError]);

     /**
      * Load credential types for the selected organization.
      */
      const loadCredentialTypes = useCallback(async (organizationId: string) => {
          setIsLoading(true);
          setError(null);
          try {
              const selectedOrganization = organizations.find((item) => item.id === organizationId) || null;
              setSelectedOrganizationId(organizationId);
              setTypes(selectedOrganization?.credential_types || []);
              setSelectedType(null);
              setOptions([]);
              setSelectedOption(null);
          } catch (err) {
              const friendly = ErrorService.toUserFriendlyError(err, 'loadCredentialTypes');
              setError(friendly.message);
              if (friendly.type !== 'offline' && friendly.type !== 'network' && friendly.type !== 'auth') {
                  showError(err, 'loadCredentialTypes');
              }
          } finally {
              setIsLoading(false);
          }
      }, [organizations, showError]);

    const selectType = useCallback((type: RequestCatalogCredentialType | null) => {
        setSelectedType(type);
        setSelectedOption(null);
        setOptions(Array.isArray((type as any)?.options) ? ((type as any).options as RequestCatalogOption[]) : []);
    }, []);

     const submitRequest = async () => {
         if (!selectedType || !selectedOrganizationId) {
             const selectionMessage = 'Please select an organization and credential type before submitting.';
             setError(selectionMessage);
             Alert.alert('Incomplete Request', selectionMessage);
             return false;
         }

         setIsLoading(true);
         setError(null);
         try {
             await credentialService.requestCredential({
                 organizationId: selectedOrganizationId,
                 credentialTypeId: selectedType.id,
                 credentialOptionId: selectedOption?.id,
                 additionalClaims,
             });

             Alert.alert('Request Submitted', 'Your credential request has been sent successfully. You can track its status from your wallet.');
             return true;
         } catch (err: unknown) {
             const friendlyMessage = ErrorService.toUserFriendlyError(err, 'submitCredentialRequest').message;
             setError(friendlyMessage);
             showError(err, 'submitCredentialRequest');
             return false;
         } finally {
             setIsLoading(false);
         }
     };

    const submitImmediateRequest = submitRequest;

    const reset = useCallback(() => {
        setOrganizationTypes([]);
        setOrganizations([]);
        setSelectedOrganizationTypeId(null);
        setSelectedOrganizationId(null);
        setSelectedType(null);
        setSelectedOption(null);
        setOptions([]);
        setAdditionalClaims({});
        setError(null);
    }, []);

    return {
        isLoading,
        organizationTypes,
        organizations,
        selectedOrganizationTypeId,
        selectedOrganizationId,
        setSelectedOrganizationId,
        types,
        options,
        selectedType,
        selectedOption,
        additionalClaims,
        error,
        loadTypes,
        loadOrganizations,
        loadCredentialTypes,
        setSelectedOrganizationTypeId,
        setSelectedType: selectType,
        setSelectedOption,
        setAdditionalClaims,
        submitRequest,
        submitImmediateRequest,
        reset,
    };
}
