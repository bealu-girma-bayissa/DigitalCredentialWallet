/**
 * Admin Management Module Exports
 */

export { managementApi } from './management.api';
export {
  useOrganizations,
  useCreateOrganization,
  useAccreditations,
  useApproveAccreditation,
  useRejectAccreditation,
  useAuthorizations,
  useApproveAuthorization,
  useRejectAuthorization,
} from './management.hook';
export type { Organization, IssuerAccreditation, CredentialTypeAuthorization } from './management.api';
