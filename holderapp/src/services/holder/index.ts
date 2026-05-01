import * as Crypto from 'expo-crypto';
import { ApiClient, ApiError } from '../api/client';
import { getApiConfig } from '../api/config';
import { storageService } from '../storage';

export interface HolderProfile {
  fullName: string;
  dob: string;
  gender: string;
  fin: string;
  address: string;
}

export interface HolderSession {
  sessionToken: string;
  profile: HolderProfile;
}

export interface HolderAuthState {
  isAuthenticated: boolean;
  profile: HolderProfile | null;
  accessToken: string | null;
}

export interface HolderProfileResponse {
  full_name: string;
  dob: string;
  gender: string;
  fin: string;
  address: string;
}

interface HolderRegisterResponse {
  session_token: string;
  holder_profile: HolderProfileResponse;
}

interface HolderLoginResponse {
  session_token: string;
  holder_profile: HolderProfileResponse;
}

interface HolderProfileSyncResponse {
  profile: HolderProfileResponse;
  needs_update: boolean;
}

const STORAGE = {
  profile: 'holder_profile',
  token: 'holder_session_token',
  fin: 'holder_fin',
  deviceId: 'holder_device_id',
  keypair: 'holder_keypair',
  pinHash: 'holder_pin_hash',
} as const;

const apiClient = new ApiClient(getApiConfig());

function mapProfile(profile: HolderProfileResponse): HolderProfile {
  return {
    fullName: profile.full_name,
    dob: profile.dob,
    gender: profile.gender,
    fin: profile.fin,
    address: profile.address,
  };
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

async function getDeviceId(): Promise<string> {
  const existing = await storageService.retrieveData<string>(STORAGE.deviceId);
  if (existing) return existing;
  const bytes = await Crypto.getRandomBytesAsync(16);
  const deviceId = toHex(bytes);
  await storageService.storeData(STORAGE.deviceId, deviceId);
  return deviceId;
}

async function getOrCreateKeypair(): Promise<{ publicKey: string; privateKey: string }> {
  const stored = await storageService.retrieveData<{ publicKey: string; privateKey: string }>(STORAGE.keypair);
  if (stored?.publicKey && stored?.privateKey) return stored;
  const privateKeyBytes = await Crypto.getRandomBytesAsync(32);
  const privateKey = toHex(privateKeyBytes);
  const publicKey = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, privateKey);
  const keypair = { publicKey, privateKey };
  await storageService.storeData(STORAGE.keypair, keypair);
  return keypair;
}

async function hashPin(pin: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, pin);
}

const holderFlowService = {
  async isOnline(): Promise<boolean> {
    if (typeof navigator !== 'undefined' && 'onLine' in navigator) {
      return navigator.onLine;
    }
    return true;
  },

  async register(fin: string, pin: string): Promise<HolderProfileResponse> {
    if (!(await this.isOnline())) {
      throw new Error('Internet required for first-time setup');
    }

    const deviceId = await getDeviceId();
    const keypair = await getOrCreateKeypair();

    try {
      const response = await apiClient.post<HolderRegisterResponse>('/holder/register', {
        fin,
        device_id: deviceId,
        public_key: keypair.publicKey,
      });

      const session = {
        sessionToken: response.session_token,
        profile: mapProfile(response.holder_profile),
      };

      await storageService.storeData(STORAGE.profile, session.profile);
      await storageService.storeData(STORAGE.token, session.sessionToken);
      await storageService.storeData(STORAGE.fin, fin);

      const pinHash = await hashPin(pin);
      await storageService.storeData(STORAGE.pinHash, pinHash);

      return response.holder_profile;
    } catch (error) {
      if (error instanceof ApiError) {
        throw new Error(error.body?.detail || 'Failed to register holder');
      }
      throw error;
    }
  },

  async login(fin: string, pin: string): Promise<HolderProfileResponse> {
    // Verify PIN first
    const storedHash = await storageService.retrieveData<string>(STORAGE.pinHash);
    if (!storedHash) throw new Error('No PIN set. Please register first.');
    const inputHash = await hashPin(pin);
    if (storedHash !== inputHash) throw new Error('Invalid PIN.');

    if (!(await this.isOnline())) {
      const storedProfile = await this.getStoredProfile();
      if (storedProfile && storedProfile.fin === fin) {
        // Mock a response for offline PIN verification
        return {
          full_name: storedProfile.fullName,
          dob: storedProfile.dob,
          gender: storedProfile.gender,
          fin: storedProfile.fin,
          address: storedProfile.address
        };
      }
      throw new Error('Internet required to restore session');
    }

    const deviceId = await getDeviceId();

    try {
      const response = await apiClient.post<HolderLoginResponse>('/holder/login', {
        fin,
        device_id: deviceId,
      });

      const session = {
        sessionToken: response.session_token,
        profile: mapProfile(response.holder_profile),
      };

      await storageService.storeData(STORAGE.profile, session.profile);
      await storageService.storeData(STORAGE.token, session.sessionToken);
      await storageService.storeData(STORAGE.fin, fin);
      return response.holder_profile;
    } catch (error) {
      if (error instanceof ApiError) {
        throw new Error(error.body?.detail || 'Failed to restore session');
      }
      throw error;
    }
  },

  async syncProfile(): Promise<HolderProfile | null> {
    if (!(await this.isOnline())) return null;
    const token = await storageService.retrieveData<string>(STORAGE.token);
    if (!token) return null;

    try {
      const response = await apiClient.get<HolderProfileSyncResponse>('/holder/profile', token);
      if (!response.profile) return null;
      const profile = mapProfile(response.profile);
      await storageService.storeData(STORAGE.profile, profile);
      return profile;
    } catch (error) {
      if (error instanceof ApiError) {
        throw new Error(error.body?.detail || 'Failed to sync profile');
      }
      throw error;
    }
  },

  async logout(): Promise<void> {
    const deviceId = await getDeviceId();
    try {
      await apiClient.post('/holder/logout', { device_id: deviceId });
    } catch (error) {
      console.warn('Logout failed:', error);
    } finally {
      await storageService.deleteData(STORAGE.profile);
      await storageService.deleteData(STORAGE.token);
      await storageService.deleteData(STORAGE.fin);
    }
  },

  async getStoredProfile(): Promise<HolderProfile | null> {
    return storageService.retrieveData<HolderProfile>(STORAGE.profile);
  },

  async getSessionToken(): Promise<string | null> {
    return storageService.retrieveData<string>(STORAGE.token);
  },

  async setPin(pin: string): Promise<void> {
    const pinHash = await hashPin(pin);
    await storageService.storeData(STORAGE.pinHash, pinHash);
  },

  async verifyPin(pin: string): Promise<boolean> {
    const storedHash = await storageService.retrieveData<string>(STORAGE.pinHash);
    if (!storedHash) return false;
    const inputHash = await hashPin(pin);
    return storedHash === inputHash;
  },

  async hasPin(): Promise<boolean> {
    const storedHash = await storageService.retrieveData<string>(STORAGE.pinHash);
    return Boolean(storedHash);
  },
};

export const holderService = {
  ...holderFlowService,
  async getAuthState(): Promise<HolderAuthState> {
    const profile = await this.getStoredProfile();
    const token = await this.getSessionToken();
    return {
      isAuthenticated: !!token && !!profile,
      profile,
      accessToken: token,
    };
  }
};
