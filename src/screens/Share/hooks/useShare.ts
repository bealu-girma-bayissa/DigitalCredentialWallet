import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Linking, Share } from 'react-native';
import { credentialService } from '../../../services/credentials';
import { presentationService } from '../../../services/presentation';
import { getCredentialClaims, isShareable } from '../../../utils/uiHelpers';
import type { ShareResult } from '../types';
import type { DecentralizedCredential } from '@/src/types/credential';

export function useShare() {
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
        const keys = Object.keys(getCredentialClaims(credential));
        setSelectedClaims(keys);
        setClaimsError(undefined);
        setGenerateError(undefined);
        setResult(null);
    };

    const toggleClaim = (key: string) => {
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
        if (!selectedCredential) return;

        setIsGenerating(true);
        setGenerateError(undefined);
        try {
            const credentialClaims = getCredentialClaims(selectedCredential);
            const selectedClaimValues = selectedClaims.reduce<Record<string, unknown>>((acc, claim) => {
                if (Object.prototype.hasOwnProperty.call(credentialClaims, claim)) {
                    acc[claim] = credentialClaims[claim];
                }
                return acc;
            }, {});

            const presentation = await presentationService.createPresentation(
                [selectedCredential.id],
                null,
                null,
                selectedClaims,
                selectedClaimValues
            );

            const payload = presentation.presentation_jwt ?? JSON.stringify({
                disclosed_claims: selectedClaimValues,
            });
            const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=10&data=${encodeURIComponent(payload)}`;
            const shareLink = presentationService.generateShareLink(presentation.id);
            const shareCode = presentationService.generateShareCode(presentation.id);

            setResult({
                qrCodeUrl,
                shareLink,
                shareCode,
                credentialType: selectedCredential.render_metadata.title ?? selectedCredential.type,
                disclosedCount: selectedClaims.length,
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
        claimsError, isGenerating, generateError,
        result, copiedLink, copiedCode,
        loadCredentials, resetState,
        handleSelectCredential, toggleClaim, handleGenerate,
        handleCopyLink, handleCopyCode, handleNativeShare, handleOpenLink
    };
}
