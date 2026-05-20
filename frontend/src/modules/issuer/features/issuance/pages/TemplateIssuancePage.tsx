/**
 * Template-based Credential Issuance Page
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useTemplateIssuance } from '../template-issuance.hook';
import { SingleCredentialIssueForm } from '../components/SingleCredentialIssueForm';
import { BulkCredentialIssueForm } from '../components/BulkCredentialIssueForm';
import { IssuedCredentialsList } from '../components/IssuedCredentialsList';
import { IssuanceStatsDashboard } from '../components/IssuanceStatsDashboard';
import type { CredentialTemplate, IssuanceFormData, BulkIssuanceFormData } from '../template-issuance.types';

interface TemplateIssuancePageProps {
  template: CredentialTemplate;
  onBack?: () => void;
}

type IssuanceMode = 'single' | 'bulk' | 'list' | 'stats';

export const TemplateIssuancePage: React.FC<TemplateIssuancePageProps> = ({
  template,
  onBack,
}) => {
  const [state, actions] = useTemplateIssuance();
  const [mode, setMode] = useState<IssuanceMode>('single');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Load initial data (actions is stable via useMemo)
  useEffect(() => {
    actions.listIssuedCredentials(template.id);
    actions.fetchTemplateStats(template.id);
    actions.fetchOrganizationStats();
  }, [template.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSingleIssue = useCallback(
    async (data: IssuanceFormData) => {
      const credential = await actions.issueSingleCredential(template.id, {
        holder_email: data.holderEmail,
        field_values: data.fieldValues,
        expiry_days: data.expiryDays,
      });
      setSuccessMessage(`Credential issued successfully to ${data.holderEmail}`);
      setTimeout(() => setSuccessMessage(null), 5000);
      return {
        credential_id: credential.id,
        verification_url: credential.verification_url,
      };
    },
    [template.id, actions]
  );

  const handleBulkValidate = useCallback(
    async (csvFile: File) => {
      return await actions.validateBulkCsv(template.id, csvFile);
    },
    [template.id, actions]
  );

  const handleBulkIssue = useCallback(
    async (data: BulkIssuanceFormData) => {
      try {
        const result = await actions.issueBulkCredentials(template.id, {
          csv_file: data.csvFile,
          expiry_days: data.expiryDays,
        });
        setSuccessMessage(
          `Bulk issuance completed: ${result.success} successful, ${result.failed} failed`
        );
        setTimeout(() => setSuccessMessage(null), 5000);
      } catch (error) {
        // Error is handled by the hook
      }
    },
    [template.id, actions]
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{template.name}</h1>
              <p className="mt-1 text-sm text-gray-600">{template.description}</p>
            </div>
            {onBack && (
              <button
                onClick={onBack}
                className="inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                ← Back
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="rounded-md bg-green-50 p-4">
            <p className="text-sm font-medium text-green-800">{successMessage}</p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8" aria-label="Tabs">
            {[
              { id: 'single', label: 'Issue Single' },
              { id: 'bulk', label: 'Bulk Issue' },
              { id: 'list', label: 'Issued Credentials' },
              { id: 'stats', label: 'Statistics' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setMode(tab.id as IssuanceMode)}
                className={`border-b-2 px-1 py-4 text-sm font-medium ${
                  mode === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {mode === 'single' && (
          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="mb-6 text-lg font-medium text-gray-900">Issue Single Credential</h2>
            <SingleCredentialIssueForm
              template={template}
              onSubmit={handleSingleIssue}
              isLoading={state.isLoading}
              error={state.error}
            />
          </div>
        )}

        {mode === 'bulk' && (
          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="mb-6 text-lg font-medium text-gray-900">Bulk Issue Credentials</h2>
            <BulkCredentialIssueForm
              template={template}
              onValidate={handleBulkValidate}
              onSubmit={handleBulkIssue}
              isLoading={state.isLoading}
              error={state.error}
            />
          </div>
        )}

        {mode === 'list' && (
          <div className="space-y-6">
            <div className="rounded-lg bg-white p-6 shadow">
              <h2 className="mb-6 text-lg font-medium text-gray-900">Issued Credentials</h2>
              <IssuedCredentialsList
                credentials={state.issuedCredentials}
                isLoading={state.isLoading}
                onRevoke={(credentialId, reason) =>
                  actions.revokeCredential(credentialId, reason).then(() => undefined)
                }
                onExpire={(credentialId, reason) =>
                  actions.expireCredential(credentialId, reason).then(() => undefined)
                }
                onSetExpiry={(credentialId, expiryDays) =>
                  actions.setCredentialExpiry(credentialId, expiryDays).then(() => undefined)
                }
              />
            </div>
          </div>
        )}

        {mode === 'stats' && (
          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="mb-6 text-lg font-medium text-gray-900">Issuance Statistics</h2>
            <IssuanceStatsDashboard
              stats={state.stats}
              performanceMetrics={state.performanceMetrics}
              isLoading={state.isLoading}
            />
          </div>
        )}
      </div>
    </div>
  );
};
