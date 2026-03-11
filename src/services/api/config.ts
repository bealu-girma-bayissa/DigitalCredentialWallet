import { Platform } from 'react-native';

export interface ApiConfig {
  baseUrl: string;
  useMock: boolean;
}

const DEFAULT_PORT = '8000';

/**
 * Resolves the API base URL from environment variables or platform defaults
 */
function resolveBaseUrl(): string {
  const configuredUrl = process.env.EXPO_PUBLIC_API_BASE_URL;
  
  if (configuredUrl && configuredUrl.trim().length > 0) {
    return configuredUrl.trim();
  }

  // Android emulators cannot reach host machine via localhost
  if (Platform.OS === 'android') {
    return `http://10.0.2.2:${DEFAULT_PORT}/api`;
  }

  return `http://localhost:${DEFAULT_PORT}/api`;
}

/**
 * Determines if mock mode should be enabled
 * Defaults to true if not explicitly set to allow offline development
 */
function resolveMockMode(): boolean {
  const useMock = process.env.EXPO_PUBLIC_USE_MOCK_API;
  
  // If explicitly set to 'false', disable mock mode
  if (useMock === 'false') {
    return false;
  }
  
  // Default to true (mock mode enabled) for offline development
  // Set EXPO_PUBLIC_USE_MOCK_API=false to use real backend
  return true;
}

/**
 * Validates that the URL is properly formatted
 */
function validateUrl(url: string): void {
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    throw new Error(
      `Invalid API base URL: "${url}". URL must start with http:// or https://`
    );
  }
}

/**
 * Gets the API configuration
 */
export function getApiConfig(): ApiConfig {
  const baseUrl = resolveBaseUrl();
  const useMock = resolveMockMode();

  // Validate URL format
  validateUrl(baseUrl);

  // Log configuration for debugging
  console.log(`[API Config] Base URL: ${baseUrl}`);
  console.log(`[API Config] Mock Mode: ${useMock ? 'enabled' : 'disabled'}`);

  return {
    baseUrl,
    useMock,
  };
}
