import { Platform } from 'react-native';

class QRCodeService {
  /**
   * Generate QR code as a URL. Uses the qrserver.com external API for both
   * web and native since qrcode.react is a DOM-only component.
   */
  generateQRCode(data: string, size: number = 200): string {
    try {
      return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(data)}`;
    } catch (error) {
      console.error('QR code generation error:', error);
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
  generateCustomQRCode(data: Record<string, unknown>, size: number = 200): string {
    return this.generateQRCode(JSON.stringify(data), size);
  }
}

export const qrCodeService = new QRCodeService();

