import { useState } from 'react';
import { verifyApi } from './verify.api';
import { 
  ScanResult, 
  VerificationResult, 
  ScanRequestPayload,
  VerificationRequestPayload,
  VerificationRequestResult,
  QRData
} from './verify.types';
import { buildScanPayload, mapVerificationError } from './verify.utils';
import { toast } from 'sonner';

export function useVerification() {
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const scanPresentation = async (input: string, source: 'manual' | 'qr' = 'manual') => {
    setIsVerifying(true);
    setError(null);
    try {
      const payload = buildScanPayload(input, source);
      const result = await verifyApi.scanPresentation(payload);
      setVerificationResult(result);
      if (result.status === 'verified') {
        toast.success('Credential verified successfully');
      } else {
        toast.error('Credential verification failed');
      }
      return result;
    } catch (error: any) {
      const mappedError = mapVerificationError(error);
      setError(mappedError.message);
      toast.error(mappedError.message);
      throw mappedError;
    } finally {
      setIsVerifying(false);
    }
  };

  const scanPresentationByPayload = async (payload: ScanRequestPayload) => {
    setIsVerifying(true);
    setError(null);
    try {
      const result = await verifyApi.scanPresentation(payload);
      setVerificationResult(result);
      if (result.status === 'verified') {
        toast.success('Credential verified successfully');
      } else {
        toast.error('Credential verification failed');
      }
      return result;
    } catch (error: any) {
      const mappedError = mapVerificationError(error);
      setError(mappedError.message);
      toast.error(mappedError.message);
      throw mappedError;
    } finally {
      setIsVerifying(false);
    }
  };

  const createVerificationRequest = async (payload: VerificationRequestPayload) => {
    setIsVerifying(true);
    setError(null);
    try {
      const result = await verifyApi.createRequest(payload);
      const qrData = await verifyApi.getQrCode(result.id);
      return { request: result, qr: qrData };
    } catch (error: any) {
      const mappedError = mapVerificationError(error);
      setError(mappedError.message);
      toast.error(mappedError.message);
      throw mappedError;
    } finally {
      setIsVerifying(false);
    }
  };

  const reset = () => {
    setVerificationResult(null);
    setError(null);
  };

  return {
    isVerifying,
    verificationResult,
    error,
    scanPresentation,
    scanPresentationByPayload,
    createVerificationRequest,
    reset,
  };
}

export function useVerificationDetail(resultId: string | null) {
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const loadResult = async () => {
    if (!resultId) return;
    setIsLoading(true);
    try {
      const data = await verifyApi.getVerificationDetails(resultId);
      setResult(data);
    } catch (error: any) {
      toast.error('Failed to load verification details');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    result,
    isLoading,
    loadResult,
  };
}
