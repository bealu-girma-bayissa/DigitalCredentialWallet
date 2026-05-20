/**
 * Issued Credentials List Component
 */

import React, { useState, useCallback } from 'react';
import type { IssuedCredential } from '../template-issuance.api';

interface IssuedCredentialsListProps {
  credentials: IssuedCredential[];
  isLoading?: boolean;
  onRevoke?: (credentialId: string, reason?: string) => Promise<void>;
  onExpire?: (credentialId: string, reason?: string) => Promise<void>;
  onSetExpiry?: (credentialId: string, expiryDays: number) => Promise<void>;
}

export const IssuedCredentialsList: React.FC<IssuedCredentialsListProps> = ({
  credentials,
  isLoading = false,
  onRevoke,
  onExpire,
  onSetExpiry,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [revokeReason, setRevokeReason] = useState<Record<string, string>>({});
  const [expireReason, setExpireReason] = useState<Record<string, string>>({});
  const [expiryDays, setExpiryDays] = useState<Record<string, number>>({});

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'revoked':
        return 'bg-red-100 text-red-800';
      case 'expired':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const handleRevoke = useCallback(
    async (credentialId: string) => {
      if (!onRevoke) return;
      try {
        await onRevoke(credentialId, revokeReason[credentialId]);
        setRevokeReason((prev) => {
          const newReasons = { ...prev };
          delete newReasons[credentialId];
          return newReasons;
        });
      } catch (error) {
        console.error('Failed to revoke credential:', error);
      }
    },
    [onRevoke, revokeReason]
  );

  const handleExpire = useCallback(
    async (credentialId: string) => {
      if (!onExpire) return;
      try {
        await onExpire(credentialId, expireReason[credentialId]);
        setExpireReason((prev) => {
          const newReasons = { ...prev };
          delete newReasons[credentialId];
          return newReasons;
        });
      } catch (error) {
        console.error('Failed to expire credential:', error);
      }
    },
    [onExpire, expireReason]
  );

  const handleSetExpiry = useCallback(
    async (credentialId: string) => {
      if (!onSetExpiry || !expiryDays[credentialId]) return;
      try {
        await onSetExpiry(credentialId, expiryDays[credentialId]);
        setExpiryDays((prev) => {
          const newDays = { ...prev };
          delete newDays[credentialId];
          return newDays;
        });
      } catch (error) {
        console.error('Failed to set expiry:', error);
      }
    },
    [onSetExpiry, expiryDays]
  );

  if (credentials.length === 0) {
    return (
      <div className="rounded-md bg-gray-50 p-6 text-center">
        <p className="text-sm text-gray-600">No credentials issued yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {credentials.map((credential) => (
        <div key={credential.id} className="rounded-lg border border-gray-200 bg-white">
          {/* Header */}
          <div
            className="flex cursor-pointer items-center justify-between bg-gray-50 p-4 hover:bg-gray-100"
            onClick={() => setExpandedId(expandedId === credential.id ? null : credential.id)}
          >
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <h3 className="font-medium text-gray-900">
                  {credential.render_metadata?.template_name || 'Credential'}
                </h3>
                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(credential.status)}`}>
                  {credential.status}
                </span>
              </div>
              <p className="mt-1 text-sm text-gray-600">
                Holder: {credential.holder_did.substring(0, 20)}...
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">
                Issued: {formatDate(credential.issued_at)}
              </p>
              {credential.expires_at && (
                <p className="text-sm text-gray-600">
                  Expires: {formatDate(credential.expires_at)}
                </p>
              )}
            </div>
            <svg
              className={`ml-4 h-5 w-5 transform transition-transform ${
                expandedId === credential.id ? 'rotate-180' : ''
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>

          {/* Expanded Content */}
          {expandedId === credential.id && (
            <div className="border-t border-gray-200 p-4">
              {/* Credential Details */}
              <div className="mb-4 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium text-gray-500">Credential ID</p>
                  <p className="mt-1 text-sm text-gray-900 font-mono">{credential.credential_uuid}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500">Issuer ID</p>
                  <p className="mt-1 text-sm text-gray-900">
                    {credential.render_metadata?.issuer_id || 'N/A'}
                  </p>
                </div>
              </div>

              {/* Field Values */}
              {credential.render_metadata?.field_values && (
                <div className="mb-4">
                  <p className="text-xs font-medium text-gray-500">Field Values</p>
                  <div className="mt-2 space-y-2">
                    {Object.entries(credential.render_metadata.field_values).map(([key, value]) => (
                      <div key={key} className="flex justify-between text-sm">
                        <span className="text-gray-600">{key}:</span>
                        <span className="font-medium text-gray-900">{String(value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              {credential.status === 'active' && (
                <div className="space-y-3 border-t border-gray-200 pt-4">
                  {/* Revoke */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700">Revoke Credential</label>
                    <div className="mt-2 flex gap-2">
                      <input
                        type="text"
                        placeholder="Reason (optional)"
                        value={revokeReason[credential.id] || ''}
                        onChange={(e) =>
                          setRevokeReason((prev) => ({
                            ...prev,
                            [credential.id]: e.target.value,
                          }))
                        }
                        className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm"
                      />
                      <button
                        onClick={() => handleRevoke(credential.id)}
                        disabled={isLoading}
                        className="rounded-md bg-red-600 px-3 py-2 text-sm font-medium text-gray-900 hover:bg-red-700 disabled:bg-gray-400"
                      >
                        Revoke
                      </button>
                    </div>
                  </div>

                  {/* Expire */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700">Manually Expire</label>
                    <div className="mt-2 flex gap-2">
                      <input
                        type="text"
                        placeholder="Reason (optional)"
                        value={expireReason[credential.id] || ''}
                        onChange={(e) =>
                          setExpireReason((prev) => ({
                            ...prev,
                            [credential.id]: e.target.value,
                          }))
                        }
                        className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm"
                      />
                      <button
                        onClick={() => handleExpire(credential.id)}
                        disabled={isLoading}
                        className="rounded-md bg-yellow-600 px-3 py-2 text-sm font-medium text-gray-900 hover:bg-yellow-700 disabled:bg-gray-400"
                      >
                        Expire
                      </button>
                    </div>
                  </div>

                  {/* Set Expiry */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700">Set Expiry Date</label>
                    <div className="mt-2 flex gap-2">
                      <input
                        type="number"
                        placeholder="Days"
                        min="1"
                        value={expiryDays[credential.id] || ''}
                        onChange={(e) =>
                          setExpiryDays((prev) => ({
                            ...prev,
                            [credential.id]: parseInt(e.target.value, 10) || 0,
                          }))
                        }
                        className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm"
                      />
                      <button
                        onClick={() => handleSetExpiry(credential.id)}
                        disabled={isLoading || !expiryDays[credential.id]}
                        className="rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-gray-900 hover:bg-blue-700 disabled:bg-gray-400"
                      >
                        Set
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
