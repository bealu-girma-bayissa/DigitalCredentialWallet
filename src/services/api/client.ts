import { Platform } from 'react-native';

const DEFAULT_MOCK_PORT = '4010';

const resolveBaseUrl = (): string => {
  const configuredUrl = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (configuredUrl && configuredUrl.trim().length > 0) {
    return configuredUrl;
  }

  // Android emulators cannot reach host machine via localhost.
  if (Platform.OS === 'android') {
    return `http://10.0.2.2:${DEFAULT_MOCK_PORT}/api`;
  }

  return `http://localhost:${DEFAULT_MOCK_PORT}/api`;
};

export const API_BASE_URL = resolveBaseUrl();

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly body?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const apiGet = async <T>(pathWithQuery: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`${API_BASE_URL}${pathWithQuery}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  const contentType = response.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');
  const payload = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    throw new ApiError('Request failed', response.status, payload);
  }

  return payload as T;
};
