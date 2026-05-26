/**
 * QR Code Scanner Input for Verifier Portal
 * Allows verifiers to scan or paste QR code data
 */

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { QrCode, Zap } from 'lucide-react';
import { useVerifierSharing } from '../sharing.hook';

interface QRScannerInputProps {
  onCredentialScanned?: (shareToken: string) => void;
}

const SHARE_TOKEN_PATTERN = /^[A-Za-z0-9_-]{32,128}$/;

function extractShareToken(value: string): string | null {
  const raw = value.trim();
  if (!raw) return null;
  if (SHARE_TOKEN_PATTERN.test(raw)) return raw;

  try {
    const url = new URL(raw);
    const pathParts = url.pathname.split('/').filter(Boolean);
    const shareIdx = pathParts.indexOf('share');
    if (shareIdx >= 0 && pathParts[shareIdx + 1]) {
      const token = pathParts[shareIdx + 1];
      if (SHARE_TOKEN_PATTERN.test(token)) return token;
    }
    const token = url.searchParams.get('share_token') || url.searchParams.get('token');
    if (token && SHARE_TOKEN_PATTERN.test(token)) return token;
  } catch {
    // no-op; treated as invalid token format
  }

  return null;
}

export const QRScannerInput: React.FC<QRScannerInputProps> = ({ onCredentialScanned }) => {
  const { scanCredentialQR, loading, error } = useVerifierSharing();
  const [qrData, setQrData] = useState('');
  const [scanned, setScanned] = useState(false);

  const handleScan = async () => {
    if (!qrData.trim()) {
      return;
    }

    try {
      const result = await scanCredentialQR(qrData);
      setScanned(true);
      
      const shareToken = extractShareToken(result.share_url || qrData);
      if (shareToken) {
        onCredentialScanned?.(shareToken);
      }
    } catch (err) {
      // Error is handled by the hook
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setQrData(text);
    } catch (err) {
      console.error('Failed to read clipboard:', err);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">Scan or Paste QR Code</label>
        <div className="flex gap-2">
          <Input
            placeholder="Paste QR code URL or data here..."
            value={qrData}
            onChange={(e) => {
              setQrData(e.target.value);
              setScanned(false);
            }}
            disabled={loading}
          />
          <Button
            onClick={handlePaste}
            variant="outline"
            disabled={loading}
            title="Paste from clipboard"
          >
            Paste
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
          {error}
        </div>
      )}

      <Button
        onClick={handleScan}
        disabled={loading || !qrData.trim()}
        className="w-full flex items-center gap-2"
      >
        <QrCode size={18} />
        {loading ? 'Scanning...' : 'Scan Credential'}
      </Button>

      {scanned && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-600 flex items-center gap-2">
          <Zap size={16} />
          Credential scanned successfully!
        </div>
      )}
    </div>
  );
};
