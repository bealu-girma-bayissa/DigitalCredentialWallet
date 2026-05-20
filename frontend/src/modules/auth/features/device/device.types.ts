/**
 * Device Tracking Types
 */

export interface UserDevice {
  id: string;
  device_name: string;
  device_type: string;
  browser: string;
  os: string;
  ip_address: string;
  last_active: string;
  is_current: boolean;
  is_trusted: boolean;
  created_at: string;
}