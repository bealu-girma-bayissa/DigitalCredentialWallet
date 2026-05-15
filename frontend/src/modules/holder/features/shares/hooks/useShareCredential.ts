import { useCallback, useState } from 'react';
import { sharesApi } from '../shares.api';
import type { SharePresentationPayload } from '../shares.types';

interface GeneratedShare {
  id: string;
  url: string;
  qrDataUrl: string;
  shortCode: string;
  expiresAt: string;
}

interface ShareState {
  step: 'select' | 'fields' | 'generated';
  selectedCredentials: Array<{
    id: string;
    type: string;
    claims?: Record<string, unknown>;
    data?: Record<string, unknown>;
    organization?: { name?: string };
  }>;
  selectedFields: string[];
  expiresIn: number;
  isGenerating: boolean;
  generatedShare: GeneratedShare | null;
  error: string | null;
}

export const useShareCredential = () => {
  const [state, setState] = useState<ShareState>({
    step: 'select',
    selectedCredentials: [],
    selectedFields: [],
    expiresIn: 7,
    isGenerating: false,
    generatedShare: null,
    error: null,
  });

  const generateShareAPI = useCallback(async (
    credentialIds: string[],
    disclosedClaims: string[],
    expiresInMinutes: number
  ): Promise<GeneratedShare> => {
    const presentation = await sharesApi.createPresentation(
      credentialIds,
      disclosedClaims,
      expiresInMinutes
    );

    const baseUrl = window.location.origin;
    const shareLink = `${baseUrl}/verify/p/${presentation.id}`;
    const shortCode = presentation.id.split('-').pop() || presentation.id.substring(0, 8);
    const qrDataUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(shareLink)}`;

    return {
      id: presentation.id,
      url: shareLink,
      qrDataUrl,
      shortCode,
      expiresAt: new Date(Date.now() + expiresInMinutes * 60 * 1000).toISOString(),
    };
  }, []);

  const handleGenerate = useCallback(async (
    credentialIds?: string[],
    disclosedClaims?: string[],
    expiresInMinutes?: number
  ) => {
    const ids = credentialIds || state.selectedCredentials.map(c => c.id);
    const claims = disclosedClaims || state.selectedFields;
    const minutes = expiresInMinutes || state.expiresIn * 24 * 60;

    if (ids.length === 0) {
      setState(prev => ({ ...prev, error: 'Please select at least one credential' }));
      throw new Error('No credentials selected');
    }
    if (!claims || claims.length === 0) {
      setState(prev => ({ ...prev, error: 'Please select at least one field to share' }));
      throw new Error('No fields selected');
    }

    setState(prev => ({ ...prev, isGenerating: true, error: null }));

    try {
      const result = await generateShareAPI(ids, claims, minutes);
      setState(prev => ({
        ...prev,
        generatedShare: result,
        step: 'generated',
        isGenerating: false,
      }));
      return result;
    } catch (err: any) {
      const message = err.response?.data?.detail || err.message || 'Failed to generate share';
      setState(prev => ({ ...prev, error: message, isGenerating: false }));
      throw err;
    }
  }, [generateShareAPI, state.selectedCredentials, state.selectedFields, state.expiresIn]);

  const copyToClipboard = useCallback(async (text: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      console.error('Failed to copy:', err);
      return false;
    }
  }, []);

  const downloadQR = useCallback((qrDataUrl: string, filename: string) => {
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = filename;
    link.click();
  }, []);

  const reset = useCallback(() => {
    setState({
      step: 'select',
      selectedCredentials: [],
      selectedFields: [],
      expiresIn: 7,
      isGenerating: false,
      generatedShare: null,
      error: null,
    });
  }, []);

  return {
    ...state,
    setStep: (step: ShareState['step']) => setState(prev => ({ ...prev, step })),
    setSelectedCredentials: (creds: ShareState['selectedCredentials']) => setState(prev => ({ ...prev, selectedCredentials: creds })),
    setSelectedFields: (fields: string[]) => setState(prev => ({ ...prev, selectedFields: fields })),
    setExpiresIn: (days: number) => setState(prev => ({ ...prev, expiresIn: days })),
    toggleCredential: (cred: ShareState['selectedCredentials'][0]) => {
      setState(prev => ({
        ...prev,
        selectedCredentials: prev.selectedCredentials.some(c => c.id === cred.id)
          ? prev.selectedCredentials.filter(c => c.id !== cred.id)
          : [...prev.selectedCredentials, cred],
      }));
    },
    toggleField: (field: string) => {
      setState(prev => ({
        ...prev,
        selectedFields: prev.selectedFields.includes(field)
          ? prev.selectedFields.filter(f => f !== field)
          : [...prev.selectedFields, field],
      }));
    },
    handleGenerate,
    copyToClipboard,
    downloadQR,
    reset,
  };
};
