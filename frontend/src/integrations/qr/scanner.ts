/**
 * QR Scanner Integration
 * Wrapper around html5-qrcode library
 */

import { Html5Qrcode, Html5QrcodeScannerState } from 'html5-qrcode';

export interface QrScannerConfig {
  fps?: number;
  qrbox?: number | { width: number; height: number };
  aspectRatio?: number;
  disableFlip?: boolean;
}

export class QrScanner {
  private scanner: Html5Qrcode | null = null;
  private elementId: string;

  constructor(elementId: string) {
    this.elementId = elementId;
  }

  /**
   * Start scanning
   */
  async start(
    onSuccess: (decodedText: string) => void,
    onError?: (error: string) => void,
    config?: QrScannerConfig
  ): Promise<void> {
    if (this.scanner) {
      throw new Error('Scanner already started');
    }

    this.scanner = new Html5Qrcode(this.elementId);

    const defaultConfig = {
      fps: 10,
      qrbox: 250,
      aspectRatio: 1.0,
      disableFlip: false,
      ...config,
    };

    try {
      await this.scanner.start(
        { facingMode: 'environment' },
        defaultConfig,
        (decodedText) => {
          onSuccess(decodedText);
        },
        (errorMessage) => {
          if (onError) {
            onError(errorMessage);
          }
        }
      );
    } catch (error: any) {
      throw new Error(`Failed to start scanner: ${error.message}`);
    }
  }

  /**
   * Stop scanning
   */
  async stop(): Promise<void> {
    if (!this.scanner) {
      return;
    }

    try {
      const state = this.scanner.getState();
      if (state === Html5QrcodeScannerState.SCANNING) {
        await this.scanner.stop();
      }
    } catch (error: any) {
      console.error('Error stopping scanner:', error);
    } finally {
      this.scanner = null;
    }
  }

  /**
   * Scan from file
   */
  async scanFile(file: File): Promise<string> {
    if (!this.scanner) {
      this.scanner = new Html5Qrcode(this.elementId);
    }

    try {
      const result = await this.scanner.scanFile(file, false);
      return result;
    } catch (error: any) {
      throw new Error(`Failed to scan file: ${error.message}`);
    }
  }

  /**
   * Check if scanner is running
   */
  isScanning(): boolean {
    if (!this.scanner) {
      return false;
    }
    return this.scanner.getState() === Html5QrcodeScannerState.SCANNING;
  }

  /**
   * Get available cameras
   */
  static async getCameras(): Promise<Array<{ id: string; label: string }>> {
    try {
      const devices = await Html5Qrcode.getCameras();
      return devices.map((device) => ({
        id: device.id,
        label: device.label || `Camera ${device.id}`,
      }));
    } catch (error: any) {
      throw new Error(`Failed to get cameras: ${error.message}`);
    }
  }
}

/**
 * Create a QR scanner instance
 */
export function createQrScanner(elementId: string): QrScanner {
  return new QrScanner(elementId);
}
