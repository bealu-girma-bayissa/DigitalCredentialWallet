import { storageService } from './storageService';

interface VerificationCode {
  code: string;
  email: string;
  expiresAt: number;
  attempts: number;
}

class PasswordRecoveryService {
  private readonly VERIFICATION_KEY = 'password_recovery_code';
  private readonly CODE_EXPIRY_TIME = 10 * 60 * 1000; // 10 minutes
  private readonly MAX_ATTEMPTS = 3;

  /**
   * Generate a random 6-digit verification code
   */
  private generateVerificationCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  /**
   * Send verification code to email (mock implementation)
   */
  async sendVerificationCode(email: string): Promise<boolean> {
    try {
      console.log('Sending verification code to:', email);

      const code = this.generateVerificationCode();
      const expiresAt = Date.now() + this.CODE_EXPIRY_TIME;

      const verificationData: VerificationCode = {
        code,
        email: email.toLowerCase(),
        expiresAt,
        attempts: 0,
      };

      // Store verification code
      await storageService.storeData(this.VERIFICATION_KEY, verificationData);

      // In production, send email here
      // For demo, log the code to console
      console.log('=== VERIFICATION CODE (Demo) ===');
      console.log('Email:', email);
      console.log('Code:', code);
      console.log('Expires in 10 minutes');
      console.log('================================');

      return true;
    } catch (error) {
      console.error('Failed to send verification code:', error);
      return false;
    }
  }

  /**
   * Verify the code entered by user
   */
  async verifyCode(email: string, code: string): Promise<boolean> {
    try {
      const verificationData = await storageService.retrieveData<VerificationCode>(
        this.VERIFICATION_KEY
      );

      if (!verificationData) {
        throw new Error('No verification code found. Please request a new one.');
      }

      // Check if code has expired
      if (Date.now() > verificationData.expiresAt) {
        await storageService.deleteData(this.VERIFICATION_KEY);
        throw new Error('Verification code has expired. Please request a new one.');
      }

      // Check if email matches
      if (verificationData.email !== email.toLowerCase()) {
        throw new Error('Email does not match the verification request.');
      }

      // Check attempts
      if (verificationData.attempts >= this.MAX_ATTEMPTS) {
        await storageService.deleteData(this.VERIFICATION_KEY);
        throw new Error('Too many failed attempts. Please request a new code.');
      }

      // Check if code matches
      if (verificationData.code !== code) {
        verificationData.attempts += 1;
        await storageService.storeData(this.VERIFICATION_KEY, verificationData);
        throw new Error(
          `Incorrect code. ${this.MAX_ATTEMPTS - verificationData.attempts} attempts remaining.`
        );
      }

      // Code is valid
      console.log('Verification code verified successfully');
      return true;
    } catch (error) {
      console.error('Code verification failed:', error);
      throw error;
    }
  }

  /**
   * Clear verification code after successful reset
   */
  async clearVerificationCode(): Promise<void> {
    try {
      await storageService.deleteData(this.VERIFICATION_KEY);
      console.log('Verification code cleared');
    } catch (error) {
      console.error('Failed to clear verification code:', error);
    }
  }

  /**
   * Get remaining time for verification code
   */
  async getRemainingTime(): Promise<number> {
    try {
      const verificationData = await storageService.retrieveData<VerificationCode>(
        this.VERIFICATION_KEY
      );

      if (!verificationData) {
        return 0;
      }

      const remaining = verificationData.expiresAt - Date.now();
      return remaining > 0 ? remaining : 0;
    } catch (error) {
      console.error('Failed to get remaining time:', error);
      return 0;
    }
  }

  /**
   * Get remaining attempts
   */
  async getRemainingAttempts(): Promise<number> {
    try {
      const verificationData = await storageService.retrieveData<VerificationCode>(
        this.VERIFICATION_KEY
      );

      if (!verificationData) {
        return this.MAX_ATTEMPTS;
      }

      return Math.max(0, this.MAX_ATTEMPTS - verificationData.attempts);
    } catch (error) {
      console.error('Failed to get remaining attempts:', error);
      return this.MAX_ATTEMPTS;
    }
  }
}

export const passwordRecoveryService = new PasswordRecoveryService();
