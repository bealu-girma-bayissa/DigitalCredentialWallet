/**
 * Shares Feature Exports
 */

export { sharesApi } from './shares.api';
export {
  useShares,
  useCredentialShares,
  useVerifierShares,
  useActiveShares,
  useExpiredShares,
  useShareStats,
  useShareCredential,
  useRevokeShare,
  useRevokeCredentialShares,
  useRevokeVerifierShares,
} from './shares.hook';
export type { ShareCredentialRequest, CredentialShare, ShareStats } from './shares.types';
