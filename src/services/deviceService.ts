import * as Crypto from 'expo-crypto';
import { storageService } from './storageService';

const DEVICE_ID_KEY = 'holder_device_id';

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

class DeviceService {
  async getDeviceId(): Promise<string> {
    const existing = await storageService.retrieveData<string>(DEVICE_ID_KEY);
    if (existing) {
      return existing;
    }

    const randomBytes = await Crypto.getRandomBytesAsync(16);
    const deviceId = bytesToHex(randomBytes);
    await storageService.storeData(DEVICE_ID_KEY, deviceId);
    return deviceId;
  }

  async clearDeviceId(): Promise<void> {
    await storageService.deleteData(DEVICE_ID_KEY);
  }
}

export const deviceService = new DeviceService();
