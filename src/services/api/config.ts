import { Platform } from 'react-native';

export interface ApiConfig {
  baseUrl: string;
}

const DEFAULT_PORT = '8000';

// ─── UPDATE THIS to your computer's LAN IP when testing on a physical device ──
// Run `ipconfig` (Windows) or `ifconfig` (Mac/Linux) to find it.
// Both your phone and PC must be on the same WiFi network.
const LAN_IP = '192.168.1.105';

/**
 * Resolves the API base URL.
 *
 * Priority:
 *  1. EXPO_PUBLIC_API_BASE_URL env var  (set in .env)
 *  2. Android emulator  → 10.0.2.2  (maps to host machine)
 *  3. iOS simulator     → localhost
 *  4. Physical device   → LAN_IP above
 */
function resolveBaseUrl(): string {
  const configuredUrl = process.env.EXPO_PUBLIC_API_BASE_URL;

  if (configuredUrl && configuredUrl.trim().length > 0) {
    return configuredUrl.trim();
  }

  // Android emulator: 10.0.2.2 is the host machine alias
  if (Platform.OS === 'android') {
    return `http://10.0.2.2:${DEFAULT_PORT}/api`;
  }

  // iOS simulator can reach localhost directly
  if (Platform.OS === 'ios') {
    return `http://localhost:${DEFAULT_PORT}/api`;
  }

  // Physical device (web or unknown) — use LAN IP
  return `http://${LAN_IP}:${DEFAULT_PORT}/api`;
}

function validateUrl(url: string): void {
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    throw new Error(
      `Invalid API base URL: "${url}". URL must start with http:// or https://`
    );
  }
}

export function getApiConfig(): ApiConfig {
  const baseUrl = resolveBaseUrl();
  validateUrl(baseUrl);
  console.log(`[API Config] Base URL: ${baseUrl}`);
  return { baseUrl };
}
