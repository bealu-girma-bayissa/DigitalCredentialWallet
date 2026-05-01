/**
 * QR Code Service
 * 
 * DEPRECATED: This service used external API which leaked data.
 * QR codes are now generated client-side using react-native-qrcode-svg.
 * 
 * See: src/screens/Share/components/ShareResultContent.tsx
 * See: src/screens/Credentials/components/ShareModal.tsx
 * 
 * This file is kept for backward compatibility but should not be used.
 */

class QRCodeService {
    /**
     * @deprecated Use react-native-qrcode-svg component directly
     * Generate QR code client-side with logo for better security.
     */
    generateQRCode(data: string, size: number = 200): string {
        console.warn('[QRCodeService] DEPRECATED: Use react-native-qrcode-svg component instead');
        // Return empty string to prevent usage
        return '';
    }

    /**
     * @deprecated Use react-native-qrcode-svg component directly
     */
    generateCredentialQRCode(credentialId: string, credentialType: string, holderDid: string): string {
        console.warn('[QRCodeService] DEPRECATED: Use react-native-qrcode-svg component instead');
        return '';
    }

    /**
     * @deprecated Use react-native-qrcode-svg component directly
     */
    generateCustomQRCode(data: Record<string, unknown>, size: number = 200): string {
        console.warn('[QRCodeService] DEPRECATED: Use react-native-qrcode-svg component instead');
        return '';
    }
}

export const qrCodeService = new QRCodeService();
