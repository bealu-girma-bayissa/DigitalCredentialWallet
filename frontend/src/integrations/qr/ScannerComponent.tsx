import { useEffect, useRef, useState } from 'react';
import { QrScanner } from './scanner';
import { Button } from '@/components/ui/button';

interface Props {
  onScan: (data: string) => void;
  onError?: (error: string) => void;
  onClose?: () => void;
}

export function QrScannerComponent({ onScan, onError, onClose }: Props) {
  const scannerRef = useRef<QrScanner | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    scannerRef.current = new QrScanner('reader');
    
    return () => {
      if (scannerRef.current?.isScanning()) {
        scannerRef.current.stop();
      }
    };
  }, []);

  const handleStart = async () => {
    if (!scannerRef.current) return;
    try {
      await scannerRef.current.start(
        (data) => {
          onScan(data);
          handleStop();
        },
        (error) => {
          if (onError) onError(error);
        },
        { fps: 10, qrbox: 250 }
      );
      setIsScanning(true);
    } catch (err: any) {
      console.error(err);
      if (onError) onError(err?.message || 'Failed to start scanner');
    }
  };

  const handleStop = async () => {
    if (scannerRef.current?.isScanning()) {
      await scannerRef.current.stop();
      setIsScanning(false);
    }
    if (onClose) {
      onClose();
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <div 
        id="reader" 
        className="w-full max-w-sm rounded overflow-hidden" 
        style={{ display: isScanning ? 'block' : 'none' }}
      ></div>
      
      {!isScanning ? (
        <Button onClick={handleStart}>Start Camera</Button>
      ) : (
        <Button variant="destructive" onClick={handleStop}>Stop Camera</Button>
      )}
    </div>
  );
}
