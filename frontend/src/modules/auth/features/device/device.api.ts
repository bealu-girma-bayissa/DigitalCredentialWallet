/**
 * Device Tracking API Service
 */
import { baseClient } from '@/core/api';
import { UserDevice } from './device.types';

class DeviceApi {
  async listDevices(): Promise<UserDevice[]> {
    const response = await baseClient.get<UserDevice[]>('/auth/device/');
    return response.data;
  }

  async getDevice(id: string): Promise<UserDevice> {
    const response = await baseClient.get<UserDevice>(`/auth/device/${id}/`);
    return response.data;
  }

  async removeDevice(id: string): Promise<void> {
    await baseClient.delete(`/auth/device/${id}/`);
  }

  async logoutAllOtherDevices(): Promise<{ message: string }> {
    const response = await baseClient.post<{ message: string }>('/auth/device/logout-all/');
    return response.data;
  }

  async trustDevice(id: string): Promise<UserDevice> {
    const response = await baseClient.post<UserDevice>(`/auth/device/${id}/trust/`);
    return response.data;
  }

  async untrustDevice(id: string): Promise<UserDevice> {
    const response = await baseClient.post<UserDevice>(`/auth/device/${id}/untrust/`);
    return response.data;
  }
}

export const deviceApi = new DeviceApi();