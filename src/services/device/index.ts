import * as Crypto from 'expo-crypto';
import { storageService } from '../storage';
import { DEVICE_KEYS } from './constants';
import { bytesToHex } from './utils';

class DeviceService {
    async getDeviceId(): Promise<string> {
        const existing = await storageService.retrieveData<string>(DEVICE_KEYS.DEVICE_ID);
        if (existing) return existing;

        const randomBytes = await Crypto.getRandomBytesAsync(16);
        const deviceId = bytesToHex(randomBytes);
        await storageService.storeData(DEVICE_KEYS.DEVICE_ID, deviceId);
        return deviceId;
    }

    async clearDeviceId(): Promise<void> {
        await storageService.deleteData(DEVICE_KEYS.DEVICE_ID);
    }
}

export const deviceService = new DeviceService();
export * from './constants';
export * from './utils';

