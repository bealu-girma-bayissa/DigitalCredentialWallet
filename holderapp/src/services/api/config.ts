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
 * 
 * Security: Enforces HTTPS in production builds.
 */
function resolveBaseUrl(): string {
  const isDevelopment = __DEV__;
  
  // 1. Web always uses localhost for development to avoid CORS issues
  if (Platform.OS === 'web') {
    return isDevelopment 
      ? `http://localhost:${DEFAULT_PORT}/api`
      : process.env.EXPO_PUBLIC_API_BASE_URL || `https://api.example.com/api`;
  }

  // 2. Mobile first tries environment variable (for physical devices)
  const configuredUrl = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (configuredUrl && configuredUrl.trim().length > 0) {
    const url = configuredUrl.trim();
    
    // SECURITY: Enforce HTTPS in production
    if (!isDevelopment && !url.startsWith('https://')) {
      throw new Error(
        'Production builds require HTTPS. Please update EXPO_PUBLIC_API_BASE_URL to use https://'
      );
    }
    
    return url;
  }

  // 3. Mobile fails to find env, try automatic LAN detection (dev only)
  if (isDevelopment) {
    const hostUri = Constants.expoConfig?.hostUri;
    if (hostUri) {
      const lanIp = hostUri.split(':').shift();
      if (lanIp) {
        return `http://${lanIp}:${DEFAULT_PORT}/api`;
      }
    }
  }

  // 4. Final fallbacks (dev only)
  if (isDevelopment) {
    if (Platform.OS === 'android') {
      return `http://10.0.2.2:${DEFAULT_PORT}/api`; // Android Emulator
    }
    return `http://localhost:${DEFAULT_PORT}/api`;
  }

  // Production without configured URL
  throw new Error(
    'EXPO_PUBLIC_API_BASE_URL must be set for production builds. Please configure your API endpoint.'
  );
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
