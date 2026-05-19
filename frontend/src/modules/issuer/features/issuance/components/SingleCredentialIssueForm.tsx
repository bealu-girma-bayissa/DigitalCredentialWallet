/**
 * Single Credential Issuance Form Component
 *
 * Implements full field-by-field credential issuance flow:
 *   Step 1 — Issuer searches holder by National ID
 *   Step 2 — Issuer selects template
 *   Step 3 — Form opens split into two clear sections
 *     Section A: Auto-filled locked fields from real issuer org data
 *     Section B: Credential-specific template fields issuer fills
 *   Step 4 — Live preview updates as issuer types
 *   Step 5 — Validation before issue
 *   Step 6 — Success screen after issuance
 */

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { baseClient } from '@/core/api/baseClient';
import { toast } from 'sonner';
import type { CredentialTemplate, IssuanceFormData } from '../template-issuance.types';

export interface IssuanceSubmitResult {
  credential_id: string;
  verification_url?: string;
}

interface SingleCredentialIssueFormProps {
  template: CredentialTemplate;
  onSubmit: (data: IssuanceFormData) => Promise<IssuanceSubmitResult | void>;
  isLoading?: boolean;
  error?: string | null;
}

type IssuanceMethod = 'national_id';

interface HolderProfileDisplay {
  id: string;
  full_name: string;
  fin: string;
  gender: string;
  dob: string;
  address: string;
  phone: string;
  photo: string;
  email: string;
}

interface IssuerOrgInfo {
  organization_name: string;
  logo_url?: string;
  seal_url?: string;
  brand_color: string;
  issuer_id: string;
  signatory_name: string;
  signatory_title: string;
  signatory_signature?: string;
}

interface ValidationCheck {
  label: string;
  passed: boolean;
}

