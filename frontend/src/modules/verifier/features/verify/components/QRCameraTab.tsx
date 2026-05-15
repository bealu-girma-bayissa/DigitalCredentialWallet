import React, { useRef, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Camera, X, AlertTriangle, Loader2 } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';

interface QRCameraTabProps {
  onScanSuccess: (decodedText: string) => void;
  onError?: (error: string) => void;
  isProcessing?: boolean;
}

export function QRCameraTab({ onScanSuccess, onError, isProcessing }: QRCameraTabProps) {
  const html5QrCodeScanner = useRef<Html5Qrcode | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isInitializing, setIsInitializing] = useState(false);

  // Stop camera on unmount
  useEffect(() => {
    return () => {
      if (html5QrCodeScanner.current && html5QrCodeScanner.current.isScanning) {
        html5QrCodeScanner.current.stop().catch(err => console.error('Cleanup Error:', err));
      }
    };
  }, []);

  // Effect to start camera after UI is rendered
  useEffect(() => {
    if (isCameraActive && !html5QrCodeScanner.current?.isScanning) {
      const initScanner = async () => {
        try {
          // Small delay to ensure DOM is ready
          await new Promise(r => setTimeout(r, 100));
          
          if (!document.getElementById('qr-reader')) {
            throw new Error('Scanner container not found');
          }

          if (!html5QrCodeScanner.current) {
            html5QrCodeScanner.current = new Html5Qrcode('qr-reader');
          }

          const config = { 
            fps: 10, 
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1.0
          };

          await html5QrCodeScanner.current.start(
            { facingMode: "environment" }, 
            config,
            (decodedText) => {
              onScanSuccess(decodedText);
              handleStop();
            },
            () => {} // Silent scan failures
          );
          
          setIsInitializing(false);
        } catch (err: any) {
          console.error('Scanner Init Error:', err);
          onError?.(err.message || 'Failed to initialize scanner');
          setIsCameraActive(false);
          setIsInitializing(false);
        }
      };

      initScanner();
    }
  }, [isCameraActive]);

  const handleStart = () => {
    if (!window.isSecureContext && window.location.hostname !== 'localhost') {
      onError?.('Camera access requires HTTPS or localhost.');
      return;
    }
    setIsInitializing(true);
    setIsCameraActive(true);
  };

  const handleStop = async () => {
    if (html5QrCodeScanner.current && html5QrCodeScanner.current.isScanning) {
      try {
        await html5QrCodeScanner.current.stop();
      } catch (err) {
        console.error('Stop Error:', err);
      }
    }
    setIsCameraActive(false);
    setIsInitializing(false);
  };

  return (
    <div className="space-y-4">
      {!isCameraActive ? (
        <div className="border-2 border-dashed border-slate-200 rounded-xl p-10 text-center hover:border-[#009A44] hover:bg-green-50/30 transition-all group">
          <div className="mx-auto w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mb-6 group-hover:bg-green-100 transition-colors">
            <Camera className="h-10 w-10 text-gray-500 group-hover:text-[#009A44]" />
          </div>
          
          <h3 className="text-xl font-bold text-gray-900 mb-2">Scan with Camera</h3>
          <p className="text-gray-500 max-w-xs mx-auto mb-8">
            Point your camera at a credential QR code to verify it instantly.
          </p>

          <Button
            onClick={handleStart}
            disabled={isProcessing || isInitializing}
            className="w-full max-w-xs bg-[#009A44] hover:bg-[#007a36] text-gray-900 h-12 text-lg shadow-md"
          >
            {isInitializing ? 'Starting...' : 'Open Scanner'}
          </Button>
          
          {hasPermission === false && (
            <div className="mt-4 flex items-center justify-center gap-2 text-red-600 text-sm font-medium">
              <AlertTriangle className="h-4 w-4" />
              Permission blocked. Please check site settings.
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="relative mx-auto max-w-[500px] aspect-square rounded-2xl overflow-hidden border-4 border-[#009A44] shadow-2xl bg-black">
            <div id="qr-reader" className="w-full h-full" />
            
            {isInitializing && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 text-gray-900 gap-4 z-10">
                <Loader2 className="h-8 w-8 animate-spin text-[#009A44]" />
                <p className="text-sm font-medium">Initializing camera...</p>
              </div>
            )}

            {/* Scanning Overlay */}
            {!isInitializing && (
              <div className="absolute inset-0 pointer-events-none border-[40px] border-black/40">
                <div className="w-full h-full border-2 border-[#009A44]/50 relative">
                  <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-[#009A44]"></div>
                  <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-[#009A44]"></div>
                  <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-[#009A44]"></div>
                  <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-[#009A44]"></div>
                  
                  <div className="absolute top-0 left-0 right-0 h-1 bg-[#009A44] shadow-[0_0_15px_#009A44] animate-[scan_2s_linear_infinite]"></div>
                </div>
              </div>
            )}
          </div>

          <div className="text-center">
            <Button
              variant="outline"
              onClick={handleStop}
              className="gap-2 border-red-200 text-red-600 hover:bg-red-50"
            >
              <X className="h-4 w-4" />
              Close Scanner
            </Button>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes scan {
          0% { top: 0; }
          100% { top: 100%; }
        }
        #qr-reader video {
          object-fit: cover !important;
          width: 100% !important;
          height: 100% !important;
        }
      `}} />
    </div>
  );
}
