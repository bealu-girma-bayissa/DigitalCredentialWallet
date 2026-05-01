import type { VerificationRequestDetail } from '@/holderapp/src/services/api/types';
import type { DecentralizedCredential } from '@/holderapp/src/types/credential';
import * as Clipboard from 'expo-clipboard';
import { useEffect, useMemo, useState } from 'react';
import { Linking, Share } from 'react-native';
import { credentialService } from '../../../services/credentials';
import { presentationService } from '../../../services/presentation';
import { verificationService } from '../../../services/verification';
import { getCredentialDisclosureClaims, isShareable } from '../../../utils/uiHelpers';
import type { ShareResult } from '../types';

interface UseShareOptions {
    verificationRequestId?: string;
}

const DEFAULT_EXPIRES_IN_MINUTES = 60;

function normalizeRequiredClaims(details: VerificationRequestDetail | null): string[] {
    if (!details) return [];
    const claims = details.required_claims ?? details.disclosed_claims ?? [];
    return Array.isArray(claims) ? claims : [];
}

export function useShare({ verificationRequestId }: UseShareOptions = {}) {
    const [credentials, setCredentials] = useState<DecentralizedCredential[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedCredential, setSelectedCredential] = useState<DecentralizedCredential | null>(null);
    const [selectedClaims, setSelectedClaims] = useState<string[]>([]);
    const [claimsError, setClaimsError] = useState<string | undefined>();
    const [isGenerating, setIsGenerating] = useState(false);
    const [generateError, setGenerateError] = useState<string | undefined>();
    const [result, setResult] = useState<ShareResult | null>(null);
    const [copiedLink, setCopiedLink] = useState(false);
    const [copiedCode, setCopiedCode] = useState(false);
    const [verificationRequestDetails, setVerificationRequestDetails] = useState<VerificationRequestDetail | null>(null);
    const [isLoadingRequest, setIsLoadingRequest] = useState(false);
    const [requestError, setRequestError] = useState<string | undefined>();

    const requiredClaims = useMemo(
        () => normalizeRequiredClaims(verificationRequestDetails),
        [verificationRequestDetails]
    );

    useEffect(() => {
        const loadRequestDetails = async () => {
            if (!verificationRequestId) {
                setVerificationRequestDetails(null);
                setRequestError(undefined);
                return;
            }

            setIsLoadingRequest(true);
            setRequestError(undefined);
            try {
                const details = await verificationService.getVerificationRequestDetails(verificationRequestId);
                setVerificationRequestDetails(details);
            } catch (error) {
                setVerificationRequestDetails(null);
                setRequestError(error instanceof Error ? error.message : 'Failed to load verification request.');
            } finally {
                setIsLoadingRequest(false);
            }
        };

        loadRequestDetails();
    }, [verificationRequestId]);

    const resetState = () => {
        setSelectedCredential(null);
        setSelectedClaims([]);
        setClaimsError(undefined);
        setGenerateError(undefined);
        setResult(null);
        setCopiedLink(false);
        setCopiedCode(false);
    };

    const loadCredentials = async () => {
        setIsLoading(true);
        try {
            const data = await credentialService.listCredentials();
            setCredentials(Array.isArray(data) ? data : []);
        } catch {
            setCredentials([]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSelectCredential = (credential: DecentralizedCredential) => {
        if (!isShareable(credential.status)) return;
        setSelectedCredential(credential);
        const keys = Object.keys(getCredentialDisclosureClaims(credential));
        setSelectedClaims(keys);

        const missingRequiredClaims = requiredClaims.filter((claim) => !keys.includes(claim));
        if (missingRequiredClaims.length > 0) {
            setClaimsError('This credential does not contain all required claims from the verifier request.');
        } else {
            setClaimsError(undefined);
        }
        setGenerateError(undefined);
        setResult(null);
    };

    const toggleClaim = (key: string) => {
        if (requiredClaims.includes(key) && selectedClaims.includes(key)) {
            setClaimsError(`${key} is required by the verifier and cannot be removed.`);
            return;
        }

        setSelectedClaims((prev) =>
            prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
        );
        setClaimsError(undefined);
    };

    const handleGenerate = async () => {
        if (selectedClaims.length === 0) {
            setClaimsError('Select at least one field to disclose.');
            return;
        }

        const missingRequiredClaims = requiredClaims.filter((claim) => !selectedClaims.includes(claim));
        if (missingRequiredClaims.length > 0) {
            setClaimsError('Select all required claims before continuing.');
            return;
        }

        if (!selectedCredential) return;

        // SECURITY: Check if credential is revoked before sharing
        const { validateCredentialForSharing } = await import('../../../services/credentials/revocationChecker');
        const validation = await validateCredentialForSharing(selectedCredential);
        if (!validation.valid) {
            setGenerateError(validation.reason || 'Credential cannot be shared');
            return;
        }

        setIsGenerating(true);
        setGenerateError(undefined);
        try {
            const credentialClaims = getCredentialDisclosureClaims(selectedCredential);
            const selectedClaimValues = selectedClaims.reduce<Record<string, unknown>>((acc, claim) => {
                if (Object.prototype.hasOwnProperty.call(credentialClaims, claim)) {
                    acc[claim] = credentialClaims[claim];
                }
                return acc;
            }, {});

            let presentationId = '';
            let status = 'pending';
            let isHolderInitiated = false;
            let verifierOrgName = verificationRequestDetails?.verifier_org_name;

            if (verificationRequestId) {
                const presentation = await presentationService.createPresentation(
                    [selectedCredential.id],
                    null,
                    verificationRequestId,
                    selectedClaims,
                    selectedClaimValues
                );
                presentationId = presentation.id;
                status = (presentation as { status?: string }).status ?? 'pending';
                verifierOrgName = (presentation as { verifier_org_name?: string }).verifier_org_name ?? verifierOrgName;
            } else {
                const generated = await verificationService.generateHolderPresentation({
                    credential_ids: [selectedCredential.id],
                    disclosed_claims: selectedClaims,
                    expires_in_minutes: DEFAULT_EXPIRES_IN_MINUTES,
                });
                presentationId = generated.id;
                status = generated.status;
                isHolderInitiated = generated.is_holder_initiated;
            }

            const shareLink = presentationService.generateShareLink(presentationId);
            const shareCode = presentationService.generateShareCode(presentationId);

            setResult({
                shareLink,
                shareCode,
                credentialType: selectedCredential.render_metadata.title ?? selectedCredential.type,
                disclosedCount: selectedClaims.length,
                status,
                verifierOrgName,
                purpose: verificationRequestDetails?.purpose,
                isHolderInitiated,
            });
        } catch (error) {
            setGenerateError(error instanceof Error ? error.message : 'Failed to generate presentation');
        } finally {
            setIsGenerating(false);
        }
    };

    const handleCopyLink = async () => {
        if (!result) return;
        await Clipboard.setStringAsync(result.shareLink);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2500);
    };

    const handleCopyCode = async () => {
        if (!result) return;
        await Clipboard.setStringAsync(result.shareCode);
        setCopiedCode(true);
        setTimeout(() => setCopiedCode(false), 2500);
    };

    const handleNativeShare = async () => {
        if (!result) return;
        try {
            await Share.share({
                message: `Here is my verified credential presentation:\n\n${result.shareLink}`,
                url: result.shareLink,
                title: `${result.credentialType} — Verified Credential`,
            });
        } catch { /* user cancelled */ }
    };

    const handleOpenLink = () => {
        if (!result) return;
        Linking.openURL(result.shareLink);
    };

    return {
        credentials, isLoading,
        selectedCredential, setSelectedCredential,
        selectedClaims, setSelectedClaims,
        requiredClaims,
        verificationRequestDetails,
        isLoadingRequest,
        requestError,
        claimsError, isGenerating, generateError,
        result, copiedLink, copiedCode,
        loadCredentials, resetState,
        handleSelectCredential, toggleClaim, handleGenerate,
        handleCopyLink, handleCopyCode, handleNativeShare, handleOpenLink
    };
}
