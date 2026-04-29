import React, { useRef, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Camera, X } from 'lucide-react';
import { Html5QrcodeScanner } from 'html5-qrcode';

interface QRCameraTabProps {
  onScanSuccess: (decodedText: string) => void;
  onError?: (error: string) => void;
  isProcessing?: boolean;
}

export function QRCameraTab({ onScanSuccess, onError, isProcessing }: QRCameraTabProps) {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      // Check if camera access is available
      const devices = await navigator.mediaDevices.enumerateDevices();
      const hasCamera = devices.some(device => device.kind === 'videoinput');
      
      if (!hasCamera) {
        onError?.('No camera device found. Please connect a camera and try again.');
        return;
      }

      scannerRef.current = new Html5QrcodeScanner(
        'qr-scanner',
        {
          fps: 10,
          qrbox: { width: 350, height: 350 },
          aspectRatio: 1,
          disableFlip: false,
          showTorchButtonIfSupported: true,
          rememberLastUsedCamera: true,
          supportedScanTypes: ['IMAGE', 'CAMERA'],
        },
        false
      );

      scannerRef.current.render(
        (decodedText) => {
          onScanSuccess(decodedText);
          stopCamera();
        },
        (error) => {
          // Ignore scanning errors during scanning
          console.debug('Scanning error:', error);
        }
      );

      setIsCameraActive(true);
    } catch (error: any) {
      console.error('Camera error:', error);
      
      let errorMsg = 'Failed to start camera';
      
      if (error.name === 'NotAllowedError' || error.name === 'PermissionDenied') {
        errorMsg = 'Camera permission denied. Please allow camera access in your browser settings.';
      } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
        errorMsg = 'No camera device found. Please connect a camera and try again.';
      } else if (error.name === 'NotSupportedError') {
        errorMsg = 'Camera is not supported in your browser. Please use a modern browser like Chrome, Firefox, or Safari.';
      } else if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
        errorMsg = 'Camera is already in use by another application. Please close other apps using the camera.';
      } else if (error.message) {
        errorMsg = error.message;
      }
      
      onError?.(errorMsg);
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (scannerRef.current) {
      try {
        scannerRef.current.clear();
      } catch (error) {
        console.error('Error stopping camera:', error);
      }
      scannerRef.current = null;
    }
    setIsCameraActive(false);
  };

  return (
    <div className="space-y-4">
      {!isCameraActive ? (
        <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:border-[#2EC4B6] transition-colors">
          <Camera className="h-12 w-12 mx-auto text-slate-400 mb-4" />
          <p className="font-semibold text-gray-900 mb-4">Scan QR Code with Camera</p>
          <div className="text-sm text-gray-600 mb-4">
            <p>Make sure:</p>
            <ul className="text-left inline-block mt-2 space-y-1">
              <li>✓ Camera is connected</li>
              <li>✓ Browser has camera permission</li>
              <li>✓ Using HTTPS or localhost</li>
            </ul>
          </div>
          <Button
            onClick={startCamera}
            disabled={isProcessing}
            className="bg-[#2EC4B6] hover:bg-[#1fa39f] text-white"
          >
            Start Camera
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-center">
            <div 
              id="qr-scanner" 
              className="rounded-lg overflow-hidden border-4 border-[#2EC4B6] shadow-lg"
              style={{ 
                width: '100%', 
                maxWidth: '450px',
                aspectRatio: '1 / 1'
              }}
            />
          </div>
          <div className="text-center text-sm text-gray-600 mb-4">
            Position the QR code within the square frame to scan
          </div>
          <Button
            variant="outline"
            onClick={stopCamera}
            disabled={isProcessing}
            className="w-full gap-2 border-[#2EC4B6] text-[#2EC4B6] hover:bg-[#2EC4B6] hover:text-white"
          >
            <X className="h-4 w-4" />
            Stop Camera
          </Button>
        </div>
      )}
    </div>
  );
}
