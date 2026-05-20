// Barrel re-export for all types — preserves backward compat with @/types
export * from './user.types';
export * from './organization.types';
export * from './credential.types';
export * from './verification.types';
export * from './common.types';

// Paginated type aliases
import type { PaginatedResponse } from './common.types';
import type { Credential, CredentialRequest } from './credential.types';
import type { Presentation, VerificationResult } from './verification.types';
import type { AuditLog, Wallet, DID } from './common.types';
import type { User } from './user.types';
import type { Organization } from './organization.types';

export type PaginatedCredentials = PaginatedResponse<Credential>;
export type PaginatedCredentialRequests = PaginatedResponse<CredentialRequest>;
export type PaginatedPresentations = PaginatedResponse<Presentation>;
export type PaginatedVerificationResults = PaginatedResponse<VerificationResult>;
export type PaginatedAuditLogs = PaginatedResponse<AuditLog>;
export type PaginatedUsers = PaginatedResponse<User>;
export type PaginatedOrganizations = PaginatedResponse<Organization>;
export type PaginatedWallets = PaginatedResponse<Wallet>;
export type PaginatedDIDs = PaginatedResponse<DID>;
