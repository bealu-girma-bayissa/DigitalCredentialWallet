import { Platform } from 'react-native';

const DEFAULT_PORT = '8000';

const resolveBaseUrl = (): string => {
  const configuredUrl = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (configuredUrl && configuredUrl.trim().length > 0) {
    return configuredUrl;
  }

  // Android emulators cannot reach host machine via localhost.
  if (Platform.OS === 'android') {
    return `http://10.0.2.2:${DEFAULT_PORT}/api`;
  }

  return `http://localhost:${DEFAULT_PORT}/api`;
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

const makeRequest = async <T>(
  path: string,
  method: string,
  body?: unknown,
  token?: string
): Promise<T> => {
  const headers: Record<string, string> = {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const contentType = response.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');
  const payload = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    throw new ApiError('Request failed', response.status, payload);
  }

  return payload as T;
};

export const apiGet = async <T>(path: string, token?: string): Promise<T> => {
  return makeRequest<T>(path, 'GET', undefined, token);
};

export const apiPost = async <T>(path: string, body?: unknown, token?: string): Promise<T> => {
  return makeRequest<T>(path, 'POST', body, token);
};

export const apiPut = async <T>(path: string, body?: unknown, token?: string): Promise<T> => {
  return makeRequest<T>(path, 'PUT', body, token);
};

export const apiDelete = async <T>(path: string, token?: string): Promise<T> => {
  return makeRequest<T>(path, 'DELETE', undefined, token);
};