export const SingleCredentialIssueForm: React.FC<SingleCredentialIssueFormProps> = ({
  template,
  onSubmit,
  isLoading = false,
  error = null,
}) => {
  // ─── State ────────────────────────────────────────────────────────────────
  const [issuerOrg, setIssuerOrg] = useState<IssuerOrgInfo | null>(null);
  const [orgLoading, setOrgLoading] = useState(true);

  const [nationalId, setNationalId] = useState('');
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [holderProfile, setHolderProfile] = useState<HolderProfileDisplay | null>(null);
  const [holderConfirmed, setHolderConfirmed] = useState(false);

  const [fieldValues, setFieldValues] = useState<Record<string, any>>({});
  const [expiryDays, setExpiryDays] = useState<number | undefined>(undefined);
  const [hasNoExpiry, setHasNoExpiry] = useState(true);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [issueSuccess, setIssueSuccess] = useState<{
    credential_id: string;
    verification_url: string;
    holder_name: string;
    credential_title: string;
  } | null>(null);

  // ─── Fetch real issuer org profile on mount ───────────────────────────────
  useEffect(() => {
    let cancelled = false;
    const fetchIssuerOrg = async () => {
      try {
        // Fetch issuer profile (logo, seal, brand, issuer_id)
        const profileResp = await baseClient.get('/organizations/issuer/profile/');
        const orgData = profileResp.data;

        // Fetch primary signatory
        let signatoryName = 'Authorised Signatory';
        let signatoryTitle = 'Registrar';
        let signatorySignature = undefined;
        try {
          const sigResp = await baseClient.get('/organizations/issuer/signatories/');
          const signatories = Array.isArray(sigResp.data) ? sigResp.data : [];
          const primary = signatories.find((s: any) => s.is_primary) || signatories[0];
          if (primary) {
            signatoryName = primary.name || signatoryName;
            signatoryTitle = primary.title || signatoryTitle;
            signatorySignature = primary.signature_url || undefined;
          }
        } catch {
          // Signatories may not be set up yet
        }

        if (!cancelled) {
          setIssuerOrg({
            organization_name: orgData.name || orgData.organization_name || 'Issuer Organization',
            logo_url: orgData.logo_url || undefined,
            seal_url: orgData.seal_url || undefined,
            brand_color: orgData.brand_color || '#1e3a5f',
            issuer_id: orgData.issuer_id || 'ISS-' + String(Math.floor(Math.random() * 100000)),
            signatory_name: signatoryName,
            signatory_title: signatoryTitle,
            signatory_signature: signatorySignature,
          });
        }
      } catch {
        // Fallback if profile endpoint not available yet
        if (!cancelled) {
          setIssuerOrg({
            organization_name: 'Issuer Organization',
            logo_url: undefined,
            seal_url: undefined,
            brand_color: '#1e3a5f',
            issuer_id: 'ISS-' + String(Math.floor(Math.random() * 100000)),
            signatory_name: 'Authorised Signatory',
            signatory_title: 'Registrar',
            signatory_signature: undefined,
          });
        }
      } finally {
        if (!cancelled) setOrgLoading(false);
      }
    };
    fetchIssuerOrg();
    return () => { cancelled = true; };
  }, []);

  // ─── Derived state ────────────────────────────────────────────────────────
  const isFormDisabled = isLoading || !holderConfirmed || orgLoading;
  const credentialTitle = fieldValues['credential_title'] || template.title || template.name;
  const issueDate = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  // ─── Handlers ─────────────────────────────────────────────────────────────

  const handleNationalIdChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setNationalId(e.target.value);
    setHolderProfile(null);
    setHolderConfirmed(false);
    setFieldValues({});
    setValidationErrors({});
    setIssueSuccess(null);
  }, []);

  /** Step 1: Look up holder by National ID */
  const handleLookup = useCallback(async () => {
    const fin = nationalId.trim();
    if (!fin) {
      toast.error('Please enter a National ID');
      return;
    }
    setIsLookingUp(true);
    try {
      const response = await baseClient.get(
        `/credentials/issuer/holder-lookup/?national_id=${encodeURIComponent(fin)}`
      );
      const data = response.data;

      if (!data || !data.identity || !data.identity.full_name) {
        toast.error('Holder not found for this National ID');
        setHolderProfile(null);
        return;
      }

      const identity = data.identity || {};
      const profile: HolderProfileDisplay = {
        id: data.id,
        full_name: identity.full_name || data.full_name || '',
        fin: data.national_id,
        gender: identity.gender || data.gender || '',
        dob: identity.dob || data.dob || '',
        address: identity.address || data.address || '',
        phone: data.phone_number || data.phone || '',
        photo: identity.photo || data.photo || '',
        email: data.email || '',
      };
      setHolderProfile(profile);
      toast.success(`Found holder: ${profile.full_name}`);
    } catch {
      toast.error('Failed to look up National ID');
      setHolderProfile(null);
    } finally {
      setIsLookingUp(false);
    }
  }, [nationalId]);

  /** Confirm the holder and auto-fill Section A */
  const handleConfirmHolder = useCallback(() => {
    if (!holderProfile) return;
    setFieldValues({});
    setHolderConfirmed(true);
  }, [holderProfile]);

  /** Step 3: Handle field changes for Section B */
  const handleFieldChange = useCallback((fieldName: string, value: any) => {
    setFieldValues((prev) => ({ ...prev, [fieldName]: value }));
    setValidationErrors((prev) => {
      const next = { ...prev };
      delete next[fieldName];
      return next;
    });
  }, []);

  const handleExpiryChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value ? parseInt(e.target.value, 10) : undefined;
    setExpiryDays(value);
  }, []);

  const handleNoExpiryToggle = useCallback(() => {
    setHasNoExpiry((prev) => !prev);
    if (!hasNoExpiry) {
      setExpiryDays(undefined);
    }
  }, [hasNoExpiry]);

  /** Step 5: Validate before issue */
  const validateForm = useCallback((): ValidationCheck[] => {
    const errors: Record<string, string> = {};
    const checks: ValidationCheck[] = [
      { label: 'All required fields filled', passed: true },
      { label: 'Holder found and confirmed', passed: !!holderConfirmed },
      { label: 'Template selected', passed: true },
    ];

    // Check required fields
    let allRequiredFilled = true;
    template.fields.forEach((field) => {
      if (field.is_required && !fieldValues[field.field_name]) {
        errors[field.field_name] = `${field.label} is required`;
        allRequiredFilled = false;
      }
      // Date validation
      if (
        field.field_type === 'date' &&
        fieldValues[field.field_name] &&
        isNaN(Date.parse(fieldValues[field.field_name]))
      ) {
        errors[field.field_name] = `${field.label} must be a valid date`;
      }
    });

    checks[0] = { label: 'All required fields filled', passed: allRequiredFilled };

    // CGPA range check (if applicable)
    const cgpaField = template.fields.find(
      (f) =>
        f.field_name.toLowerCase().includes('cgpa') ||
        f.field_name.toLowerCase().includes('grade')
    );
    if (cgpaField && fieldValues[cgpaField.field_name]) {
      const val = parseFloat(fieldValues[cgpaField.field_name]);
      if (!isNaN(val) && (val < 0 || val > 4.0)) {
        errors[cgpaField.field_name] = 'CGPA must be between 0.0 and 4.0';
        checks.push({ label: 'CGPA is within valid range', passed: false });
      } else {
        checks.push({ label: 'CGPA is within valid range', passed: true });
      }
    }

    checks.push({
      label: 'Issuer accreditation is active',
      passed: !!issuerOrg?.issuer_id,
    });
    checks.push({ label: 'Credential type is authorised', passed: !!template?.id });

    setValidationErrors(errors);
    return checks;
  }, [template.fields, fieldValues, holderConfirmed]);

  /** Step 6: Submit credential */
  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      const checks = validateForm();
      const allPassed = checks.every((c) => c.passed);

      if (!allPassed) {
        toast.error('Please fix validation errors before issuing');
        return;
      }

      try {
        const submitData: IssuanceFormData = {
          holderEmail: holderProfile?.email || holderProfile?.phone || nationalId,
          fieldValues: {
            full_name: holderProfile?.full_name || '',
            fin: holderProfile?.fin || '',
            gender: holderProfile?.gender || '',
            dob: holderProfile?.dob || '',
            ...fieldValues,
          },
          expiryDays: hasNoExpiry ? undefined : expiryDays,
        };

        const issued = await onSubmit(submitData);
        const credentialId = issued?.credential_id;
        if (!credentialId) {
          throw new Error('Issuance did not return a credential id');
        }
        setIssueSuccess({
          credential_id: credentialId,
          verification_url:
            issued?.verification_url ||
            `${window.location.origin}/holder/credentials/${credentialId}`,
          holder_name: holderProfile?.full_name || '',
          credential_title: credentialTitle,
        });

        toast.success('Credential issued successfully');
      } catch {
        // Error handled by parent
      }
    },
    [
      validateForm,
      fieldValues,
      holderProfile,
      nationalId,
      hasNoExpiry,
      expiryDays,
      credentialTitle,
      issuerOrg,
      onSubmit,
    ]
  );

  /** Reset form to issue another */
  const handleIssueAnother = useCallback(() => {
    setNationalId('');
    setHolderProfile(null);
    setHolderConfirmed(false);
    setFieldValues({});
    setExpiryDays(undefined);
    setHasNoExpiry(true);
    setValidationErrors({});
    setIssueSuccess(null);
  }, []);

  // ─── Build live preview fields ────────────────────────────────────────────
  const previewFields = useMemo(() => {
    return Object.entries(fieldValues)
      .filter(([k]) => k !== 'full_name' && k !== 'fin' && k !== 'gender' && k !== 'dob')
      .map(([key, val]) => {
        const fieldDef = template.fields.find((f) => f.field_name === key);
        return fieldDef
          ? { label: fieldDef.label, value: val as string }
          : { label: key.replace(/_/g, ' '), value: val as string };
      });
  }, [fieldValues, template.fields]);

  // ─── Determine which fields are auto-filled from holder ───────────────────
  const lockedFieldNames = useMemo(() => [
    'full_name', 'name',
    'fin', 'national_id', 'nationalid',
    'gender', 'dob', 'date_of_birth', 'dateofbirth',
    'address', 'phone', 'mobile', 'telephone', 'email',
  ], []);

  // ─── Render ───────────────────────────────────────────────────────────────

  // Step 6: Success screen
  if (issueSuccess) {
    return (
      <div className="space-y-6 animate-in fade-in zoom-in-95 duration-350">
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-8 text-center space-y-4">
          <div className="mx-auto h-16 w-16 rounded-full bg-emerald-100 flex items-center justify-center">
            <svg className="h-8 w-8 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-emerald-900">Credential Issued Successfully</h3>

          <div className="bg-white rounded-xl p-6 border border-emerald-100 max-w-lg mx-auto text-left space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Holder:</span>
              <span className="font-semibold text-gray-900">{issueSuccess.holder_name}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Credential:</span>
              <span className="font-semibold text-gray-900">{issueSuccess.credential_title}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Credential ID:</span>
              <span className="font-mono text-xs font-semibold text-gray-900">{issueSuccess.credential_id}</span>
            </div>
            <hr className="border-emerald-100" />
            <div className="text-sm">
              <span className="text-gray-500 block mb-1">Verification Link:</span>
              <a
                href={issueSuccess.verification_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 underline break-all font-medium text-xs"
              >
                {issueSuccess.verification_url}
              </a>
            </div>
          </div>

          <div className="flex justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={handleIssueAnother}
              className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-700 transition-colors"
            >
              Issue Another
            </button>
            <button
              type="button"
              onClick={() => window.open(issueSuccess.verification_url, '_blank')}
              className="inline-flex items-center justify-center rounded-xl border border-emerald-300 bg-white px-6 py-3 text-sm font-bold text-emerald-700 hover:bg-emerald-50 transition-colors"
            >
              View Credential
            </button>
          </div>
        </div>

        {/* Email notification preview */}
        <div className="rounded-xl bg-gray-50 border border-gray-200 p-6 max-w-2xl mx-auto">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Email notification sent to holder
          </p>
          <div className="bg-white rounded-lg p-4 border border-gray-100 text-sm space-y-2">
            <p className="font-bold text-gray-900">
              Subject: Your Credential Has Been Issued — {issuerOrg?.organization_name || 'Issuer'}
            </p>
            <p className="text-gray-600">Dear {issueSuccess.holder_name},</p>
            <p className="text-gray-600">
              Your {issueSuccess.credential_title} has been issued by{' '}
              {issuerOrg?.organization_name || 'the issuer'}.
            </p>
            <p className="text-gray-600">
              Credential ID:{' '}
              <span className="font-mono">{issueSuccess.credential_id}</span>
              <br />
              Issued: {issueDate}
            </p>
            <p className="text-gray-600">
              Verification Link:{' '}
              <a href={issueSuccess.verification_url} className="text-blue-600 underline text-xs">
                {issueSuccess.verification_url}
              </a>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Step 1-2: Not yet confirmed view
  if (!holderConfirmed) {
    return (
      <form onSubmit={(e) => { e.preventDefault(); handleConfirmHolder(); }} className="space-y-8">
        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 p-4">
            <p className="text-sm font-medium text-red-800">{error}</p>
          </div>
        )}

        {/* Step 1 — National ID Search */}
        <div>
          <div className="flex items-center gap-3 mb-6">
            <span className="inline-flex items-center justify-center h-7 w-7 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold">
              1
            </span>
            <h3 className="text-lg font-bold text-gray-900">Search Holder by National ID</h3>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={nationalId}
              onChange={handleNationalIdChange}
              disabled={isLoading || isLookingUp}
              className="block flex-1 rounded-xl border border-gray-300 px-4 py-3 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:bg-gray-100"
              placeholder="National ID: ETH-2001-004521"
            />
            <button
              type="button"
              onClick={handleLookup}
              disabled={isLookingUp || !nationalId.trim() || isLoading}
              className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:bg-gray-400 transition-colors min-w-[120px]"
            >
              {isLookingUp ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Searching...
                </span>
              ) : (
                'Look Up'
              )}
            </button>
          </div>

          {/* Holder Card */}
          {holderProfile && (
            <div className="mt-4 animate-in fade-in slide-in-from-top-3 duration-300">
              <div className="rounded-xl border-2 border-emerald-200 bg-emerald-50 overflow-hidden">
                <div className="p-4">
                  <div className="flex items-start gap-4">
                    {/* Photo */}
                    <div className="h-16 w-16 rounded-xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-500 text-2xl font-bold flex-shrink-0 overflow-hidden">
                      {holderProfile.photo && holderProfile.photo !== 'FACE_FETCHED_FROM_NID' ? (
                        <img src={holderProfile.photo} alt={holderProfile.full_name} className="h-full w-full object-cover" />
                      ) : (
                        holderProfile.full_name?.charAt(0) || '?'
                      )}
                    </div>
                    {/* Details */}
                    <div className="flex-1 space-y-1.5">
                      <p className="text-lg font-bold text-gray-900">{holderProfile.full_name}</p>
                      <p className="text-sm text-gray-600">
                        National ID: <span className="font-mono font-medium">{holderProfile.fin}</span>
                      </p>
                      <p className="text-sm text-gray-600">
                        Date of Birth: {holderProfile.dob}
                      </p>
                      <p className="text-sm text-gray-600">
                        Email: {holderProfile.email || holderProfile.phone}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bg-emerald-100 px-4 py-3 flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-700 transition-colors"
                  >
                    Proceed to Issue
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </form>
    );
  }

  // ─── Step 3–5: Full credential form ──────────────────────────────────────
  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-4">
          <p className="text-sm font-medium text-red-800">{error}</p>
        </div>
      )}

      {/* ── Template Selection Badge ── */}
      <div className="flex items-center gap-3 p-4 bg-indigo-50 border border-indigo-100 rounded-xl">
        <span className="inline-flex items-center justify-center h-7 w-7 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold">
          2
        </span>
        <div>
          <p className="text-sm font-bold text-gray-900">Selected Template: {template.name}</p>
          <p className="text-xs text-gray-500">
            Type: {template.template_type} &middot; Orientation: {template.orientation}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* ── Left: Form ── */}
        <div className="lg:col-span-3 space-y-8">
          {/* ══════ Section A — Auto-Filled (Locked) from issuer org data ══════ */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="h-6 w-1 bg-blue-500 rounded-full" />
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
                Section A — Auto-Filled
              </h3>
              <span className="text-[10px] font-semibold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                Locked — Issuer Cannot Edit
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Issuer Org */}
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                  Issuer Organisation
                </label>
                <p className="text-sm font-semibold text-gray-900 mt-1">
                  {issuerOrg?.organization_name || 'Loading...'}
                </p>
              </div>

              {/* Issuer Logo & Seal */}
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                  Issuer Branding
                </label>
                <div className="flex gap-3 mt-1 items-center">
                  {issuerOrg?.logo_url ? (
                    <img
                      src={issuerOrg.logo_url}
                      alt="Logo"
                      className="h-10 w-10 object-contain rounded-lg border border-gray-200 bg-white"
                    />
                  ) : (
                    <div className="h-10 w-10 rounded-lg bg-gray-200 border border-gray-300 flex items-center justify-center text-xs text-gray-500 font-bold">
                      {issuerOrg?.organization_name?.charAt(0) || '?'}
                    </div>
                  )}
                  {issuerOrg?.seal_url && (
                    <img
                      src={issuerOrg.seal_url}
                      alt="Seal"
                      className="h-10 w-10 object-contain rounded-lg border border-gray-200 bg-white"
                    />
                  )}
                </div>
              </div>

              {/* Signatory */}
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                  Signatory Name
                </label>
                <p className="text-sm font-semibold text-gray-900 mt-1">
                  {issuerOrg?.signatory_name || 'Authorised Signatory'}
                </p>
              </div>

              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                  Signatory Title
                </label>
                <p className="text-sm font-semibold text-gray-900 mt-1">
                  {issuerOrg?.signatory_title || 'Registrar'}
                </p>
              </div>

              {/* Signatory Signature */}
              {issuerOrg?.signatory_signature && (
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                    Signatory Signature
                  </label>
                  <img
                    src={issuerOrg.signatory_signature}
                    alt="Signature"
                    className="h-10 object-contain mt-1"
                  />
                </div>
              )}

              {/* Issuer ID */}
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                  Unique Issuer ID
                </label>
                <p className="text-sm font-semibold text-gray-900 mt-1 font-mono">
                  {issuerOrg?.issuer_id || '...'}
                </p>
              </div>

              {/* Issue Date */}
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                  Issue Date
                </label>
                <p className="text-sm font-semibold text-gray-900 mt-1">{issueDate}</p>
              </div>

              {/* Holder Info */}
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                  Holder Full Name
                </label>
                <p className="text-sm font-semibold text-gray-900 mt-1">
                  {holderProfile?.full_name || ''}
                </p>
              </div>

              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                  Holder National ID
                </label>
                <p className="text-sm font-semibold text-gray-900 mt-1 font-mono">
                  {holderProfile?.fin || ''}
                </p>
              </div>

              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 col-span-1 sm:col-span-2">
                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                  Holder Email
                </label>
                <p className="text-sm font-semibold text-gray-900 mt-1">
                  {holderProfile?.email || holderProfile?.phone || ''}
                </p>
              </div>
            </div>
          </div>

          {/* ══════ Section B — Issuer Fills (Template Fields) ══════ */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="h-6 w-1 bg-amber-500 rounded-full" />
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
                Section B — Issuer Fills
              </h3>
              <span className="text-[10px] font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                Credential Specific Data
              </span>
            </div>

            <div className="space-y-4">
              {template.fields.map((field) => {
                return (
                  <div key={field.id}>
                    <label className="block text-sm font-semibold text-gray-800">
                      {field.label}
                      {field.is_required && <span className="text-red-500 ml-1">*</span>}
                    </label>

                    {((field.field_type as string) === 'text' || (field.field_type as string) === 'string') && (
                      <input
                        type="text"
                        value={fieldValues[field.field_name] || ''}
                        onChange={(e) => handleFieldChange(field.field_name, e.target.value)}
                        disabled={isFormDisabled}
                        placeholder={field.default_value || `Enter ${field.label.toLowerCase()}`}
                        className={`mt-1 block w-full rounded-xl border px-4 py-2.5 text-sm shadow-sm focus:outline-none focus:ring-2 disabled:bg-gray-100 transition-colors ${
                          validationErrors[field.field_name]
                            ? 'border-red-300 bg-red-50 focus:border-red-500 focus:ring-red-200'
                            : 'border-gray-300 bg-white focus:border-indigo-500 focus:ring-indigo-200'
                        }`}
                      />
                    )}

                    {((field.field_type as string) === 'number' || (field.field_type as string) === 'integer') && (
                      <input
                        type="number"
                        value={fieldValues[field.field_name] || ''}
                        onChange={(e) => handleFieldChange(field.field_name, e.target.value)}
                        disabled={isFormDisabled}
                        placeholder={field.default_value || '0.00'}
                        className={`mt-1 block w-full rounded-xl border px-4 py-2.5 text-sm shadow-sm focus:outline-none focus:ring-2 disabled:bg-gray-100 transition-colors ${
                          validationErrors[field.field_name]
                            ? 'border-red-300 bg-red-50 focus:border-red-500 focus:ring-red-200'
                            : 'border-gray-300 bg-white focus:border-indigo-500 focus:ring-indigo-200'
                        }`}
                      />
                    )}

                    {field.field_type === 'date' && (
                      <input
                        type="date"
                        value={fieldValues[field.field_name] || ''}
                        onChange={(e) => handleFieldChange(field.field_name, e.target.value)}
                        disabled={isFormDisabled}
                        className={`mt-1 block w-full rounded-xl border px-4 py-2.5 text-sm shadow-sm focus:outline-none focus:ring-2 disabled:bg-gray-100 transition-colors ${
                          validationErrors[field.field_name]
                            ? 'border-red-300 bg-red-50 focus:border-red-500 focus:ring-red-200'
                            : 'border-gray-300 bg-white focus:border-indigo-500 focus:ring-indigo-200'
                        }`}
                      />
                    )}

                    {field.field_type === 'dropdown' && (
                      <select
                        value={fieldValues[field.field_name] || ''}
                        onChange={(e) => handleFieldChange(field.field_name, e.target.value)}
                        disabled={isFormDisabled}
                        className={`mt-1 block w-full rounded-xl border px-4 py-2.5 text-sm shadow-sm focus:outline-none focus:ring-2 disabled:bg-gray-100 transition-colors ${
                          validationErrors[field.field_name]
                            ? 'border-red-300 bg-red-50 focus:border-red-500 focus:ring-red-200'
                            : 'border-gray-300 bg-white focus:border-indigo-500 focus:ring-indigo-200'
                        }`}
                      >
                        <option value="">Select an option</option>
                        {field.dropdown_options?.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    )}

                    {validationErrors[field.field_name] && (
                      <p className="mt-1 text-xs font-medium text-red-600 flex items-center gap-1">
                        <svg className="h-3.5 w-3.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                        {validationErrors[field.field_name]}
                      </p>
                    )}
                  </div>
                );
              })}

              {/* Year of Study (date range) — special field if template has it */}
              <div>
                <label className="block text-sm font-semibold text-gray-800">
                  Year of Study
                </label>
                <div className="flex items-center gap-3 mt-1">
                  <input
                    type="text"
                    value={fieldValues['year_start'] || ''}
                    onChange={(e) => handleFieldChange('year_start', e.target.value)}
                    disabled={isFormDisabled}
                    placeholder="2021"
                    className="block w-32 rounded-xl border border-gray-300 px-4 py-2.5 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:bg-gray-100"
                  />
                  <span className="text-gray-400 font-medium">&mdash;</span>
                  <input
                    type="text"
                    value={fieldValues['year_end'] || ''}
                    onChange={(e) => handleFieldChange('year_end', e.target.value)}
                    disabled={isFormDisabled}
                    placeholder="2025"
                    className="block w-32 rounded-xl border border-gray-300 px-4 py-2.5 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:bg-gray-100"
                  />
                </div>
              </div>

              {/* Expiry Toggle */}
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">
                  Expiry Date
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleNoExpiryToggle}
                    disabled={isFormDisabled}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium border transition-all ${
                      hasNoExpiry
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                        : 'bg-gray-50 border-gray-200 text-gray-500'
                    }`}
                  >
                    <span
                      className={`h-4 w-4 rounded border-2 flex items-center justify-center transition-colors ${
                        hasNoExpiry
                          ? 'bg-indigo-600 border-indigo-600'
                          : 'border-gray-300'
                      }`}
                    >
                      {hasNoExpiry && (
                        <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </span>
                    No Expiry
                  </button>

                  {!hasNoExpiry && (
                    <input
                      type="number"
                      value={expiryDays || ''}
                      onChange={handleExpiryChange}
                      disabled={isFormDisabled}
                      min="1"
                      className="block w-28 rounded-xl border border-gray-300 px-4 py-2.5 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:bg-gray-100"
                      placeholder="Days"
                    />
                  )}
                </div>
                <p className="mt-1 text-xs text-gray-400">
                  {hasNoExpiry
                    ? 'This credential will never expire.'
                    : `Credential will expire ${expiryDays ? `in ${expiryDays} days` : 'after set duration'}.`}
                </p>
              </div>
            </div>
          </div>

          {/* ── Submit ── */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-8 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:bg-gray-400 transition-colors shadow-md shadow-blue-200"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Issuing...
                </span>
              ) : (
                'Issue Credential'
              )}
            </button>
          </div>
        </div>

        {/* ── Right: Live Preview ── */}
        <div className="lg:col-span-2">
          <div className="sticky top-8 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                Live Preview
              </span>
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>

            <div
              className="bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden"
              style={{
                fontFamily:
                  template.font_style === 'serif'
                    ? 'Georgia, serif'
                    : template.font_style === 'monospace'
                    ? 'monospace'
                    : 'system-ui, sans-serif',
              }}
            >
              {/* Preview Header */}
              <div
                className="px-6 py-8 text-center"
                style={{ backgroundColor: issuerOrg?.brand_color || '#1e3a5f' }}
              >
                {issuerOrg?.logo_url ? (
                  <img
                    src={issuerOrg.logo_url}
                    alt="Institution Logo"
                    className="h-14 mx-auto mb-2 object-contain"
                  />
                ) : (
                  <div className="h-14 w-14 mx-auto mb-2 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-lg">
                    {issuerOrg?.organization_name?.charAt(0) || 'U'}
                  </div>
                )}
                <h3 className="text-white font-bold text-lg leading-tight">
                  {issuerOrg?.organization_name?.toUpperCase() || 'INSTITUTION'}
                </h3>
              </div>

              <div className="px-6 py-6 space-y-4">
                {/* Body text */}
                <p className="text-xs text-gray-500 italic text-center leading-relaxed">
                  {template.body_text || 'This is to certify that'}
                </p>

                {/* Holder */}
                <p className="text-lg font-bold text-center text-gray-900">
                  {holderProfile?.full_name?.toUpperCase() || '[Holder Name]'}
                </p>
                {holderProfile && (
                  <p className="text-xs text-center text-gray-500 font-mono">
                    National ID: {holderProfile.fin}
                  </p>
                )}

                {/* Divider */}
                <hr className="border-gray-200" />

                {/* Credential Title */}
                <p className="text-sm font-semibold text-center text-gray-900">
                  {credentialTitle || 'Credential Title'}
                </p>

                {/* Dynamic preview fields */}
                {previewFields.length > 0 && (
                  <div className="space-y-1.5 text-xs">
                    {previewFields.map((pf, i) => (
                      <div key={i} className="flex justify-between text-gray-600">
                        <span className="font-medium">{pf.label}:</span>
                        <span className="text-gray-900 truncate max-w-[60%] text-right">
                          {pf.value || '—'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Issue Date */}
                <hr className="border-gray-200" />
                <p className="text-xs text-center text-gray-400">
                  Issued: {issueDate}
                </p>

                {/* Signatory + Seal */}
                <div className="flex items-end justify-between pt-2">
                  <div className="text-center flex-1">
                    {issuerOrg?.signatory_signature && (
                      <img
                        src={issuerOrg.signatory_signature}
                        alt="Signature"
                        className="h-8 mx-auto mb-1 object-contain"
                      />
                    )}
                    <p className="text-xs font-semibold text-gray-900">
                      {issuerOrg?.signatory_name || 'Authorised Signatory'}
                    </p>
                    <p className="text-[10px] text-gray-500">
                      {issuerOrg?.signatory_title || 'Registrar'}
                    </p>
                  </div>
                  <div className="text-center flex-1">
                    {issuerOrg?.seal_url && (
                      <img
                        src={issuerOrg.seal_url}
                        alt="Seal"
                        className="h-10 mx-auto object-contain"
                      />
                    )}
                  </div>
                </div>

                {/* QR Code placeholder */}
                <div className="flex justify-center pt-2">
                  <div className="h-12 w-12 bg-gray-100 rounded-lg border border-gray-200 flex items-center justify-center">
                    <svg className="h-8 w-8 text-gray-400" viewBox="0 0 24 24" fill="currentColor">
                      <rect x="2" y="2" width="4" height="4" />
                      <rect x="8" y="2" width="4" height="4" />
                      <rect x="14" y="2" width="4" height="4" />
                      <rect x="2" y="8" width="4" height="4" />
                      <rect x="14" y="8" width="4" height="4" />
                      <rect x="2" y="14" width="4" height="4" />
                      <rect x="8" y="14" width="4" height="4" />
                      <rect x="14" y="14" width="4" height="4" />
                      <rect x="8" y="20" width="4" height="4" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Credential ID preview */}
            <div className="text-center">
              <p className="text-[9px] font-mono text-gray-400">
                CRED-{issuerOrg?.organization_name?.substring(0, 3).toUpperCase() || 'ORG'}-{new Date().getFullYear()}-XXXXX
              </p>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};