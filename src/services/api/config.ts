import Constants from 'expo-constants';
import { Platform } from 'react-native';

export interface ApiConfig {
  baseUrl: string;
}

const DEFAULT_PORT = '8000';

/**
 * Resolves the API base URL dynamically.
 * Priority:
 *  1. EXPO_PUBLIC_API_BASE_URL env var (set in .env)
 *  2. Expo debugger host (LAN IP automatically)
 *  3. Default fallback for local dev
 */
function resolveBaseUrl(): string {
  // 1. Try env variable first
  const configuredUrl = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (configuredUrl && configuredUrl.trim().length > 0) {
    return configuredUrl.trim();
  }

  // 2. Try to get LAN IP automatically from Expo debugger host
  const debuggerHost = Constants.expoConfig?.hostUri;
  if (debuggerHost) {
    const lanIp = debuggerHost.split(':').shift();
    if (lanIp) {
      console.log(`[API Config] Detected LAN IP: ${lanIp}`);
      return `http://${lanIp}:${DEFAULT_PORT}`;
    }
  }

  // 3. Platform-specific defaults
  if (Platform.OS === 'android') {
    return `http://10.0.2.2:${DEFAULT_PORT}`;
  }

  return `http://localhost:${DEFAULT_PORT}`;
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
  console.log(`[API Config] Resolved URL: ${baseUrl}`);
  return { baseUrl };
}
