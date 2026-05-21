import { Platform } from 'react-native';

export interface ApiConfig {
  baseUrl: string;
  errorLogUrl?: string;
}

/**
 * Resolves the API base URL strictly from the .env file.
 * No automatic detection or fallback logic - must be explicitly configured.
 */
function resolveBaseUrl(): string {
  const configuredUrl = process.env.EXPO_PUBLIC_API_BASE_URL;
  
  if (!configuredUrl || !configuredUrl.trim()) {
    const platform = Platform.OS;
    throw new Error(
      `EXPO_PUBLIC_API_BASE_URL is not set in .env file.\n` +
      `Please create a holderapp/.env file and add:\n` +
      `EXPO_PUBLIC_API_BASE_URL=http://<your-server-ip>:8000/api\n` +
      `(Detected platform: ${platform})`
    );
  }

  const url = configuredUrl.trim();

  const isDevelopment = __DEV__;
  if (!isDevelopment && !url.startsWith('https://')) {
    throw new Error(
      'Production builds require HTTPS. Please update EXPO_PUBLIC_API_BASE_URL to use https://'
    );
  }

  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    throw new Error(
      `Invalid API base URL: "${url}". URL must start with http:// or https://`
    );
  }

  return url;
}

export function getApiConfig(): ApiConfig {
  const baseUrl = resolveBaseUrl();
  console.log(`[API Config] Using .env URL: ${baseUrl}`);
  const errorLogUrl = process.env.EXPO_PUBLIC_ERROR_LOG_URL?.trim();
  return { baseUrl, errorLogUrl: errorLogUrl || undefined };
}