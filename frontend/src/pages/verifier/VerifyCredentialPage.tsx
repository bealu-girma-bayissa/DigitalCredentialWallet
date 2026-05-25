/**
 * Verify Credential Page (Refactored)
 * 
 * Modern verifier interface for scanning and verifying credentials
 * Supports QR code upload, camera scanning, and manual entry
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { VerifierPageShell } from '@/modules/verifier/layout/VerifierPageShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/use-toast';
import { 
  ShieldCheck, 
  QrCode, 
  Upload,
  Camera,
  Loader,
  AlertCircle
} from 'lucide-react';
import { 
  QRUploadTab, 
  QRCameraTab, 
  ManualEntryTab, 
  VerificationResult 
} from '@/modules/verifier/features/verify/components';
import { verifyApi } from '@/modules/verifier/features/verify/verify.api';
import jsQR from 'jsqr';

interface VerificationData {
  verification_result_id: string;
  presentation_id: string;
  holder_did: string;
  status: 'verified' | 'failed';
  verified_claims: Record<string, any>;
  credential_disclosures: Array<{
    credential_id: string;
    credential_uuid: string;
    credential_type: string;
    disclosed_claims: string[];
    issuer_org: string;
    expires_at: string;
    credential_status: string;
  }>;
  validity_checks: Array<{
    credential_id: string;
    credential_type: string;
    issuer: string;
    checks: Array<{
      name: string;
      status: 'passed' | 'failed';
      message?: string;
    }>;
  }>;
}

export function VerifyCredentialPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'manual' | 'upload' | 'camera'>('manual');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [manualInput, setManualInput] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationData, setVerificationData] = useState<VerificationData | null>(null);
  const [error, setError] = useState<string | undefined>(undefined);

  // Extract presentation ID from URL or text
  const extractPresentationId = (input: string): string | null => {
    if (!input) return null;
    
    // Case 1: Direct UUID format
    const uuidRegex = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
    const uuidMatch = input.match(uuidRegex);
    if (uuidMatch) {
      return uuidMatch[0];
    }

    // Case 2: JSON credential object - extract id field
    if (input.trim().startsWith('{')) {
      try {
        const jsonData = JSON.parse(input);
        const id = jsonData.id || jsonData.presentation_id || jsonData.credential_id;
        if (id && typeof id === 'string') {
          const match = id.match(uuidRegex);
          if (match) return match[0];
        }
      } catch (parseErr) {
        console.error('Failed to parse JSON:', parseErr);
      }
    }

    return null;
  };

  // Handle QR code from image
  const handleImageUpload = async (file: File) => {
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const imageData = e.target?.result as string;
        setUploadedImage(imageData);

        const img = new Image();
        img.onload = async () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0);
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height);
            if (code) {
              // Extract presentation ID from QR code data
              const presentationId = extractPresentationId(code.data);
              if (presentationId) {
                await handleVerification(presentationId);
              } else {
                setError('Invalid QR code format. Please ensure the QR code contains a valid presentation ID or verification URL.');
              }
            } else {
              setError('No QR code found in image');
            }
          }
        };
        img.src = imageData;
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      setError(err.message || 'Failed to process image');
    }
  };

  // Handle QR code from camera
  const handleCameraScan = async (decodedText: string) => {
    // Extract presentation ID from QR code data
    const presentationId = extractPresentationId(decodedText);
    if (presentationId) {
      await handleVerification(presentationId);
    } else {
      setError('Invalid QR code format. Please ensure the QR code contains a valid presentation ID or verification URL.');
    }
  };

  // Handle manual entry
  const handleManualSubmit = async () => {
    if (!manualInput.trim()) {
      setError('Please enter a presentation ID, URL, or scan a QR code');
      return;
    }

    const presentationId = extractPresentationId(manualInput);
    if (!presentationId) {
      setError('Invalid format. Please enter a valid presentation ID, URL (e.g., https://wallet.et/verify/p/...), or JSON credential.');
      return;
    }
    await handleVerification(presentationId);
  };

  // Main verification logic
  const handleVerification = async (presentationId: string) => {
    setIsVerifying(true);
    setError(undefined);
    try {
      const result = await verifyApi.verifyPresentation(presentationId);
      // Ensure result has the correct structure
      if (result && typeof result === 'object') {
        setVerificationData(result as unknown as VerificationData);
      }
    } catch (err: any) {
      let errorMsg = 'Verification failed';
      
      if (err.response?.status === 404) {
        errorMsg = 'Presentation not found. Please check the ID or link and try again.';
      } else if (err.response?.data?.error) {
        errorMsg = err.response.data.error;
      } else if (err.response?.data?.detail) {
        errorMsg = err.response.data.detail;
      } else if (err.message) {
        errorMsg = err.message;
      }

      setError(errorMsg);
      toast({ 
        title: 'Verification Failed', 
        description: errorMsg, 
        variant: 'destructive' 
      });
    } finally {
      setIsVerifying(false);
    }
  };

  // Reset to initial state
  const handleReset = () => {
    setVerificationData(null);
    setError(undefined);
    setUploadedImage(null);
    setManualInput('');
    setActiveTab('manual');
  };

  if (verificationData) {
    return (
      <VerifierPageShell
        title="Verification Result"
        description="Review the verification details below."
        maxWidth="lg"
      >
        <VerificationResult
          status={verificationData.status}
          verifiedClaims={verificationData.verified_claims}
          credentialDisclosures={verificationData.credential_disclosures}
          validityChecks={verificationData.validity_checks}
          onReset={handleReset}
          onViewHistory={
            verificationData.verification_result_id
              ? () => navigate(`/verifier/history/${verificationData.verification_result_id}`)
              : undefined
          }
        />
      </VerifierPageShell>
    );
  }

  return (
    <VerifierPageShell
      title="Verify Credential"
      description="Scan or enter a credential to verify its authenticity."
      maxWidth="lg"
    >
      <Card className="border border-[#E2DDD4] rounded-2xl shadow-sm">
        <CardHeader>
          <CardTitle>Verification Methods</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
            <TabsList className="grid w-full grid-cols-3 mb-6">
              <TabsTrigger value="manual" className="gap-2">
                <QrCode className="h-4 w-4" />
                Manual Entry
              </TabsTrigger>
              <TabsTrigger value="upload" className="gap-2">
                <Upload className="h-4 w-4" />
                Upload QR
              </TabsTrigger>
              <TabsTrigger value="camera" className="gap-2">
                <Camera className="h-4 w-4" />
                Scan Camera
              </TabsTrigger>
            </TabsList>

            <TabsContent value="manual" className="space-y-4">
              <ManualEntryTab
                value={manualInput}
                onChange={setManualInput}
                onSubmit={handleManualSubmit}
                isProcessing={isVerifying}
                error={error}
              />
            </TabsContent>

            <TabsContent value="upload" className="space-y-4">
              <QRUploadTab
                uploadedImage={uploadedImage}
                onImageUpload={handleImageUpload}
                onClear={() => setUploadedImage(null)}
                isProcessing={isVerifying}
              />
              {error && (
                <div className="flex gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="camera" className="space-y-4">
              <QRCameraTab
                onScanSuccess={handleCameraScan}
                onError={setError}
                isProcessing={isVerifying}
              />
              {error && (
                <div className="flex gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}
            </TabsContent>
          </Tabs>

          {isVerifying && (
            <div className="flex items-center justify-center gap-2 p-4 bg-blue-50 border border-blue-200 rounded-lg mt-4">
              <Loader className="h-5 w-5 text-blue-600 animate-spin" />
              <span className="text-blue-700 font-medium">Verifying credential...</span>
            </div>
          )}
        </CardContent>
      </Card>
    </VerifierPageShell>
  );
}
