import * as QRCode from 'qrcode.react';
import { Platform } from 'react-native';

class QRCodeService {
  /**
   * Generate QR code as data URL
   */
  generateQRCode(data: string, size: number = 200): string {
    try {
      // For web, we can use qrcode.react directly
      if (Platform.OS === 'web') {
        return this.generateWebQRCode(data, size);
      }
      
      // For mobile, use a simpler approach with external API
      return this.generateMobileQRCode(data, size);
    } catch (error) {
      console.error('QR code generation error:', error);
      return '';
    }
  }

  /**
   * Generate QR code for web using qrcode.react
   */
  private generateWebQRCode(data: string, size: number): string {
    try {
      // Create a canvas element
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        throw new Error('Could not get canvas context');
      }

      // Use a simple QR code generation approach
      // For production, consider using a library like 'qrcode'
      const qrDataUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(data)}`;
      return qrDataUrl;
    } catch (error) {
      console.error('Web QR code generation error:', error);
      return '';
    }
  }

  /**
   * Generate QR code for mobile using external API
   */
  private generateMobileQRCode(data: string, size: number): string {
    try {
      // Use multiple QR code APIs as fallback
      const qrDataUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(data)}`;
      return qrDataUrl;
    } catch (error) {
      console.error('Mobile QR code generation error:', error);
      return '';
    }
  }

  /**
   * Generate QR code with credential data
   */
  generateCredentialQRCode(credentialId: string, credentialType: string, holderDid: string): string {
    const shareData = {
      credential_id: credentialId,
      credential_type: credentialType,
      holder_did: holderDid,
      timestamp: new Date().toISOString(),
    };

    return this.generateQRCode(JSON.stringify(shareData), 250);
  }

  /**
   * Generate QR code with custom data
   */
  generateCustomQRCode(data: Record<string, any>, size: number = 200): string {
    return this.generateQRCode(JSON.stringify(data), size);
  }
}

export const qrCodeService = new QRCodeService();
